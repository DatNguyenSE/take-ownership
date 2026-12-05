"""npm run seed: reset to backend/sample_data.json and delete every order, new account and upload."""

from backend.app.config import db_path
from backend.app.db import reset_db


def main() -> None:
    reset_db()
    print(f"Đã nạp lại 3 tài khoản và 8 ảnh mẫu, xóa mọi đơn hàng và ảnh đã tải lên: {db_path()}")


if __name__ == "__main__":
    main()
