import pytest
from fastapi.testclient import TestClient

from backend.app import db

PNG = b"\x89PNG\r\n\x1a\n" + b"\x00" * 64
JPG = b"\xff\xd8\xff\xe0" + b"\x00" * 64


@pytest.fixture()
def client(tmp_path, monkeypatch):
    """A fresh app on its own temporary database and upload folder, so tests never touch real data."""
    monkeypatch.setenv("SS_DB_PATH", str(tmp_path / "test.db"))
    monkeypatch.setenv("SS_UPLOAD_DIR", str(tmp_path / "uploads"))
    db.dispose_engine()
    from backend.app.main import app

    with TestClient(app) as c:
        yield c
    db.dispose_engine()


def sign_up(client, email: str = "an@example.com", password: str = "123456"):
    res = client.post("/api/auth/register", json={"email": email, "password": password})
    assert res.status_code == 201, res.text
    return res


def sign_in(client, email: str, password: str):
    res = client.post("/api/auth/login", json={"email": email, "password": password})
    assert res.status_code == 200, res.text
    return res


def photo_id(client, title: str) -> int:
    return next(p["id"] for p in client.get("/api/photos").json() if p["title"] == title)


def balances(client) -> dict[str, int]:
    sign_in(client, "admin@shareshot.vn", "admin123")
    return {u["email"]: u["balance"] for u in client.get("/api/admin/users").json()}
