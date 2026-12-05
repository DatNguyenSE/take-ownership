"""SQLite tables and engine, through SQLAlchemy Core only."""

from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    Engine,
    ForeignKey,
    Integer,
    MetaData,
    String,
    Table,
    Text,
    create_engine,
    event,
    func,
    insert,
    select,
)

from .config import db_path, seed_data

metadata = MetaData()

products = Table(
    "products",
    metadata,
    Column("id", String, primary_key=True),
    Column("name", String, nullable=False),
    Column("category", String, nullable=False),
    Column("grade", String, nullable=False),
    Column("battery", Integer, nullable=True),
    Column("price", Integer, nullable=False),
    Column("stock", Integer, nullable=False),
    Column("description", Text, nullable=False, default=""),
    Column("image", String, nullable=True),
    Column("created_at", String, nullable=False),
)

orders = Table(
    "orders",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("code", String, unique=True, nullable=True),
    Column("customer_name", String, nullable=False),
    Column("phone", String, nullable=False, index=True),
    Column("email", String, nullable=False),
    Column("address", Text, nullable=False),
    Column("subtotal", Integer, nullable=False),
    Column("shipping", Integer, nullable=False),
    Column("total", Integer, nullable=False),
    Column("status", String, nullable=False, default="New"),
    Column("created_at", String, nullable=False),
)

order_lines = Table(
    "order_lines",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_id", Integer, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False),
    Column("product_id", String, nullable=False),
    Column("product_name", String, nullable=False),
    Column("quantity", Integer, nullable=False),
    Column("unit_price", Integer, nullable=False),
)

_engine: Engine | None = None


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def get_engine() -> Engine:
    global _engine
    if _engine is None:
        path = db_path()
        path.parent.mkdir(parents=True, exist_ok=True)
        _engine = create_engine(f"sqlite:///{path}", connect_args={"check_same_thread": False})

        @event.listens_for(_engine, "connect")
        def _sqlite_pragmas(dbapi_conn, _record):
            cur = dbapi_conn.cursor()
            cur.execute("PRAGMA foreign_keys=ON")
            cur.close()

    return _engine


def dispose_engine() -> None:
    """Forget the engine so the next call reads TO_DB_PATH again (used by tests)."""
    global _engine
    if _engine is not None:
        _engine.dispose()
        _engine = None


def _insert_seed(conn) -> None:
    created = now_iso()
    rows = [
        {
            "id": p["id"],
            "name": p["name"],
            "category": p["category"],
            "grade": p["grade"],
            "battery": p["battery"],
            "price": p["price"],
            "stock": p["stock"],
            "description": p.get("description", ""),
            "image": p.get("image"),
            "created_at": created,
        }
        for p in seed_data()["products"]
    ]
    conn.execute(insert(products), rows)


def init_db() -> None:
    """Create tables; load the seed when the shop has no products yet."""
    engine = get_engine()
    metadata.create_all(engine)
    with engine.begin() as conn:
        count = conn.execute(select(func.count()).select_from(products)).scalar_one()
        if count == 0:
            _insert_seed(conn)


def reset_db() -> None:
    """Back to the sample data, with every order deleted."""
    engine = get_engine()
    metadata.drop_all(engine)
    metadata.create_all(engine)
    with engine.begin() as conn:
        _insert_seed(conn)
