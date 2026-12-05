"""ShareCoin, purchase and upload rules. The one place these rules live."""

from dataclasses import dataclass

START_BALANCE = 100
PHOTO_PRICE = 1
MAX_UPLOAD_BYTES = 5 * 1024 * 1024


class RuleError(ValueError):
    """A purchase or an upload that breaks a rule."""


@dataclass(frozen=True)
class CartPhoto:
    id: int
    title: str
    seller_id: int
    hidden: bool


def check_checkout(
    buyer_id: int,
    balance: int,
    photo_ids: list[int],
    found: dict[int, CartPhoto],
    already_bought: set[int],
) -> int:
    """Return the order total, or raise RuleError. `found` holds the photos that exist."""
    if not photo_ids:
        raise RuleError("Giỏ hàng đang trống.")
    if len(set(photo_ids)) != len(photo_ids):
        raise RuleError("Một ảnh chỉ được có một lần trong giỏ.")
    for pid in photo_ids:
        photo = found.get(pid)
        if photo is None or photo.hidden:
            raise RuleError("Có ảnh trong giỏ không còn được bán.")
        if photo.seller_id == buyer_id:
            raise RuleError(f"Bạn không mua được ảnh của chính mình: {photo.title}.")
        if pid in already_bought:
            raise RuleError(f"Bạn đã mua ảnh này rồi: {photo.title}.")
    total = PHOTO_PRICE * len(photo_ids)
    if balance < total:
        raise RuleError(f"Không đủ ShareCoin: cần {total}, bạn còn {balance}.")
    return total


def mask_email(email: str) -> str:
    """an.nguyen@gmail.com -> an***@gmail.com"""
    local, _, domain = email.partition("@")
    return f"{local[:2]}***@{domain}"


def check_image(data: bytes) -> str:
    """Return the file extension for a JPG or PNG of at most 5 MB, or raise RuleError."""
    if not data:
        raise RuleError("Vui lòng chọn một file ảnh.")
    if len(data) > MAX_UPLOAD_BYTES:
        raise RuleError("Ảnh tối đa 5 MB.")
    if data.startswith(b"\xff\xd8\xff"):
        return "jpg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    raise RuleError("Chỉ nhận ảnh JPG hoặc PNG.")
