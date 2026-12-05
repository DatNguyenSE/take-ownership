import pytest

from backend.app.rules import (
    MAX_UPLOAD_BYTES,
    PHOTO_PRICE,
    START_BALANCE,
    CartPhoto,
    RuleError,
    check_checkout,
    check_image,
    mask_email,
    rank_creators,
    rank_photos,
)

BUYER = 1
FOUND = {
    10: CartPhoto(10, "Beef pho", seller_id=2, hidden=False),
    11: CartPhoto(11, "Banh mi", seller_id=3, hidden=False),
    12: CartPhoto(12, "My own shot", seller_id=BUYER, hidden=False),
    13: CartPhoto(13, "Hidden photo", seller_id=2, hidden=True),
}


def test_start_balance_and_price():
    assert START_BALANCE == 100
    assert PHOTO_PRICE == 1


def test_total_is_one_sharecoin_per_photo():
    assert check_checkout(BUYER, 100, [10, 11], FOUND, set()) == 2


@pytest.mark.parametrize(
    ("photo_ids", "already", "balance", "message"),
    [
        ([], set(), 100, "empty"),
        ([10, 10], set(), 100, "only once"),
        ([99], set(), 100, "no longer available"),
        ([13], set(), 100, "no longer available"),
        ([12], set(), 100, "own shot"),
        ([10], {10}, 100, "already voted"),
        ([10, 11], set(), 1, "Not enough ShareCoin"),
    ],
)
def test_checkout_refusals(photo_ids, already, balance, message):
    with pytest.raises(RuleError, match=message):
        check_checkout(BUYER, balance, photo_ids, FOUND, already)


def test_exact_balance_is_enough():
    assert check_checkout(BUYER, 2, [10, 11], FOUND, set()) == 2


def test_mask_email():
    assert mask_email("an.nguyen@gmail.com") == "an***@gmail.com"
    assert mask_email("a@b.vn") == "a***@b.vn"


def test_check_image_accepts_jpg_and_png_by_content():
    assert check_image(b"\xff\xd8\xff\xe0rest") == "jpg"
    assert check_image(b"\x89PNG\r\n\x1a\nrest") == "png"


@pytest.mark.parametrize(
    ("data", "message"),
    [
        (b"", "choose"),
        (b"GIF89a....", "JPG or PNG"),
        (b"\xff\xd8\xff" + b"\x00" * MAX_UPLOAD_BYTES, "5 MB"),
    ],
)
def test_check_image_refusals(data, message):
    with pytest.raises(RuleError, match=message):
        check_image(data)


def test_photos_rank_by_votes_then_shared_first():
    photos = [
        {"id": 1, "votes": 2, "created_at": "2026-12-05T10:00:00+00:00"},
        {"id": 2, "votes": 5, "created_at": "2026-12-05T11:00:00+00:00"},
        {"id": 3, "votes": 2, "created_at": "2026-12-05T09:00:00+00:00"},
        {"id": 4, "votes": 2, "created_at": "2026-12-05T09:00:00+00:00"},
    ]
    ranked = rank_photos(photos)
    assert [(p["id"], p["rank"]) for p in ranked] == [(2, 1), (3, 2), (4, 3), (1, 4)]


def test_creators_rank_by_votes_received():
    creators = [
        {"email": "b@x.vn", "votes": 3, "shots": 1},
        {"email": "a@x.vn", "votes": 3, "shots": 2},
        {"email": "c@x.vn", "votes": 7, "shots": 1},
    ]
    assert [c["email"] for c in rank_creators(creators)] == ["c@x.vn", "a@x.vn", "b@x.vn"]