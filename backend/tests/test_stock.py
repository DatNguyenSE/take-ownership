import pytest

from backend.app.rules import StockError, check_stock


def test_check_stock_rules():
    check_stock("X", 4, 4)
    with pytest.raises(StockError):
        check_stock("X", 0, 1)
    with pytest.raises(StockError):
        check_stock("X", 4, 5)
    with pytest.raises(StockError):
        check_stock("X", 4, 0)


def _stock(client, pid):
    return client.get(f"/api/products/{pid}").json()["stock"]


def test_order_lowers_stock(client, customer):
    before = _stock(client, "d01")
    r = client.post(
        "/api/orders",
        json={"customer": customer, "items": [{"product_id": "d01", "quantity": 2}]},
    )
    assert r.status_code == 201
    assert r.json()["code"].startswith("TO-")
    assert _stock(client, "d01") == before - 2


def test_sold_out_cannot_be_bought(client, customer):
    r = client.post(
        "/api/orders",
        json={"customer": customer, "items": [{"product_id": "d03", "quantity": 1}]},
    )
    assert r.status_code == 409
    assert client.get("/api/admin/orders").json() == []


def test_more_than_stock_cannot_be_bought(client, customer):
    r = client.post(
        "/api/orders",
        json={"customer": customer, "items": [{"product_id": "d04", "quantity": 4}]},
    )
    assert r.status_code == 409
    assert _stock(client, "d04") == 3


def test_failed_line_rolls_back_whole_order(client, customer):
    r = client.post(
        "/api/orders",
        json={
            "customer": customer,
            "items": [
                {"product_id": "d01", "quantity": 1},
                {"product_id": "d08", "quantity": 1},
            ],
        },
    )
    assert r.status_code == 409
    assert _stock(client, "d01") == 4


def test_duplicate_lines_are_merged_for_stock(client, customer):
    r = client.post(
        "/api/orders",
        json={
            "customer": customer,
            "items": [
                {"product_id": "d06", "quantity": 1},
                {"product_id": "d06", "quantity": 2},
            ],
        },
    )
    assert r.status_code == 409
    assert _stock(client, "d06") == 2


def test_cancel_puts_items_back_once(client, customer):
    code = client.post(
        "/api/orders",
        json={"customer": customer, "items": [{"product_id": "d05", "quantity": 3}]},
    ).json()["code"]
    assert _stock(client, "d05") == 5
    assert client.patch(f"/api/admin/orders/{code}", json={"status": "Cancelled"}).status_code == 200
    assert _stock(client, "d05") == 8
    assert client.patch(f"/api/admin/orders/{code}", json={"status": "Cancelled"}).status_code == 200
    assert _stock(client, "d05") == 8
    assert client.patch(f"/api/admin/orders/{code}", json={"status": "New"}).status_code == 409
