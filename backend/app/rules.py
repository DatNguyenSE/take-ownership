"""ShareCoin, vote, upload and leaderboard rules. The one place these rules live."""

from dataclasses import dataclass

START_BALANCE = 100
PHOTO_PRICE = 1  # one vote costs one ShareCoin
MAX_UPLOAD_BYTES = 5 * 1024 * 1024


class RuleError(ValueError):
    """A vote or an upload that breaks a rule."""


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
    """Return the ShareCoin total for casting these votes, or raise RuleError."""
    if not photo_ids:
        raise RuleError("Your vote basket is empty.")
    if len(set(photo_ids)) != len(photo_ids):
        raise RuleError("A photo can be in the basket only once.")
    for pid in photo_ids:
        photo = found.get(pid)
        if photo is None or photo.hidden:
            raise RuleError("A photo in your basket is no longer available.")
        if photo.seller_id == buyer_id:
            raise RuleError(f"You can't vote for your own shot: {photo.title}.")
        if pid in already_bought:
            raise RuleError(f"You already voted for this photo: {photo.title}.")
    total = PHOTO_PRICE * len(photo_ids)
    if balance < total:
        raise RuleError(f"Not enough ShareCoin: you need {total} and have {balance}.")
    return total


def mask_email(email: str) -> str:
    """an.nguyen@gmail.com -> an***@gmail.com"""
    local, _, domain = email.partition("@")
    return f"{local[:2]}***@{domain}"


def check_image(data: bytes) -> str:
    """Return the file extension for a JPG or PNG of at most 5 MB, or raise RuleError."""
    if not data:
        raise RuleError("Please choose an image file.")
    if len(data) > MAX_UPLOAD_BYTES:
        raise RuleError("Images can be 5 MB at most.")
    if data.startswith(b"\xff\xd8\xff"):
        return "jpg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    raise RuleError("Only JPG or PNG images are accepted.")


def rank_photos(photos: list[dict]) -> list[dict]:
    """Most votes first; on a tie the photo shared first (earlier created_at, then lower id) ranks higher."""
    ordered = sorted(photos, key=lambda p: (-p["votes"], p["created_at"], p["id"]))
    return [{**p, "rank": i + 1} for i, p in enumerate(ordered)]


def rank_creators(creators: list[dict]) -> list[dict]:
    """Most votes received first; then more shots shared; then email for a stable order."""
    ordered = sorted(creators, key=lambda c: (-c["votes"], -c["shots"], c["email"]))
    return [{**c, "rank": i + 1} for i, c in enumerate(ordered)]
