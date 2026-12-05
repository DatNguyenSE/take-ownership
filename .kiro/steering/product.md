
# Product

We build our own app on the challenge's rules: Kiro with AgentWorks, the stack and the four commands, the tests, the commits, `SUBMISSION.md`. Ignore the Take Ownership shop in `docs/requirements.md` and the files in `seed/`, and don't edit or delete them. The full requirements are in `agentworks-docs/define/requirements/requirements.md`.

## What we build

**ShareShot**, a shop for good-looking photos paid in **ShareCoin**, the site's own coin, not real money. It runs on one computer. Interface labels are in Vietnamese.

- Accounts sign up with an email and a password and get 100 ShareCoin.
- Every photo costs 1 ShareCoin and can be sold any number of times. Each account buys a photo once and can't buy its own photos.
- The ShareCoin goes to the seller's balance. The photo page shows the ShareCoin it has earned and its buyers (emails masked like `an***@gmail.com`).
- Anyone signed in posts photos for sale in "Gian hàng của tôi".
- One admin account manages photos, orders and accounts.

Categories: Vô tri, Thiên nhiên, Văn phòng, Đồ ăn.

### Pages

- **Cửa hàng**: grid of photos with title, category badge, price, masked seller and purchases. Search by title ignoring case, filter by category.
- **Photo page**: large photo, description, price, seller, ShareCoin earned, buyers, and "Thêm vào giỏ", "Tải về", "Ảnh của bạn" or "Đăng nhập để mua".
- **Giỏ hàng** and **Thanh toán**: photos in the cart, total, balance before and after. The server checks everything again.
- **Order page**: code like `SS-000001`, total, new balance, download buttons.
- **Ảnh của tôi**: photos bought. **Gian hàng của tôi**: upload (JPG or PNG, 5 MB at most) and sold photos with full buyer emails.
- **Admin**: photos (add, edit, hide), orders, accounts with balances.

### Rules

- New accounts get exactly 100 ShareCoin. A photo costs 1 ShareCoin; the order total is the number of photos.
- No buying your own photo, a photo already bought, a hidden photo, the same photo twice in one order, or an empty cart.
- The balance must cover the total and never goes below zero.
- ShareCoin is never created or lost by a purchase. A photo's `coins_earned` always equals its number of buyers.
- Checking, moving the ShareCoin and saving the order happen in one transaction.
- Emails are unique, ignoring case. Uploads are JPG or PNG by content, 5 MB at most.

### Sample data

3 accounts (`admin@shareshot.vn`, `minh@shareshot.vn`, `lan@shareshot.vn`) and 8 photos, 2 per category, from Wikimedia Commons with credits in `backend/sample_images/CREDITS.md`. No orders.

## Look and tone

Use the colors, fonts, surfaces and tone of `docs/BRAND.md`, with the name ShareShot. ShareCoin is always shown with its unit, for example "1 ShareCoin". Plain Vietnamese labels, no exclamation marks.
