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
)

BUYER = 1
FOUND = {
    10: CartPhoto(10, "Phở bò", seller_id=2, hidden=False),
    11: CartPhoto(11, "Bánh mì", seller_id=3, hidden=False),
    12: CartPhoto(12, "Ảnh của tôi", seller_id=BUYER, hidden=False),
    13: CartPhoto(13, "Ảnh đã ẩn", seller_id=2, hidden=True),
}


def test_start_balance_and_price():
    assert START_BALANCE == 100
    assert PHOTO_PRICE == 1


def test_total_is_one_sharecoin_per_photo():
    assert check_checkout(BUYER, 100, [10, 11], FOUND, set()) == 2


@pytest.mark.parametrize(
    ("photo_ids", "already", "balance", "message"),
    [
        ([], set(), 100, "trống"),
        ([10, 10], set(), 100, "một lần"),
        ([99], set(), 100, "không còn"),
        ([13], set(), 100, "không còn"),
        ([12], set(), 100, "chính mình"),
        ([10], {10}, 100, "đã mua"),
        ([10, 11], set(), 1, "Không đủ ShareCoin"),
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
        (b"", "chọn"),
        (b"GIF89a....", "JPG hoặc PNG"),
        (b"\xff\xd8\xff" + b"\x00" * MAX_UPLOAD_BYTES, "5 MB"),
    ],
)
def test_check_image_refusals(data, message):
    with pytest.raises(RuleError, match=message):
        check_image(data)
