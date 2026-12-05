"""npm run seed: reset to backend/sample_data.json and delete every vote, new account and upload."""

from backend.app.config import db_path
from backend.app.db import reset_db


def main() -> None:
    reset_db()
    print(f"Reloaded 3 sample accounts and 8 sample photos; deleted every vote and upload: {db_path()}")


if __name__ == "__main__":
    main()
