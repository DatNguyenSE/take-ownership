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

from .config import db_path, sample_sessions

metadata = MetaData()

sessions = Table(
    "sessions",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("title", String, nullable=False),
    Column("track", String, nullable=False),
    Column("start_time", String, nullable=False),
    Column("end_time", String, nullable=False),
    Column("room", String, nullable=False),
    Column("host", String, nullable=False),
    Column("capacity", Integer, nullable=False),
    Column("description", Text, nullable=False, default=""),
)

registrations = Table(
    "registrations",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("code", String, unique=True, nullable=True),
    Column("name", String, nullable=False),
    Column("phone", String, nullable=False, index=True),
    Column("email", String, nullable=False),
    Column("session_id", Integer, ForeignKey("sessions.id"), nullable=False),
    Column("status", String, nullable=False, default="Registered"),
    Column("created_at", String, nullable=False),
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
            # Take the write lock at the start, so the seat check and the insert can't interleave.
            conn.exec_driver_sql("BEGIN IMMEDIATE")

    return _engine


def dispose_engine() -> None:
    """Forget the engine so the next call reads TO_DB_PATH again (used by tests)."""
    global _engine
    if _engine is not None:
        _engine.dispose()
        _engine = None


def _insert_sample(conn) -> None:
    conn.execute(insert(sessions), [dict(s) for s in sample_sessions()])


def init_db() -> None:
    """Create tables; load the sample sessions when the database is new."""
    engine = get_engine()
    metadata.create_all(engine)
    with engine.begin() as conn:
        count = conn.execute(select(func.count()).select_from(sessions)).scalar_one()
        if count == 0:
            _insert_sample(conn)


def reset_db() -> None:
    """Back to the sample sessions, with every registration deleted."""
    engine = get_engine()
    metadata.drop_all(engine)
    metadata.create_all(engine)
    with engine.begin() as conn:
        _insert_sample(conn)
