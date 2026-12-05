import pytest

from backend.app.rules import order_totals, shipping_fee


@pytest.mark.parametrize(
    ("subtotal", "fee"),
    [
        (1, 30_000),
        (190_000, 30_000),
        (499_999, 30_000),
        (500_000, 0),
        (500_001, 0),
        (14_900_000, 0),
    ],
)
def test_shipping_threshold(subtotal, fee):
    assert shipping_fee(subtotal) == fee


def test_empty_cart_has_no_shipping():
    assert shipping_fee(0) == 0


def test_total_is_subtotal_plus_shipping():
    t = order_totals([(190_000, 2)])
    assert (t.subtotal, t.shipping, t.total) == (380_000, 30_000, 410_000)
    t = order_totals([(190_000, 3)])
    assert (t.subtotal, t.shipping, t.total) == (570_000, 0, 570_000)


def test_quote_uses_database_prices(client):
    r = client.post("/api/quote", json={"items": [{"product_id": "d09", "quantity": 2}]})
    body = r.json()
    assert body["subtotal"] == 380_000
    assert body["shipping"] == 30_000
    assert body["total"] == 410_000


def test_order_total_follows_rules(client, customer):
    r = client.post(
        "/api/orders",
        json={"customer": customer, "items": [{"product_id": "d09", "quantity": 1}]},
    )
    assert r.status_code == 201
    body = r.json()
    assert (body["subtotal"], body["shipping"], body["total"]) == (190_000, 30_000, 220_000)
