"""Paths and constants shared by the backend."""

import json
import os
from functools import lru_cache
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[2]
SAMPLE_FILE = ROOT_DIR / "backend" / "sample_data.json"
SAMPLE_IMAGES_DIR = ROOT_DIR / "backend" / "sample_images"
DEFAULT_DB_PATH = ROOT_DIR / "backend" / "data" / "shareshot.db"
DEFAULT_UPLOAD_DIR = ROOT_DIR / "backend" / "data" / "uploads"

CATEGORIES = {
    "vo-tri": "Vô tri",
    "thien-nhien": "Thiên nhiên",
    "van-phong": "Văn phòng",
    "do-an": "Đồ ăn",
}

TOKEN_COOKIE = "ss_token"


def db_path() -> Path:
    """Database file, overridable with SS_DB_PATH (tests and e2e use their own)."""
    return Path(os.environ.get("SS_DB_PATH", str(DEFAULT_DB_PATH)))


def upload_dir() -> Path:
    """Folder for uploaded photos, overridable with SS_UPLOAD_DIR."""
    return Path(os.environ.get("SS_UPLOAD_DIR", str(DEFAULT_UPLOAD_DIR)))


@lru_cache
def sample_data() -> dict:
    return json.loads(SAMPLE_FILE.read_text(encoding="utf-8"))
