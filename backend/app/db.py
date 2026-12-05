"""SQLite tables and engine, through SQLAlchemy Core only."""

import os
import shutil
from datetime import datetime, timezone

from sqlalchemy import (
    Boolean,
    Column,
    Engine,
    ForeignKey,
    Integer,
    MetaData,
    String,
    Table,
    Text,
    UniqueConstraint,
    create_engine,
    event,
    func,
    insert,
    select,
)

from .config import db_path, sample_data, upload_dir
from .rules import START_BALANCE
from .security import hash_password

metadata = MetaData()

users = Table(
    "users",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("email", String, nullable=False, unique=True),
    Column("password_hash", String, nullable=False),
    Column("balance", Integer, nullable=False),
    Column("is_admin", Boolean, nullable=False, default=False),
    Column("created_at", String, nullable=False),
)

tokens = Table(
    "tokens",
    metadata,
    Column("token", String, primary_key=True),
    Column("user_id", Integer, ForeignKey("users.id"), nullable=False),
    Column("created_at", String, nullable=False),
)

photos = Table(
    "photos",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("title", String, nullable=False),
    Column("category", String, nullable=False),
    Column("description", Text, nullable=False, default=""),
    Column("file", String, nullable=False),
    Column("seller_id", Integer, ForeignKey("users.id"), nullable=False),
    Column("coins_earned", Integer, nullable=False, default=0),
    Column("hidden", Boolean, nullable=False, default=False),
    Column("created_at", String, nullable=False),
)

orders = Table(
    "orders",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("code", String, unique=True, nullable=True),
    Column("buyer_id", Integer, ForeignKey("users.id"), nullable=False),
    Column("total", Integer, nullable=False),
    Column("created_at", String, nullable=False),
)

order_lines = Table(
    "order_lines",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_id", Integer, ForeignKey("orders.id"), nullable=False),
    Column("photo_id", Integer, ForeignKey("photos.id"), nullable=False),
    Column("buyer_id", Integer, ForeignKey("users.id"), nullable=False),
    Column("seller_id", Integer, ForeignKey("users.id"), nullable=False),
    Column("price", Integer, nullable=False),
    UniqueConstraint("buyer_id", "photo_id", name="one_purchase_per_photo"),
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
        def _on_connect(dbapi_conn, _record):
            # Let SQLAlchemy start transactions itself, so BEGIN IMMEDIATE below applies.
            dbapi_conn.isolation_level = None
            cur = dbapi_conn.cursor()
            cur.execute("PRAGMA foreign_keys=ON")
            cur.close()

        @event.listens_for(_engine, "begin")
        def _on_begin(conn):
            # Take the write lock at the start, so balance checks and updates can't interleave.
            conn.exec_driver_sql("BEGIN IMMEDIATE")

    return _engine


def dispose_engine() -> None:
    """Forget the engine so the next call reads SS_DB_PATH again (used by tests)."""
    global _engine
    if _engine is not None:
        _engine.dispose()
        _engine = None


def _sample_password(user: dict) -> str:
    """The admin's password can come from SS_ADMIN_PASSWORD, so a public server doesn't use the demo one."""
    override = os.environ.get("SS_ADMIN_PASSWORD", "")
    return override if user["is_admin"] and override else user["password"]


def _insert_sample(conn) -> None:
    data = sample_data()
    created = now_iso()
    ids: dict[str, int] = {}
    for u in data["users"]:
        result = conn.execute(
            insert(users).values(
                email=u["email"].lower(),
                password_hash=hash_password(_sample_password(u)),
                balance=START_BALANCE,
                is_admin=u["is_admin"],
                created_at=created,
            )
        )
        ids[u["email"].lower()] = result.inserted_primary_key[0]
    conn.execute(
        insert(photos),
        [
            {
                "title": p["title"],
                "category": p["category"],
                "description": p["description"],
                "file": f"sample/{p['file']}",
                "seller_id": ids[p["seller"].lower()],
                "coins_earned": 0,
                "hidden": False,
                "created_at": created,
            }
            for p in data["photos"]
        ],
    )


def init_db() -> None:
    """Create tables; load the sample data when the database is new."""
    engine = get_engine()
    metadata.create_all(engine)
    upload_dir().mkdir(parents=True, exist_ok=True)
    with engine.begin() as conn:
        count = conn.execute(select(func.count()).select_from(users)).scalar_one()
        if count == 0:
            _insert_sample(conn)


def reset_db() -> None:
    """Back to the sample data: every order, new account and uploaded file is deleted."""
    engine = get_engine()
    metadata.drop_all(engine)
    metadata.create_all(engine)
    shutil.rmtree(upload_dir(), ignore_errors=True)
    upload_dir().mkdir(parents=True, exist_ok=True)
    with engine.begin() as conn:
        _insert_sample(conn)
