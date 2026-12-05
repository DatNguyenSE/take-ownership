from sqlalchemy import update

from backend.app import db
from backend.tests.conftest import JPG, PNG, balances, photo_id, sign_in, sign_up


def test_sample_photos_and_masked_sellers(client):
    photos = client.get("/api/photos").json()
    assert len(photos) == 8
    for cat in ("vo-tri", "thien-nhien", "van-phong", "do-an"):
        assert len([p for p in photos if p["category"] == cat]) == 2
    assert {p["seller"] for p in photos} == {"mi***@shareshot.vn", "la***@shareshot.vn"}
    assert all(p["price"] == 1 and p["coins_earned"] == 0 for p in photos)
    assert client.get(photos[0]["image_url"]).status_code == 200


def test_search_ignores_case_and_filter_by_category(client):
    assert [p["title"] for p in client.get("/api/photos", params={"q": "PHO"}).json()] == ["Beef pho"]
    food = client.get("/api/photos", params={"category": "do-an"}).json()
    assert {p["title"] for p in food} == {"Beef pho", "Banh mi"}


def test_new_account_gets_100_sharecoin(client):
    sign_up(client)
    me = client.get("/api/auth/me").json()
    assert me == {"email": "an@example.com", "balance": 100, "is_admin": False}


def test_email_is_unique_ignoring_case_and_checked(client):
    sign_up(client)
    res = client.post("/api/auth/register", json={"email": "AN@example.com", "password": "x"})
    assert res.status_code == 422 and "email" in res.json()["errors"]
    res = client.post("/api/auth/register", json={"email": "an.example.com", "password": ""})
    assert res.status_code == 422
    assert set(res.json()["errors"]) == {"email", "password"}


def test_login_and_logout(client):
    assert client.post("/api/auth/login", json={"email": "minh@shareshot.vn", "password": "sai"}).status_code == 401
    sign_in(client, "minh@shareshot.vn", "minh123")
    assert client.get("/api/auth/me").json()["email"] == "minh@shareshot.vn"
    client.post("/api/auth/logout")
    assert client.get("/api/auth/me").json() is None


def test_checkout_moves_sharecoin_and_records_buyers(client):
    before = balances(client)
    pho, banh_mi = photo_id(client, "Beef pho"), photo_id(client, "Banh mi")
    sign_up(client)
    res = client.post("/api/checkout", json={"photo_ids": [pho, banh_mi]})
    assert res.status_code == 201, res.text
    order = res.json()
    assert order["code"] == "SS-000001" and order["total"] == 2 and order["balance"] == 98

    page = client.get(f"/api/photos/{pho}").json()
    assert page["coins_earned"] == 1 and page["purchased"] is True
    assert [b["email"] for b in page["buyers"]] == ["an***@example.com"]
    assert len(client.get("/api/me/purchases").json()) == 2
    assert client.get(f"/api/photos/{pho}/download").status_code == 200

    after = balances(client)
    assert after["an@example.com"] == 98
    assert after["minh@shareshot.vn"] == before["minh@shareshot.vn"] + 1
    assert after["lan@shareshot.vn"] == before["lan@shareshot.vn"] + 1
    # No ShareCoin appears or disappears: the buyer's 100 are now split between buyer and sellers.
    assert sum(after.values()) == sum(before.values()) + 100
    assert client.get("/api/admin/orders").json()[0]["code"] == "SS-000001"


def test_cannot_buy_own_photo(client):
    sign_in(client, "minh@shareshot.vn", "minh123")
    res = client.post("/api/checkout", json={"photo_ids": [photo_id(client, "Beef pho")]})
    assert res.status_code == 409 and "own shot" in res.json()["detail"]
    assert client.get("/api/auth/me").json()["balance"] == 100


def test_cannot_buy_twice(client):
    sign_up(client)
    pho = photo_id(client, "Beef pho")
    assert client.post("/api/checkout", json={"photo_ids": [pho]}).status_code == 201
    res = client.post("/api/checkout", json={"photo_ids": [pho]})
    assert res.status_code == 409 and "already voted" in res.json()["detail"]
    assert client.get("/api/auth/me").json()["balance"] == 99
    assert client.get(f"/api/photos/{pho}").json()["coins_earned"] == 1


def test_not_enough_sharecoin_changes_nothing(client):
    sign_up(client)
    with db.get_engine().begin() as conn:
        conn.execute(update(db.users).where(db.users.c.email == "an@example.com").values(balance=1))
    ids = [photo_id(client, "Beef pho"), photo_id(client, "Banh mi")]
    res = client.post("/api/checkout", json={"photo_ids": ids})
    assert res.status_code == 409 and "Not enough ShareCoin" in res.json()["detail"]
    assert client.get("/api/auth/me").json()["balance"] == 1
    assert client.get("/api/me/purchases").json() == []


def test_checkout_needs_sign_in(client):
    assert client.post("/api/checkout", json={"photo_ids": [1]}).status_code == 401


def test_admin_only_for_admin(client):
    sign_up(client)
    assert client.get("/api/admin/users").status_code == 403
    sign_in(client, "admin@shareshot.vn", "admin123")
    assert len(client.get("/api/admin/users").json()) == 4


def test_hidden_photo_is_not_sold_but_buyer_keeps_it(client):
    pho = photo_id(client, "Beef pho")
    sign_up(client)
    client.post("/api/checkout", json={"photo_ids": [pho]})
    sign_in(client, "admin@shareshot.vn", "admin123")
    edit = {"title": "Beef pho", "category": "do-an", "description": "", "hidden": True}
    assert client.put(f"/api/admin/photos/{pho}", json=edit).json()["hidden"] is True
    sign_up(client, "binh@example.com")
    assert pho not in [p["id"] for p in client.get("/api/photos").json()]
    assert client.post("/api/checkout", json={"photo_ids": [pho]}).status_code == 409
    sign_in(client, "an@example.com", "123456")
    assert client.get(f"/api/photos/{pho}/download").status_code == 200


def test_download_needs_a_purchase(client):
    sign_up(client)
    assert client.get(f"/api/photos/{photo_id(client, 'Beef pho')}/download").status_code == 403


def test_upload_shows_in_store_and_seller_area(client):
    sign_up(client)
    res = client.post(
        "/api/me/photos",
        data={"title": "Cà phê sáng", "category": "do-an", "description": ""},
        files={"file": ("cafe.png", PNG, "image/png")},
    )
    assert res.status_code == 201, res.text
    assert res.json()["is_mine"] is True
    assert "Cà phê sáng" in [p["title"] for p in client.get("/api/photos").json()]
    mine = client.get("/api/me/photos").json()
    assert mine["total_earned"] == 0 and len(mine["photos"]) == 1


def test_upload_checks_file_title_and_category(client):
    sign_up(client)
    res = client.post(
        "/api/me/photos",
        data={"title": "", "category": "khac"},
        files={"file": ("a.gif", b"GIF89a....", "image/gif")},
    )
    assert res.status_code == 422
    assert set(res.json()["errors"]) == {"title", "category", "file"}
    ok = client.post("/api/me/photos", data={"title": "A", "category": "vo-tri"}, files={"file": ("a.jpg", JPG, "image/jpeg")})
    assert ok.status_code == 201


def test_reset_restores_sample_data(client):
    sign_up(client)
    client.post("/api/checkout", json={"photo_ids": [photo_id(client, "Beef pho")]})
    db.reset_db()
    sign_in(client, "admin@shareshot.vn", "admin123")
    assert client.get("/api/admin/orders").json() == []
    assert len(client.get("/api/admin/users").json()) == 3
    assert len(client.get("/api/photos").json()) == 8


def test_leaderboard_follows_votes_and_skips_hidden_photos(client):
    board = client.get("/api/leaderboard").json()
    assert len(board["photos"]) == 8 and all(p["coins_earned"] == 0 for p in board["photos"])
    pho, duck = photo_id(client, "Beef pho"), photo_id(client, "Giant rubber duck")
    assert board["photos"][0]["id"] == duck  # tie at 0 votes: the photo shared first ranks first

    sign_up(client)
    client.post("/api/checkout", json={"photo_ids": [pho]})
    sign_up(client, "binh@example.com")
    client.post("/api/checkout", json={"photo_ids": [pho]})
    board = client.get("/api/leaderboard").json()
    assert board["photos"][0]["id"] == pho and board["photos"][0]["rank"] == 1
    assert board["photos"][0]["coins_earned"] == 2
    assert board["creators"][0] == {"email": "mi***@shareshot.vn", "votes": 2, "shots": 4, "rank": 1}
    assert client.get(f"/api/photos/{pho}").json()["rank"] == 1

    sign_in(client, "admin@shareshot.vn", "admin123")
    client.put(f"/api/admin/photos/{pho}", json={"title": "Beef pho", "category": "do-an", "description": "", "hidden": True})
    board = client.get("/api/leaderboard").json()
    assert pho not in [p["id"] for p in board["photos"]]
    assert board["creators"][0]["votes"] == 0


def test_admin_password_can_come_from_the_environment(client, monkeypatch):
    monkeypatch.setenv("SS_ADMIN_PASSWORD", "a-long-demo-secret")
    db.reset_db()
    assert client.post("/api/auth/login", json={"email": "admin@shareshot.vn", "password": "admin123"}).status_code == 401
    sign_in(client, "admin@shareshot.vn", "a-long-demo-secret")
    sign_in(client, "minh@shareshot.vn", "minh123")  # only the admin's password changes
