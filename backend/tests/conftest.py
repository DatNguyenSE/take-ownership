import pytest
from fastapi.testclient import TestClient

from backend.app import db


@pytest.fixture()
def client(tmp_path, monkeypatch):
    """A fresh app on its own temporary database, so tests never touch real data."""
    monkeypatch.setenv("TO_DB_PATH", str(tmp_path / "test.db"))
    db.dispose_engine()
    from backend.app.main import app

    with TestClient(app) as c:
        yield c
    db.dispose_engine()


def attendee(phone: str = "0901234567", session_id: int = 6) -> dict:
    return {"session_id": session_id, "name": "Nguyễn Văn A", "phone": phone, "email": "a@example.com"}
