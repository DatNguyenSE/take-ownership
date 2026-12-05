"""Request shapes for the JSON API, with English validation messages."""

import re

from pydantic import BaseModel, field_validator

from .config import CATEGORIES

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _required(value: str, message: str = "Please fill in this field") -> str:
    value = (value or "").strip()
    if not value:
        raise ValueError(message)
    return value


class Credentials(BaseModel):
    email: str
    password: str

    @field_validator("email")
    @classmethod
    def _email(cls, v: str) -> str:
        v = _required(v, "Please enter your email").lower()
        if not EMAIL_RE.match(v):
            raise ValueError("Use an email like name@domain.com")
        return v

    @field_validator("password")
    @classmethod
    def _password(cls, v: str) -> str:
        if not (v or "").strip():
            raise ValueError("Please enter a password")
        return v


class CheckoutRequest(BaseModel):
    photo_ids: list[int]


class PhotoUpdate(BaseModel):
    title: str
    category: str
    description: str = ""
    hidden: bool = False

    @field_validator("title")
    @classmethod
    def _title(cls, v: str) -> str:
        return _required(v, "Please enter a title")

    @field_validator("category")
    @classmethod
    def _category(cls, v: str) -> str:
        if v not in CATEGORIES:
            raise ValueError("Choose a category from the list")
        return v

    @field_validator("description")
    @classmethod
    def _description(cls, v: str) -> str:
        return (v or "").strip()
