"""Reads and writes for sessions and registrations. Rules come from rules.py."""

from sqlalchemy import func, insert, select, update

from . import rules
from .db import get_engine, now_iso, registrations, sessions
from .schemas import RegistrationRequest, SessionInput


class NotFound(LookupError):
    pass


class Conflict(ValueError):
    pass


def _taken(conn, session_id: int) -> int:
    stmt = (
        select(func.count())
        .select_from(registrations)
        .where(
            registrations.c.session_id == session_id,
            registrations.c.status.in_(rules.SEAT_STATUSES),
        )
    )
    return conn.execute(stmt).scalar_one()


def _session_rows(conn, session_id: int | None = None) -> list[dict]:
    taken = (
        select(registrations.c.session_id, func.count().label("taken"))
        .where(registrations.c.status.in_(rules.SEAT_STATUSES))
        .group_by(registrations.c.session_id)
        .subquery()
    )
    stmt = (
        select(sessions, func.coalesce(taken.c.taken, 0).label("taken"))
        .select_from(sessions.outerjoin(taken, taken.c.session_id == sessions.c.id))
        .order_by(sessions.c.start_time, sessions.c.id)
    )
    if session_id is not None:
        stmt = stmt.where(sessions.c.id == session_id)
    rows = []
    for row in conn.execute(stmt).mappings():
        item = dict(row)
        item["seats_left"] = rules.seats_left(item["capacity"], item["taken"])
        rows.append(item)
    return rows


def list_sessions(q: str = "", track: str = "") -> list[dict]:
    with get_engine().connect() as conn:
        rows = _session_rows(conn)
    needle = q.strip().casefold()
    if needle:
        rows = [r for r in rows if needle in r["title"].casefold()]
    if track:
        rows = [r for r in rows if r["track"] == track]
    return rows


def get_session(session_id: int) -> dict:
    with get_engine().connect() as conn:
        rows = _session_rows(conn, session_id)
    if not rows:
        raise NotFound("Không tìm thấy phiên này.")
    return rows[0]


def create_session(body: SessionInput) -> dict:
    try:
        rules.check_capacity(body.capacity, 0)
    except rules.RuleError as e:
        raise Conflict(str(e)) from e
    with get_engine().begin() as conn:
        result = conn.execute(insert(sessions).values(**body.model_dump()))
        session_id = result.inserted_primary_key[0]
    return get_session(session_id)


def update_session(session_id: int, body: SessionInput) -> dict:
    with get_engine().begin() as conn:
        found = conn.execute(select(sessions.c.id).where(sessions.c.id == session_id)).first()
        if found is None:
            raise NotFound("Không tìm thấy phiên này.")
        try:
            rules.check_capacity(body.capacity, _taken(conn, session_id))
        except rules.RuleError as e:
            raise Conflict(str(e)) from e
        conn.execute(update(sessions).where(sessions.c.id == session_id).values(**body.model_dump()))
    return get_session(session_id)


def register(body: RegistrationRequest) -> dict:
    """Check the seat and the duplicate, and save, in one transaction."""
    with get_engine().begin() as conn:
        session = conn.execute(select(sessions).where(sessions.c.id == body.session_id)).mappings().first()
        if session is None:
            raise NotFound("Không tìm thấy phiên này.")
        duplicate = conn.execute(
            select(func.count())
            .select_from(registrations)
            .where(
                registrations.c.session_id == body.session_id,
                registrations.c.phone == body.phone,
                registrations.c.status.in_(rules.SEAT_STATUSES),
            )
        ).scalar_one()
        try:
            rules.check_can_register(session["capacity"], _taken(conn, body.session_id), duplicate > 0)
        except rules.RuleError as e:
            raise Conflict(str(e)) from e
        result = conn.execute(
            insert(registrations).values(
                name=body.name,
                phone=body.phone,
                email=body.email,
                session_id=body.session_id,
                status="Registered",
                created_at=now_iso(),
            )
        )
        new_id = result.inserted_primary_key[0]
        code = f"WB-{new_id:06d}"
        conn.execute(update(registrations).where(registrations.c.id == new_id).values(code=code))
    return get_registration(code)


def _registration_query():
    return (
        select(
            registrations,
            sessions.c.title.label("session_title"),
            sessions.c.start_time,
            sessions.c.end_time,
        )
        .select_from(registrations.join(sessions, sessions.c.id == registrations.c.session_id))
        .order_by(registrations.c.id.desc())
    )


def get_registration(code: str) -> dict:
    with get_engine().connect() as conn:
        row = conn.execute(_registration_query().where(registrations.c.code == code)).mappings().first()
    if row is None:
        raise NotFound("Không tìm thấy đăng ký này.")
    return dict(row)


def list_registrations() -> list[dict]:
    with get_engine().connect() as conn:
        return [dict(r) for r in conn.execute(_registration_query()).mappings()]
