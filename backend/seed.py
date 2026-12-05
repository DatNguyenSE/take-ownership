"""npm run seed: reset the database to seed/seed-products.json and delete every order."""

from backend.app.config import db_path
from backend.app.db import reset_db


def main() -> None:
    reset_db()
    print(f"Đã nạp lại 10 sản phẩm mẫu và xóa mọi đơn hàng: {db_path()}")


if __name__ == "__main__":
    main()
