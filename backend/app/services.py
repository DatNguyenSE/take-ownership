"""Reads and writes for accounts, photos and orders. Rules come from rules.py."""

import uuid
from pathlib import Path

from sqlalchemy import delete, func, insert, select, update

from . import rules
from .config import CATEGORIES, SAMPLE_IMAGES_DIR, upload_dir
from .db import get_engine, now_iso, order_lines, orders, photos, tokens, users
from .security import hash_password, new_token, verify_password


class NotFound(LookupError):
    pass


class Conflict(ValueError):
    pass


class Forbidden(PermissionError):
    pass


class BadLogin(ValueError):
    pass


class Invalid(ValueError):
    def __init__(self, fields: dict[str, str]):
        super().__init__("Some details are not valid")
        self.fields = fields


# ---------- accounts ----------


def _create_token(conn, user_id: int) -> str:
    token = new_token()
    conn.execute(insert(tokens).values(token=token, user_id=user_id, created_at=now_iso()))
    return token


def register(email: str, password: str) -> str:
    with get_engine().begin() as conn:
        taken = conn.execute(select(users.c.id).where(users.c.email == email)).first()
        if taken:
            raise Invalid({"email": "This email already has an account"})
        result = conn.execute(
            insert(users).values(
                email=email,
                password_hash=hash_password(password),
                balance=rules.START_BALANCE,
                is_admin=False,
                created_at=now_iso(),
            )
        )
        return _create_token(conn, result.inserted_primary_key[0])


def login(email: str, password: str) -> str:
    with get_engine().begin() as conn:
        row = conn.execute(select(users).where(users.c.email == email)).mappings().first()
        if row is None or not verify_password(password, row["password_hash"]):
            raise BadLogin("Wrong email or password.")
        return _create_token(conn, row["id"])


def logout(token: str | None) -> None:
    if token:
        with get_engine().begin() as conn:
            conn.execute(delete(tokens).where(tokens.c.token == token))


def me(user: dict | None) -> dict | None:
    if user is None:
        return None
    with get_engine().connect() as conn:
        balance = conn.execute(select(users.c.balance).where(users.c.id == user["id"])).scalar_one()
    return {"email": user["email"], "balance": balance, "is_admin": user["is_admin"]}


# ---------- photos ----------


def _photo_query():
    return select(photos, users.c.email.label("seller_email")).select_from(
        photos.join(users, users.c.id == photos.c.seller_id)
    )


def _bought_ids(conn, user: dict | None) -> set[int]:
    if user is None:
        return set()
    stmt = select(order_lines.c.photo_id).where(order_lines.c.buyer_id == user["id"])
    return set(conn.execute(stmt).scalars())


def _card(row, user: dict | None, bought: set[int]) -> dict:
    return {
        "id": row["id"],
        "title": row["title"],
        "category": row["category"],
        "category_label": CATEGORIES.get(row["category"], row["category"]),
        "description": row["description"],
        "price": rules.PHOTO_PRICE,
        "seller": rules.mask_email(row["seller_email"]),
        "coins_earned": row["coins_earned"],
        "is_mine": user is not None and row["seller_id"] == user["id"],
        "purchased": row["id"] in bought,
        "hidden": row["hidden"],
        "image_url": f"/api/photos/{row['id']}/image",
    }


def list_photos(user: dict | None, q: str = "", category: str = "") -> list[dict]:
    stmt = _photo_query().where(photos.c.hidden.is_(False)).order_by(photos.c.id.desc())
    if category:
        stmt = stmt.where(photos.c.category == category)
    with get_engine().connect() as conn:
        rows = list(conn.execute(stmt).mappings())
        bought = _bought_ids(conn, user)
    needle = q.strip().casefold()
    if needle:
        rows = [r for r in rows if needle in r["title"].casefold()]
    return [_card(r, user, bought) for r in rows]


def _buyers(conn, photo_id: int) -> list[dict]:
    stmt = (
        select(users.c.email, orders.c.created_at)
        .select_from(
            order_lines.join(users, users.c.id == order_lines.c.buyer_id).join(
                orders, orders.c.id == order_lines.c.order_id
            )
        )
        .where(order_lines.c.photo_id == photo_id)
        .order_by(order_lines.c.id.desc())
    )
    return [dict(r) for r in conn.execute(stmt).mappings()]


def _can_see(row, user: dict | None, bought: set[int]) -> bool:
    if not row["hidden"]:
        return True
    return user is not None and (user["is_admin"] or row["seller_id"] == user["id"] or row["id"] in bought)


def get_photo(user: dict | None, photo_id: int) -> dict:
    with get_engine().connect() as conn:
        row = conn.execute(_photo_query().where(photos.c.id == photo_id)).mappings().first()
        bought = _bought_ids(conn, user)
        if row is None or not _can_see(row, user, bought):
            raise NotFound("This photo was not found.")
        buyers = _buyers(conn, photo_id)
        ranked = _ranked_photos(conn)
    card = _card(row, user, bought)
    card["buyers"] = [{"email": rules.mask_email(b["email"]), "created_at": b["created_at"]} for b in buyers]
    card["rank"] = next((r["rank"] for r in ranked if r["id"] == photo_id), None)
    return card


# ---------- leaderboard ----------


def _ranked_photos(conn) -> list[dict]:
    rows = conn.execute(_photo_query().where(photos.c.hidden.is_(False))).mappings()
    return rules.rank_photos([{**dict(r), "votes": r["coins_earned"]} for r in rows])


def leaderboard(user: dict | None, limit: int = 50) -> dict:
    """Visible photos ranked by votes (R-9), and creators ranked by the votes their photos received."""
    with get_engine().connect() as conn:
        ranked = _ranked_photos(conn)
        bought = _bought_ids(conn, user)
    creators: dict[str, dict] = {}
    for r in ranked:
        c = creators.setdefault(r["seller_email"], {"email": r["seller_email"], "votes": 0, "shots": 0})
        c["votes"] += r["votes"]
        c["shots"] += 1
    return {
        "photos": [{**_card(r, user, bought), "rank": r["rank"]} for r in ranked[:limit]],
        "creators": [{**c, "email": rules.mask_email(c["email"])} for c in rules.rank_creators(list(creators.values()))],
    }


def _file_path(file: str) -> Path:
    kind, _, name = file.partition("/")
    base = SAMPLE_IMAGES_DIR if kind == "sample" else upload_dir()
    return base / name


def image_path(photo_id: int) -> Path:
    with get_engine().connect() as conn:
        file = conn.execute(select(photos.c.file).where(photos.c.id == photo_id)).scalar_one_or_none()
    if file is None or not _file_path(file).is_file():
        raise NotFound("This photo was not found.")
    return _file_path(file)


def download_path(user: dict, photo_id: int) -> Path:
    with get_engine().connect() as conn:
        row = conn.execute(select(photos).where(photos.c.id == photo_id)).mappings().first()
        if row is None:
            raise NotFound("This photo was not found.")
        allowed = user["is_admin"] or row["seller_id"] == user["id"] or photo_id in _bought_ids(conn, user)
    if not allowed:
        raise Forbidden("Vote for this photo to download it.")
    return image_path(photo_id)


def create_photo(user: dict, title: str, category: str, description: str, data: bytes) -> dict:
    errors: dict[str, str] = {}
    title = (title or "").strip()
    if not title:
        errors["title"] = "Please enter a title"
    if category not in CATEGORIES:
        errors["category"] = "Choose a category from the list"
    try:
        ext = rules.check_image(data)
    except rules.RuleError as e:
        errors["file"] = str(e)
    if errors:
        raise Invalid(errors)
    name = f"{uuid.uuid4().hex}.{ext}"
    path = upload_dir() / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
    try:
        with get_engine().begin() as conn:
            result = conn.execute(
                insert(photos).values(
                    title=title,
                    category=category,
                    description=(description or "").strip(),
                    file=f"upload/{name}",
                    seller_id=user["id"],
                    coins_earned=0,
                    hidden=False,
                    created_at=now_iso(),
                )
            )
            photo_id = result.inserted_primary_key[0]
    except Exception:
        path.unlink(missing_ok=True)
        raise
    return get_photo(user, photo_id)


def my_photos(user: dict) -> dict:
    stmt = _photo_query().where(photos.c.seller_id == user["id"]).order_by(photos.c.id.desc())
    with get_engine().connect() as conn:
        rows = list(conn.execute(stmt).mappings())
        items = []
        for r in rows:
            card = _card(r, user, set())
            card["buyers"] = _buyers(conn, r["id"])
            items.append(card)
    return {"total_earned": sum(i["coins_earned"] for i in items), "photos": items}


def my_purchases(user: dict) -> list[dict]:
    stmt = (
        select(photos, users.c.email.label("seller_email"), orders.c.code, orders.c.created_at.label("bought_at"))
        .select_from(
            order_lines.join(photos, photos.c.id == order_lines.c.photo_id)
            .join(users, users.c.id == photos.c.seller_id)
            .join(orders, orders.c.id == order_lines.c.order_id)
        )
        .where(order_lines.c.buyer_id == user["id"])
        .order_by(order_lines.c.id.desc())
    )
    with get_engine().connect() as conn:
        rows = list(conn.execute(stmt).mappings())
    result = []
    for r in rows:
        card = _card(r, user, {r["id"]})
        card["order_code"] = r["code"]
        card["bought_at"] = r["bought_at"]
        result.append(card)
    return result


# ---------- checkout ----------


def checkout(user: dict, photo_ids: list[int]) -> dict:
    """Check the rules, move the ShareCoin and save the order, in one transaction."""
    with get_engine().begin() as conn:
        balance = conn.execute(select(users.c.balance).where(users.c.id == user["id"])).scalar_one()
        rows = conn.execute(
            select(photos.c.id, photos.c.title, photos.c.seller_id, photos.c.hidden).where(photos.c.id.in_(photo_ids))
        ).mappings()
        found = {r["id"]: rules.CartPhoto(r["id"], r["title"], r["seller_id"], bool(r["hidden"])) for r in rows}
        already = _bought_ids(conn, user) & set(photo_ids)
        try:
            total = rules.check_checkout(user["id"], balance, photo_ids, found, already)
        except rules.RuleError as e:
            raise Conflict(str(e)) from e

        conn.execute(update(users).where(users.c.id == user["id"]).values(balance=users.c.balance - total))
        for pid in photo_ids:
            seller_id = found[pid].seller_id
            conn.execute(
                update(users).where(users.c.id == seller_id).values(balance=users.c.balance + rules.PHOTO_PRICE)
            )
            conn.execute(
                update(photos).where(photos.c.id == pid).values(coins_earned=photos.c.coins_earned + rules.PHOTO_PRICE)
            )
        result = conn.execute(insert(orders).values(buyer_id=user["id"], total=total, created_at=now_iso()))
        order_id = result.inserted_primary_key[0]
        code = f"SS-{order_id:06d}"
        conn.execute(update(orders).where(orders.c.id == order_id).values(code=code))
        conn.execute(
            insert(order_lines),
            [
                {
                    "order_id": order_id,
                    "photo_id": pid,
                    "buyer_id": user["id"],
                    "seller_id": found[pid].seller_id,
                    "price": rules.PHOTO_PRICE,
                }
                for pid in photo_ids
            ],
        )
    return get_order(user, code)


def get_order(user: dict, code: str) -> dict:
    with get_engine().connect() as conn:
        order = conn.execute(select(orders).where(orders.c.code == code)).mappings().first()
        if order is None or (order["buyer_id"] != user["id"] and not user["is_admin"]):
            raise NotFound("This vote order was not found.")
        lines = conn.execute(
            select(photos.c.id, photos.c.title, order_lines.c.price)
            .select_from(order_lines.join(photos, photos.c.id == order_lines.c.photo_id))
            .where(order_lines.c.order_id == order["id"])
            .order_by(order_lines.c.id)
        ).mappings()
        balance = conn.execute(select(users.c.balance).where(users.c.id == order["buyer_id"])).scalar_one()
        return {
            "code": order["code"],
            "total": order["total"],
            "created_at": order["created_at"],
            "balance": balance,
            "photos": [
                {"id": line["id"], "title": line["title"], "price": line["price"], "image_url": f"/api/photos/{line['id']}/image"}
                for line in lines
            ],
        }


# ---------- admin ----------


def admin_photos() -> list[dict]:
    with get_engine().connect() as conn:
        rows = list(conn.execute(_photo_query().order_by(photos.c.id.desc())).mappings())
    items = []
    for r in rows:
        card = _card(r, None, set())
        card["seller"] = r["seller_email"]
        items.append(card)
    return items


def admin_create_photo(admin: dict, title: str, category: str, description: str, data: bytes) -> dict:
    return create_photo(admin, title, category, description, data)


def update_photo(photo_id: int, title: str, category: str, description: str, hidden: bool) -> dict:
    with get_engine().begin() as conn:
        result = conn.execute(
            update(photos)
            .where(photos.c.id == photo_id)
            .values(title=title, category=category, description=description, hidden=hidden)
        )
        if result.rowcount == 0:
            raise NotFound("This photo was not found.")
    return next(p for p in admin_photos() if p["id"] == photo_id)


def admin_orders() -> list[dict]:
    count = func.count(order_lines.c.id).label("photo_count")
    stmt = (
        select(orders.c.code, orders.c.total, orders.c.created_at, users.c.email.label("buyer"), count)
        .select_from(
            orders.join(users, users.c.id == orders.c.buyer_id).join(order_lines, order_lines.c.order_id == orders.c.id)
        )
        .group_by(orders.c.id, users.c.email)
        .order_by(orders.c.id.desc())
    )
    with get_engine().connect() as conn:
        return [dict(r) for r in conn.execute(stmt).mappings()]


def admin_users() -> list[dict]:
    posted = select(photos.c.seller_id, func.count().label("n")).group_by(photos.c.seller_id).subquery()
    bought = select(order_lines.c.buyer_id, func.count().label("n")).group_by(order_lines.c.buyer_id).subquery()
    stmt = (
        select(
            users.c.email,
            users.c.balance,
            users.c.is_admin,
            func.coalesce(posted.c.n, 0).label("photos_posted"),
            func.coalesce(bought.c.n, 0).label("photos_bought"),
        )
        .select_from(
            users.outerjoin(posted, posted.c.seller_id == users.c.id).outerjoin(bought, bought.c.buyer_id == users.c.id)
        )
        .order_by(users.c.id)
    )
    with get_engine().connect() as conn:
        return [dict(r) for r in conn.execute(stmt).mappings()]
