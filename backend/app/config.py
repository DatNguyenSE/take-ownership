"""Paths and constants shared by the backend."""

import json
import os
from functools import lru_cache
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[2]
SAMPLE_FILE = ROOT_DIR / "backend" / "sample_data.json"
DEFAULT_DB_PATH = ROOT_DIR / "backend" / "data" / "party.db"

EVENT_DATE = "05/12/2026"
TRACKS = ("Keynote", "Workshop", "Build", "Networking")
STATUSES = ("Registered", "Checked in", "Cancelled")


def db_path() -> Path:
    """Database file, overridable with TO_DB_PATH (tests and e2e use their own)."""
    return Path(os.environ.get("TO_DB_PATH", str(DEFAULT_DB_PATH)))


@lru_cache
def sample_sessions() -> list[dict]:
    return json.loads(SAMPLE_FILE.read_text(encoding="utf-8"))["sessions"]
