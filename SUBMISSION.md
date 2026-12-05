# Submission: ShareShot

ShareShot is a shop for photos paid in ShareCoin, the site's own coin. Every new account gets 100 ShareCoin, every photo costs 1 ShareCoin, and the coin goes to the seller.

## Team

- <Họ tên thành viên 1>
- <Họ tên thành viên 2>

## Open the app

```
npm install
npm run dev
```

Then open http://localhost:5173. The API runs on http://127.0.0.1:8000.

| Page | URL |
|---|---|
| Cửa hàng | `/` |
| Photo page | `/anh/:id` |
| Giỏ hàng, Thanh toán | `/gio-hang`, `/thanh-toan` |
| Order | `/don-hang/:code` |
| Đăng nhập, Đăng ký | `/dang-nhap`, `/dang-ky` |
| Ảnh của tôi | `/anh-cua-toi` |
| Gian hàng của tôi | `/gian-hang` |
| Admin: photos, orders, accounts | `/admin`, `/admin/don-hang`, `/admin/tai-khoan` |

### Sample accounts

| Email | Password | Role |
|---|---|---|
| `admin@shareshot.vn` | `admin123` | Admin |
| `minh@shareshot.vn` | `minh123` | Seller of 4 sample photos |
| `lan@shareshot.vn` | `lan123` | Seller of 4 sample photos |

`npm run seed` resets to these accounts and the 8 sample photos, and deletes every order, new account and uploaded file. `npm test` runs Vitest, pytest and the Playwright test on their own database and upload folder.

## Extras built

- The cart survives a browser refresh (kept in `localStorage` per account).
- Email format check in the browser and on the server.
- Admin can hide a photo; people who bought it can still download it.
- Admin accounts table with balances, photos posted and photos bought.
- Feature of our own: anyone can post photos for sale in "Gian hàng của tôi" and see who bought each one.

## Not finished

- No refunds, price changes, photo deletion, password reset or email verification (out of scope in the requirements).
- No sorting of photos.
- No watermark: everyone sees the same image; buying adds the download button and the "Ảnh của tôi" entry.

## Extra setup

None beyond `docs/TECH_STACK.md`: Node.js 22.12 or later, uv, and Google Chrome for the Playwright test. Sample photos are from Wikimedia Commons; their authors and licences are in `backend/sample_images/CREDITS.md`.
