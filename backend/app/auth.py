"""Who is signed in: FastAPI dependencies that read the ss_token cookie."""

from fastapi import Depends, HTTPException, Request
from sqlalchemy import select

from .config import TOKEN_COOKIE
from .db import get_engine, tokens, users


def current_user(request: Request) -> dict | None:
    token = request.cookies.get(TOKEN_COOKIE)
    if not token:
        return None
    stmt = (
        select(users.c.id, users.c.email, users.c.balance, users.c.is_admin)
        .select_from(tokens.join(users, users.c.id == tokens.c.user_id))
        .where(tokens.c.token == token)
    )
    with get_engine().connect() as conn:
        row = conn.execute(stmt).mappings().first()
    return dict(row) if row else None


def require_user(user: dict | None = Depends(current_user)) -> dict:
    if user is None:
        raise HTTPException(status_code=401, detail="Vui lòng đăng nhập.")
    return user


def require_admin(user: dict = Depends(require_user)) -> dict:
    if not user["is_admin"]:
        raise HTTPException(status_code=403, detail="Bạn không có quyền xem trang này.")
    return user
