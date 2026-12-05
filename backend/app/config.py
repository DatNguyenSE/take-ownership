"""Paths and constants shared by the backend."""

import json
import os
from functools import lru_cache
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[2]
SEED_DIR = ROOT_DIR / "seed"
SEED_FILE = SEED_DIR / "seed-products.json"
IMAGES_DIR = SEED_DIR / "images"
DEFAULT_DB_PATH = ROOT_DIR / "backend" / "data" / "shop.db"

CATEGORIES_WITH_BATTERY = {"laptop", "dien-thoai", "may-tinh-bang"}
GRADES = ("A", "B", "C", "Parts")
ORDER_STATUSES = ("New", "Shipping", "Completed", "Cancelled")
LOW_STOCK_LIMIT = 3


def db_path() -> Path:
    """Database file, overridable with TO_DB_PATH (tests and e2e use their own)."""
    return Path(os.environ.get("TO_DB_PATH", str(DEFAULT_DB_PATH)))


@lru_cache
def seed_data() -> dict:
    return json.loads(SEED_FILE.read_text(encoding="utf-8"))


def category_slugs() -> set[str]:
    return {c["slug"] for c in seed_data()["categories"]}
