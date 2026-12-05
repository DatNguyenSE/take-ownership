import pytest

from backend.app.rules import RuleError, check_can_register, check_capacity, seats_left


def test_seats_left_is_capacity_minus_taken():
    assert seats_left(3, 1) == 2
    assert seats_left(3, 3) == 0


def test_full_session_takes_no_registration():
    with pytest.raises(RuleError, match="hết chỗ"):
        check_can_register(capacity=3, taken=3, phone_already_registered=False)


def test_last_seat_can_be_taken():
    check_can_register(capacity=3, taken=2, phone_already_registered=False)


def test_same_phone_cannot_register_twice():
    with pytest.raises(RuleError, match="đã đăng ký"):
        check_can_register(capacity=3, taken=1, phone_already_registered=True)


def test_capacity_cannot_go_below_seats_taken():
    with pytest.raises(RuleError):
        check_capacity(capacity=1, taken=2)
    check_capacity(capacity=2, taken=2)
