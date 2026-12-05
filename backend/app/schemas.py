"""Request and response shapes for the JSON API."""

import re

from pydantic import BaseModel, field_validator, model_validator

from .config import TRACKS

TIME_RE = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")
PHONE_RE = re.compile(r"^0\d{9}$")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _required(value: str) -> str:
    value = (value or "").strip()
    if not value:
        raise ValueError("Vui lòng nhập thông tin này")
    return value


class Session(BaseModel):
    id: int
    title: str
    track: str
    start_time: str
    end_time: str
    room: str
    host: str
    capacity: int
    description: str
    taken: int
    seats_left: int


class SessionInput(BaseModel):
    title: str
    track: str
    start_time: str
    end_time: str
    room: str
    host: str
    capacity: int
    description: str = ""

    @field_validator("title", "room", "host")
    @classmethod
    def _text(cls, v: str) -> str:
        return _required(v)

    @field_validator("track")
    @classmethod
    def _track(cls, v: str) -> str:
        if v not in TRACKS:
            raise ValueError("Chọn một nhóm có trong danh sách")
        return v

    @field_validator("start_time", "end_time")
    @classmethod
    def _time(cls, v: str) -> str:
        v = (v or "").strip()
        if not TIME_RE.match(v):
            raise ValueError("Nhập giờ theo dạng HH:MM")
        return v

    @field_validator("description")
    @classmethod
    def _description(cls, v: str) -> str:
        return (v or "").strip()

    @model_validator(mode="after")
    def _end_after_start(self):
        if self.end_time <= self.start_time:
            raise ValueError("Giờ kết thúc phải sau giờ bắt đầu")
        return self


class RegistrationRequest(BaseModel):
    session_id: int
    name: str
    phone: str
    email: str

    @field_validator("name")
    @classmethod
    def _name(cls, v: str) -> str:
        return _required(v)

    @field_validator("phone")
    @classmethod
    def _phone(cls, v: str) -> str:
        v = _required(v).replace(" ", "")
        if not PHONE_RE.match(v):
            raise ValueError("Số điện thoại gồm 10 chữ số, bắt đầu bằng 0")
        return v

    @field_validator("email")
    @classmethod
    def _email(cls, v: str) -> str:
        v = _required(v)
        if not EMAIL_RE.match(v):
            raise ValueError("Email theo dạng ten@domain.com")
        return v


class Registration(BaseModel):
    code: str
    name: str
    phone: str
    email: str
    session_id: int
    session_title: str
    start_time: str
    end_time: str
    status: str
    created_at: str
