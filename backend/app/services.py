"""Data access and the order transactions."""

import uuid

from sqlalchemy import delete, insert, select, update
from sqlalchemy.engine import Connection

from .config import IMAGES_DIR, LOW_STOCK_LIMIT
from .db import get_engine, now_iso, order_lines, orders, products
from .rules import StockError, check_stock, order_totals
from .schemas import CartItem, Customer, ProductInput
from .search import name_matches


class NotFound(LookupError):
    pass


class Conflict(ValueError):
    pass


# ---------- products ----------

def _product(row) -> dict:
    return {
        "id": row.id,
        "name": row.name,
        "category": row.category,
        "grade": row.grade,
        "battery": row.battery,
        "price": row.price,
        "stock": row.stock,
        "description": row.description,
        "image": row.image,
    }


def list_products(q: str = "", category: str = "", grade: str = "", sort: str = "") -> list[dict]:
    stmt = select(products)
    if category:
        stmt = stmt.where(products.c.category == category)
    if grade:
        stmt = stmt.where(products.c.grade == grade)
    stmt = stmt.order_by(products.c.created_at, products.c.id)
    with get_engine().connect() as conn:
        rows = [_product(r) for r in conn.execute(stmt)]
    rows = [r for r in rows if name_matches(r["name"], q)]

    if sort == "price_asc":
        rows.sort(key=lambda r: r["price"])
    elif sort == "price_desc":
        rows.sort(key=lambda r: -r["price"])
    elif sort == "battery_desc":
        rows.sort(key=lambda r: (r["battery"] is None, -(r["battery"] or 0)))
    elif sort == "battery_asc":
        rows.sort(key=lambda r: (r["battery"] is None, r["battery"] or 0))
    return rows


def get_product(product_id: str) -> dict:
    with get_engine().connect() as conn:
        row = conn.execute(select(products).where(products.c.id == product_id)).first()
    if row is None:
        raise NotFound("Không tìm thấy sản phẩm")
    return _product(row)


def create_product(data: ProductInput) -> dict:
    pid = "p" + uuid.uuid4().hex[:8]
    with get_engine().begin() as conn:
        conn.execute(insert(products).values(id=pid, created_at=now_iso(), **data.model_dump()))
    return get_product(pid)


def update_product(product_id: str, data: ProductInput) -> dict:
    with get_engine().begin() as conn:
        result = conn.execute(
            update(products).where(products.c.id == product_id).values(**data.model_dump())
        )
    if result.rowcount == 0:
        raise NotFound("Không tìm thấy sản phẩm")
    return get_product(product_id)


def delete_product(product_id: str) -> None:
    with get_engine().begin() as conn:
        result = conn.execute(delete(products).where(products.c.id == product_id))
    if result.rowcount == 0:
        raise NotFound("Không tìm thấy sản phẩm")


def list_images() -> list[str]:
    exts = {".jpg", ".jpeg", ".png", ".webp"}
    return sorted(
        f"images/{p.name}" for p in IMAGES_DIR.iterdir() if p.suffix.lower() in exts
    )


# ---------- quote and orders ----------

def _merge(items: list[CartItem]) -> dict[str, int]:
    merged: dict[str, int] = {}
    for it in items:
        merged[it.product_id] = merged.get(it.product_id, 0) + it.quantity
    return merged


def quote(items: list[CartItem]) -> dict:
    """Prices from the database; each line reports a stock problem instead of failing."""
    merged = _merge(items)
    lines = []
    with get_engine().connect() as conn:
        for pid, qty in merged.items():
            row = conn.execute(select(products).where(products.c.id == pid)).first()
            if row is None:
                continue
            error = None
            try:
                check_stock(row.name, row.stock, qty)
            except StockError as e:
                error = str(e)
            lines.append(
                {
                    "product_id": pid,
                    "name": row.name,
                    "unit_price": row.price,
                    "quantity": qty,
                    "stock": row.stock,
                    "image": row.image,
                    "grade": row.grade,
                    "line_total": row.price * qty,
                    "error": error,
                }
            )
    totals = order_totals([(l["unit_price"], l["quantity"]) for l in lines if not l["error"]])
    return {
        "lines": lines,
        "subtotal": totals.subtotal,
        "shipping": totals.shipping,
        "total": totals.total,
        "free_shipping_from": 500_000,
    }


def _order_dict(conn: Connection, row) -> dict:
    lines = conn.execute(
        select(order_lines).where(order_lines.c.order_id == row.id).order_by(order_lines.c.id)
    )
    return {
        "code": row.code,
        "customer_name": row.customer_name,
        "phone": row.phone,
        "email": row.email,
        "address": row.address,
        "subtotal": row.subtotal,
        "shipping": row.shipping,
        "total": row.total,
        "status": row.status,
        "created_at": row.created_at,
        "lines": [
            {
                "product_id": l.product_id,
                "product_name": l.product_name,
                "quantity": l.quantity,
                "unit_price": l.unit_price,
            }
            for l in lines
        ],
    }


def place_order(customer: Customer, items: list[CartItem]) -> dict:
    """One transaction: check stock, lower it, store the order. Rolls back on any problem."""
    merged = _merge(items)
    with get_engine().begin() as conn:
        priced: list[tuple[str, str, int, int]] = []
        for pid, qty in merged.items():
            row = conn.execute(select(products).where(products.c.id == pid)).first()
            if row is None:
                raise NotFound(f"Sản phẩm {pid} không còn trong cửa hàng")
            try:
                check_stock(row.name, row.stock, qty)
            except StockError as e:
                raise Conflict(str(e)) from e
            done = conn.execute(
                update(products)
                .where(products.c.id == pid, products.c.stock >= qty)
                .values(stock=products.c.stock - qty)
            )
            if done.rowcount != 1:
                raise Conflict(f"{row.name} vừa hết hàng.")
            priced.append((pid, row.name, row.price, qty))

        totals = order_totals([(price, qty) for _, _, price, qty in priced])
        order_id = conn.execute(
            insert(orders).values(
                customer_name=customer.name,
                phone=customer.phone,
                email=customer.email,
                address=customer.address,
                subtotal=totals.subtotal,
                shipping=totals.shipping,
                total=totals.total,
                status="New",
                created_at=now_iso(),
            )
        ).inserted_primary_key[0]
        code = f"TO-{order_id:06d}"
        conn.execute(update(orders).where(orders.c.id == order_id).values(code=code))
        conn.execute(
            insert(order_lines),
            [
                {
                    "order_id": order_id,
                    "product_id": pid,
                    "product_name": name,
                    "quantity": qty,
                    "unit_price": price,
                }
                for pid, name, price, qty in priced
            ],
        )
        row = conn.execute(select(orders).where(orders.c.id == order_id)).one()
        return _order_dict(conn, row)


def list_orders(phone: str | None = None) -> list[dict]:
    stmt = select(orders).order_by(orders.c.created_at.desc(), orders.c.id.desc())
    if phone is not None:
        stmt = stmt.where(orders.c.phone == phone)
    with get_engine().connect() as conn:
        return [_order_dict(conn, r) for r in conn.execute(stmt).all()]


def get_order(code: str) -> dict:
    with get_engine().connect() as conn:
        row = conn.execute(select(orders).where(orders.c.code == code)).first()
        if row is None:
            raise NotFound("Không tìm thấy đơn hàng")
        return _order_dict(conn, row)


def set_order_status(code: str, status: str) -> dict:
    """Moving to Cancelled puts the items back in stock, once. Cancelled is final."""
    with get_engine().begin() as conn:
        row = conn.execute(select(orders).where(orders.c.code == code)).first()
        if row is None:
            raise NotFound("Không tìm thấy đơn hàng")
        if row.status == status:
            return _order_dict(conn, row)
        if row.status == "Cancelled":
            raise Conflict("Đơn đã hủy không đổi được trạng thái.")
        if status == "Cancelled":
            for line in conn.execute(select(order_lines).where(order_lines.c.order_id == row.id)):
                conn.execute(
                    update(products)
                    .where(products.c.id == line.product_id)
                    .values(stock=products.c.stock + line.quantity)
                )
        conn.execute(update(orders).where(orders.c.id == row.id).values(status=status))
        row = conn.execute(select(orders).where(orders.c.id == row.id)).one()
        return _order_dict(conn, row)


def overview() -> dict:
    with get_engine().connect() as conn:
        all_orders = conn.execute(select(orders.c.total, orders.c.status)).all()
        low = conn.execute(
            select(products).where(products.c.stock <= LOW_STOCK_LIMIT).order_by(products.c.stock)
        ).all()
    by_status: dict[str, int] = {}
    for o in all_orders:
        by_status[o.status] = by_status.get(o.status, 0) + 1
    return {
        "revenue": sum(o.total for o in all_orders if o.status != "Cancelled"),
        "order_count": len(all_orders),
        "orders_by_status": by_status,
        "low_stock": [_product(r) for r in low],
        "low_stock_limit": LOW_STOCK_LIMIT,
    }
