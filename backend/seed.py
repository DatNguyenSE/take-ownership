"""npm run seed: reset the database to backend/sample_data.json and delete every registration."""

from backend.app.config import db_path
from backend.app.db import reset_db


def main() -> None:
    reset_db()
    print(f"Đã nạp lại 6 phiên mẫu và xóa mọi đăng ký: {db_path()}")


if __name__ == "__main__":
    main()
