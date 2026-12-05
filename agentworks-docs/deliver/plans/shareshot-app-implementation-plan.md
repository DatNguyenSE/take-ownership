# Implementation Plan: shareshot-app

This plan is the single source of truth for Implementation of the one unit, `shareshot-app`. Functional Design was skipped at the user's request, so the data model and the API are fixed here. Requirement IDs (FR, R) refer to `agentworks-docs/define/requirements/requirements.md`. There are no user stories.

Budget: 60 minutes. Code goes in the workspace root (`d:\ADMIN\AWS\event\take-ownership-build`), never in `agentworks-docs/`. Existing files are edited in place. One commit after each group of steps; `npm run dev` must work after every commit.

## Unit context

- **Delivers**: FR-1 to FR-14, R-1 to R-8, success criteria 1 to 8.
- **Depends on**: nothing outside the repo. New Python package `python-multipart` (needed by FastAPI for file upload), added with `uv add`.
- **Owns**: tables `users`, `tokens`, `photos`, `orders`, `order_lines`; the upload folder.
- **Boundaries**: the backend is the source of truth for balances, prices, ownership and purchases. The frontend never decides a purchase is allowed.

## Data model (SQLAlchemy Core, SQLite)

| Table | Columns |
|---|---|
| `users` | `id` PK; `email` unique, stored lower case; `password_hash`; `balance` int, 100 on sign-up; `is_admin` bool; `created_at` |
| `tokens` | `token` PK (random, `secrets.token_urlsafe(32)`); `user_id` FK; `created_at` |
| `photos` | `id` PK; `title`; `category` (`vo-tri`, `thien-nhien`, `van-phong`, `do-an`); `description`; `file` (`sample/<name>` or `upload/<uuid>.<ext>`); `seller_id` FK; `coins_earned` int, starts at 0; `hidden` bool; `created_at` |
| `orders` | `id` PK; `code` unique (`SS-000001` from the id); `buyer_id` FK; `total` int; `created_at` |
| `order_lines` | `id` PK; `order_id` FK; `photo_id` FK; `buyer_id` FK; `seller_id` FK; `price` int (always 1). Unique (`buyer_id`, `photo_id`), so the database also blocks buying a photo twice |

Price is a constant `PHOTO_PRICE = 1` in `rules.py`, not a column. Per the user's answer, `coins_earned` stores the ShareCoin a photo has earned; it always equals its number of `order_lines` (R-5).

## Checkout transaction (R-2 to R-6)

Inside one `BEGIN IMMEDIATE` transaction:
1. Load the buyer and the photos for the ids sent by the browser.
2. `rules.check_checkout(...)` refuses: empty cart, the same id twice, an unknown or hidden photo, the buyer's own photo, a photo already bought, a balance below the total.
3. Subtract the total from the buyer; add 1 to each seller's balance and to each photo's `coins_earned`.
4. Insert the order, set its code, insert the lines.
Any error rolls everything back and returns 409 with a Vietnamese message.

## Auth

Sign-up and sign-in set an `HttpOnly`, `SameSite=Lax` cookie `ss_token`. The API reads it on every request. Passwords are hashed with `hashlib.pbkdf2_hmac('sha256', ...)` and a random salt. Not signed in: 401. Not admin on admin routes: 403. A plain cookie works for the download links and through the Vite proxy.

## API (all under `/api`)

| Method and path | Who | Purpose |
|---|---|---|
| `POST /auth/register` `{email, password}` | anyone | FR-1, R-1, R-7 |
| `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` | anyone | FR-2, FR-3 (`me` returns email, balance, is_admin, or null) |
| `GET /photos?q=&category=` | anyone | FR-4, visible photos only, with masked seller, purchase count, and `is_mine` and `purchased` for the viewer |
| `GET /photos/{id}` | anyone | FR-5, adds description and the masked buyers |
| `GET /photos/{id}/image` | anyone | the image file, shown on every page |
| `GET /photos/{id}/download` | buyer, seller, admin | FR-8, FR-9, file as an attachment |
| `POST /checkout` `{photo_ids}` | signed in | FR-7, the transaction above, returns the order |
| `GET /orders/{code}` | its buyer | FR-8 |
| `GET /me/purchases` | signed in | FR-9 |
| `GET /me/photos`, `POST /me/photos` (multipart: file, title, category, description) | signed in | FR-10, FR-11, R-8 (JPG or PNG checked by the first bytes, 5 MB at most) |
| `GET /admin/photos`, `POST /admin/photos`, `PUT /admin/photos/{id}` | admin | FR-12 |
| `GET /admin/orders`, `GET /admin/users` | admin | FR-13, FR-14 |

Cart lives in the browser (`localStorage`, per signed-in email), so it survives a refresh (FR-6). The server checks everything again at checkout.

## Steps

### Group A: backend data (commit "Backend: ShareShot data model, sample photos and seed")
- [x] Step 1: `uv add python-multipart`. Add `backend/data/` uploads to the existing `.gitignore` entry (already ignored).
- [x] Step 2: download 8 photos from Wikimedia Commons (2 per category, public domain or CC BY / CC BY-SA, about 1280 px wide) into `backend/sample_images/`, with `backend/sample_images/CREDITS.md` (title, author, licence, source link). If the download fails, stop and ask the user. (Done: the first pick for "vô tri" was a painting, replaced by a photo of an alarm clock.) (Done: the first pick for "vô tri" was a painting, replaced by a photo of an alarm clock.)
- [x] Step 3: rewrite `backend/sample_data.json`: admin `admin@shareshot.vn`, sellers `minh@shareshot.vn` and `lan@shareshot.vn` (100 ShareCoin each), 8 photos with Vietnamese titles and descriptions, 4 per seller.
- [x] Step 4: rewrite `backend/app/config.py` (paths, categories, `SS_DB_PATH` and `SS_UPLOAD_DIR` env vars) and `backend/app/db.py` (the five tables, `init_db`, `reset_db` that also empties the upload folder). Update `backend/seed.py` and `backend/serve.py` (`SS_RESET_DB`). (Done. `rules.py` and a new `security.py` were written here too, because `db.py` needs the start balance and password hashing for the sample accounts. The API still uses the old tables until Group B, so the backend does not start between these two commits.) (Done. `rules.py` and a new `security.py` were written here too, because `db.py` needs the start balance and password hashing for the sample accounts. The API still uses the old tables until Group B, so the backend does not start between these two commits.)

### Group B: backend rules and API (commit "Backend: auth, store, checkout, seller and admin API with tests")
- [x] Step 5: rewrite `backend/app/rules.py`: `PHOTO_PRICE`, `START_BALANCE`, `check_checkout`, `mask_email`, `check_image(bytes)`.
- [x] Step 6: new `backend/app/auth.py` (hashing, tokens, `current_user`, `require_user`, `require_admin` dependencies).
- [x] Step 7: rewrite `backend/app/schemas.py`, `backend/app/services.py` and `backend/app/main.py` for the API above.
- [x] Step 8: rewrite `backend/tests/conftest.py`, `backend/tests/test_rules.py`, `backend/tests/test_api.py`: R-1 to R-8, search and filter, masked emails, 401 and 403, upload checks, seed counts. Run `uv run pytest`.

### Group C: frontend store and checkout (commit "Frontend: sign-in, store, photo page, cart and checkout")
- [x] Step 9: rewrite `frontend/src/types.ts`, `frontend/src/api.ts`; new `frontend/src/lib/cart.ts` (localStorage cart) and `frontend/src/lib/auth.tsx` (current user via TanStack Query); update `frontend/src/lib/validation.ts` and `frontend/src/lib/labels.ts`.
- [x] Step 10: rewrite `frontend/src/components/Header.tsx` (cart count, balance, email, links); replace `SessionBits.tsx` with `PhotoBits.tsx` (category badge, coin amount, photo card).
- [x] Step 11: pages `Home.tsx`, `PhotoPage.tsx`, `CartPage.tsx`, `CheckoutPage.tsx`, `OrderPage.tsx`, `LoginPage.tsx`, `RegisterPage.tsx`; routes in `App.tsx`. Remove `SessionPage.tsx` and `Confirmation.tsx`. `data-testid` on buttons, inputs and links. (Done. Sign-in and sign-up share one `AuthPage.tsx` instead of two files, and the cart and current-user code is in `lib/session.tsx`. The old admin pages fail the type check until Group D replaces them; Vite does not load them.)
- [x] Step 12: `frontend/vite.config.ts` proxy keeps `/api` only. Page title and description in `frontend/index.html`.

### Group D: seller area and admin (commit "Frontend: my photos, seller area and admin pages")
- [x] Step 13: `MyPhotosPage.tsx` ("Ảnh của tôi") and `MyShopPage.tsx` ("Gian hàng của tôi", upload form and sold photos with full buyer emails).
- [x] Step 14: `AdminPhotos.tsx`, `AdminPhotoForm.tsx`, `AdminOrders.tsx`, `AdminUsers.tsx`; remove `AdminSessions.tsx`, `AdminSessionForm.tsx`, `AdminRegistrations.tsx`. (Done. Admin pages live in `pages/admin/` with an `AdminLayout.tsx` for the tabs. The upload form is shared in `components/UploadForm.tsx`.)

### Group E: tests (commit "Test: Vitest and Playwright checkout test")
- [x] Step 15: `frontend/tests/validation.test.ts` and new `frontend/tests/cart.test.ts`.
- [x] Step 16: replace `e2e/register.spec.ts` with `e2e/checkout.spec.ts` (sign up, 100 ShareCoin, add two photos, check out, code `SS-…`, balance 98, "Ảnh của tôi" shows both, no console errors). `playwright.config.ts` uses its own database and upload folder.
- [x] Step 17: run `npm test` and `npm run typecheck -w frontend`; fix failures.

### Group F: docs (commit "Docs: ShareShot steering, submission and code summary")
- [x] Step 18: rewrite `.kiro/steering/product.md`, `tech.md`, `structure.md` for ShareShot. Rename `package.json` and `pyproject.toml` names and descriptions. Remove the unused `lucide-react` dependency.
- [x] Step 19: rewrite `SUBMISSION.md` (URL, sample accounts, extras, what isn't finished, setup).
- [x] Step 20: write `agentworks-docs/deliver/shareshot-app/code/code-summary.md` (files created and modified, where each FR and R lives).

### Group G: UI revision (added at the user's request after Implementation was presented)
- [x] Step 21: restyle with the high-end-visual-design skill inside docs/BRAND.md: floating island header, double-bezel photo cards, bento grid, button-in-button arrows, fluid easing, scroll reveal (`components/Reveal.tsx`), redesigned Home, photo page and sign-in. Checked with screenshots at 1440 px and no console errors. Also fixed `npm test` failing while the dev server runs (Vite 8 lock; `--bypass-lock` on the e2e web server).

- [x] Step 22: second UI revision after the user found step 21 ugly and pointed to istockphoto.com/vi: full-width header and footer, full-width photo hero with a large search bar and popular searches, category tiles with photos, gallery that keeps each photo's proportions (CSS columns) with details on hover. BRAND.md kept. Screenshots checked, no console errors, all tests pass.

### Group H: share and vote, English, leaderboard (requirements version 2)
- [x] Step 23: backend in English: messages in `rules.py`, `schemas.py`, `services.py`, `auth.py`; categories Objects, Nature, Office, Food in `config.py`; English titles and descriptions in `sample_data.json`; `seed.py` message.
- [x] Step 24: leaderboard: `rules.rank_photos` and `rules.rank_creators` (pure, R-9), `services.leaderboard`, `GET /api/leaderboard`, and the photo's rank in `GET /api/photos/{id}`. Update pytest for the English messages and add leaderboard tests.
- [x] Step 25: frontend in English with vote wording: labels, validation, header (Explore, Leaderboard, My shots, My votes, Admin, Basket), all pages, `index.html` (`lang="en"`). (Done. Routes also moved to English slugs: `/photo/:id`, `/basket`, `/vote`, `/votes/:code`, `/sign-in`, `/sign-up`, `/my-shots`, `/my-votes`, `/leaderboard`, `/admin/votes`, `/admin/accounts`. Steps 25 and 26 share one commit because the home page uses the leaderboard API.)
- [x] Step 26: `LeaderboardPage.tsx` (top photos with medals, top creators) and the "Top voted" block on Home; hero copy that says share and vote.
- [x] Step 27: Vitest and the Playwright test in English; the e2e also checks the leaderboard after voting. Run `npm test` and the type check. (Done: type check clean; Vitest 10, pytest 34, Playwright 1 passed.)
- [ ] Step 28: steering, `SUBMISSION.md` and the code summary in English for version 2.

## Out of scope

Everything under "Không làm" in requirements.md, and the extras unless time is left.
