"""Request and response models, validated at the API boundary."""

import re
from typing import Literal

from pydantic import BaseModel, Field, field_validator, model_validator

from .config import CATEGORIES_WITH_BATTERY, IMAGES_DIR, category_slugs

PHONE_RE = re.compile(r"^0\d{9}$")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

Grade = Literal["A", "B", "C", "Parts"]
Status = Literal["New", "Shipping", "Completed", "Cancelled"]


class Product(BaseModel):
    id: str
    name: str
    category: str
    grade: Grade
    battery: int | None
    price: int
    stock: int
    description: str
    image: str | None


class ProductInput(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    category: str
    grade: Grade
    battery: int | None = Field(default=None, ge=0, le=100)
    price: int = Field(ge=0)
    stock: int = Field(ge=0)
    description: str = Field(default="", max_length=2000)
    image: str | None = None

    @field_validator("name", "description")
    @classmethod
    def _strip(cls, v: str) -> str:
        return v.strip()

    @field_validator("category")
    @classmethod
    def _category(cls, v: str) -> str:
        if v not in category_slugs():
            raise ValueError("Danh mục không hợp lệ")
        return v

    @field_validator("image")
    @classmethod
    def _image(cls, v: str | None) -> str | None:
        if not v:
            return None
        name = v.removeprefix("images/")
        if "/" in name or "\\" in name or not (IMAGES_DIR / name).is_file():
            raise ValueError("Ảnh phải là một file có sẵn trong seed/images")
        return f"images/{name}"

    @model_validator(mode="after")
    def _battery_rule(self):
        if not self.name:
            raise ValueError("Tên sản phẩm không được để trống")
        if self.category in CATEGORIES_WITH_BATTERY and self.battery is None:
            raise ValueError("Laptop, điện thoại và máy tính bảng cần phần trăm pin")
        if self.category not in CATEGORIES_WITH_BATTERY:
            self.battery = None
        return self


class CartItem(BaseModel):
    product_id: str
    quantity: int = Field(ge=1, le=999)


class QuoteRequest(BaseModel):
    items: list[CartItem]


class QuoteLine(BaseModel):
    product_id: str
    name: str
    unit_price: int
    quantity: int
    stock: int
    image: str | None
    grade: Grade
    line_total: int
    error: str | None = None


class Quote(BaseModel):
    lines: list[QuoteLine]
    subtotal: int
    shipping: int
    total: int
    free_shipping_from: int


class Customer(BaseModel):
    name: str
    phone: str
    email: str
    address: str

    @field_validator("name", "phone", "email", "address", mode="before")
    @classmethod
    def _required(cls, v):
        if v is None or (isinstance(v, str) and not v.strip()):
            raise ValueError("Bắt buộc")
        return v.strip() if isinstance(v, str) else v

    @field_validator("phone")
    @classmethod
    def _phone(cls, v: str) -> str:
        v = v.replace(" ", "")
        if not PHONE_RE.match(v):
            raise ValueError("Số điện thoại gồm đúng 10 chữ số, bắt đầu bằng 0")
        return v

    @field_validator("email")
    @classmethod
    def _email(cls, v: str) -> str:
        if not EMAIL_RE.match(v):
            raise ValueError("Email chưa đúng dạng, ví dụ ten@domain.com")
        return v.lower()


class OrderRequest(BaseModel):
    customer: Customer
    items: list[CartItem] = Field(min_length=1)


class OrderLine(BaseModel):
    product_id: str
    product_name: str
    quantity: int
    unit_price: int


class Order(BaseModel):
    code: str
    customer_name: str
    phone: str
    email: str
    address: str
    subtotal: int
    shipping: int
    total: int
    status: Status
    created_at: str
    lines: list[OrderLine]


class StatusUpdate(BaseModel):
    status: Status
