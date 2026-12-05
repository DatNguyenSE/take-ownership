"""Capacity and duplicate rules. The one place these rules live."""

# Registrations that hold a seat. Cancelled ones don't.
SEAT_STATUSES = ("Registered", "Checked in")


class RuleError(ValueError):
    """A registration or a capacity change that breaks a rule."""


def seats_left(capacity: int, taken: int) -> int:
    return max(capacity - taken, 0)


def check_can_register(capacity: int, taken: int, phone_already_registered: bool) -> None:
    """One registration takes one seat; the same phone can't register twice for a session."""
    if phone_already_registered:
        raise RuleError("Số điện thoại này đã đăng ký phiên này.")
    if taken >= capacity:
        raise RuleError("Phiên này đã hết chỗ.")


def check_capacity(capacity: int, taken: int) -> None:
    """The organizer can't set a capacity below the seats already taken."""
    if capacity < 1:
        raise RuleError("Sức chứa phải từ 1 trở lên.")
    if capacity < taken:
        raise RuleError(f"Sức chứa không được nhỏ hơn số chỗ đã có người đăng ký ({taken}).")
