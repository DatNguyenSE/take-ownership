"""Shipping and stock rules. The one place these rules live."""

from dataclasses import dataclass

FREE_SHIPPING_FROM = 500_000
SHIPPING_FEE = 30_000


def shipping_fee(subtotal: int) -> int:
    """Free from 500.000 ₫ subtotal, otherwise 30.000 ₫. An empty cart ships nothing."""
    if subtotal <= 0:
        return 0
    return 0 if subtotal >= FREE_SHIPPING_FROM else SHIPPING_FEE


@dataclass(frozen=True)
class Totals:
    subtotal: int
    shipping: int
    total: int


def order_totals(lines: list[tuple[int, int]]) -> Totals:
    """lines = [(unit_price, quantity), ...]"""
    subtotal = sum(price * qty for price, qty in lines)
    shipping = shipping_fee(subtotal)
    return Totals(subtotal=subtotal, shipping=shipping, total=subtotal + shipping)


class StockError(ValueError):
    """Raised when a quantity can't be bought."""


def check_stock(name: str, stock: int, quantity: int) -> None:
    if quantity < 1:
        raise StockError(f"Số lượng của {name} phải từ 1 trở lên.")
    if stock <= 0:
        raise StockError(f"{name} đã hết hàng.")
    if quantity > stock:
        raise StockError(f"{name} chỉ còn {stock} chiếc.")
