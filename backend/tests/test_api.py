import json

from backend.app.config import SEED_FILE


def test_fresh_database_has_the_seed(client):
    seed = json.loads(SEED_FILE.read_text(encoding="utf-8"))["products"]
    got = {p["id"]: p for p in client.get("/api/products").json()}
    assert len(got) == 10
    for s in seed:
        p = got[s["id"]]
        for key in ("name", "category", "grade", "battery", "price", "stock", "image"):
            assert p[key] == s[key]


def test_images_are_served(client):
    r = client.get("/images/macbook-air-m1.jpg")
    assert r.status_code == 200
    assert r.headers["content-type"] == "image/jpeg"


def test_search_ignores_case_and_accents(client):
    names = lambda q: {p["id"] for p in client.get("/api/products", params={"q": q}).json()}
    assert names("macbook") == {"d01"}
    assert names("IPHONE") == {"d04"}
    assert names("sạc") == {"d09"}
    assert names("SẠC") == {"d09"}
    assert names("sac") == {"d09"}


def test_filters(client):
    laptops = client.get("/api/products", params={"category": "laptop"}).json()
    assert {p["id"] for p in laptops} == {"d01", "d02", "d03"}
    grade_a = client.get("/api/products", params={"grade": "A"}).json()
    assert {p["id"] for p in grade_a} == {"d01", "d04", "d07", "d09"}
    both = client.get("/api/products", params={"category": "laptop", "grade": "B"}).json()
    assert [p["id"] for p in both] == ["d02"]


def test_sort_by_price_and_battery(client):
    prices = [p["price"] for p in client.get("/api/products", params={"sort": "price_asc"}).json()]
    assert prices == sorted(prices)
    batteries = [p["battery"] for p in client.get("/api/products", params={"sort": "battery_desc"}).json()]
    with_battery = [b for b in batteries if b is not None]
    assert with_battery == sorted(with_battery, reverse=True)
    assert batteries[-2:] == [None, None]


def test_checkout_requires_all_fields(client, customer):
    for field in customer:
        bad = {**customer, field: "  "}
        r = client.post(
            "/api/orders", json={"customer": bad, "items": [{"product_id": "d09", "quantity": 1}]}
        )
        assert r.status_code == 422
        assert field in r.json()["errors"]
    assert client.get("/api/admin/orders").json() == []


def test_checkout_rejects_bad_phone_and_email(client, customer):
    for field, value in [("phone", "090123456"), ("phone", "1901234567"), ("email", "a@b")]:
        r = client.post(
            "/api/orders",
            json={"customer": {**customer, field: value}, "items": [{"product_id": "d09", "quantity": 1}]},
        )
        assert r.status_code == 422, (field, value)


def test_admin_add_and_edit_product(client):
    new = {
        "name": "Sạc MagSafe",
        "category": "phu-kien",
        "grade": "A",
        "battery": 80,
        "price": 450000,
        "stock": 5,
        "description": "",
        "image": None,
    }
    r = client.post("/api/admin/products", json=new)
    assert r.status_code == 201
    created = r.json()
    assert created["battery"] is None  # accessories have no battery
    created_id = created["id"]

    edit = {**new, "grade": "B", "price": 400000, "image": "images/usb-c-charger-20w.jpg"}
    r = client.put(f"/api/admin/products/{created_id}", json=edit)
    assert r.status_code == 200
    assert client.get(f"/api/products/{created_id}").json()["grade"] == "B"
    assert len(client.get("/api/products").json()) == 11


def test_device_needs_battery(client):
    r = client.post(
        "/api/admin/products",
        json={"name": "Pixel 7", "category": "dien-thoai", "grade": "A", "battery": None,
              "price": 1, "stock": 1},
    )
    assert r.status_code == 422


def test_image_must_exist_in_seed(client):
    r = client.post(
        "/api/admin/products",
        json={"name": "X", "category": "phu-kien", "grade": "A", "price": 1, "stock": 1,
              "image": "../../etc/passwd"},
    )
    assert r.status_code == 422


def test_orders_newest_first_and_lookup(client, customer):
    items = [{"product_id": "d09", "quantity": 1}]
    first = client.post("/api/orders", json={"customer": customer, "items": items}).json()["code"]
    second = client.post("/api/orders", json={"customer": customer, "items": items}).json()["code"]
    codes = [o["code"] for o in client.get("/api/admin/orders").json()]
    assert codes == [second, first]
    assert len(client.get("/api/orders/lookup", params={"phone": "0901234567"}).json()) == 2
    assert client.get("/api/orders/lookup", params={"phone": "0999999999"}).json() == []


def test_overview(client, customer):
    items = [{"product_id": "d09", "quantity": 3}]
    a = client.post("/api/orders", json={"customer": customer, "items": items}).json()
    b = client.post("/api/orders", json={"customer": customer, "items": items}).json()
    client.patch(f"/api/admin/orders/{b['code']}", json={"status": "Cancelled"})
    ov = client.get("/api/admin/overview").json()
    assert ov["order_count"] == 2
    assert ov["revenue"] == a["total"]
    low_ids = {p["id"] for p in ov["low_stock"]}
    assert low_ids == {"d03", "d04", "d06", "d08"}


def test_delete_product(client):
    assert client.delete("/api/admin/products/d10").status_code == 204
    assert client.get("/api/products/d10").status_code == 404
