# Code Summary: shareshot-app

Generated from `agentworks-docs/deliver/plans/shareshot-app-implementation-plan.md`, steps 1 to 20, in six commits (a306a42, 3f2311a, fa54765, 6921024, 5d5e544, and the docs commit).

## Backend

Modified:
- `backend/app/config.py` - paths, categories, `SS_DB_PATH`, `SS_UPLOAD_DIR`, cookie name
- `backend/app/db.py` - tables `users`, `tokens`, `photos`, `orders`, `order_lines` (unique buyer and photo), sample loading, reset that empties the upload folder
- `backend/app/rules.py` - R-1 to R-4 and R-8: `START_BALANCE`, `PHOTO_PRICE`, `check_checkout`, `mask_email`, `check_image`
- `backend/app/schemas.py` - `Credentials`, `CheckoutRequest`, `PhotoUpdate`
- `backend/app/services.py` - accounts, photos, uploads, checkout transaction (R-5, R-6), seller area, admin queries
- `backend/app/main.py` - routes and error handlers (401, 403, 404, 409, 422)
- `backend/sample_data.json`, `backend/seed.py`, `backend/serve.py` (`SS_RESET_DB`)
- `backend/tests/conftest.py`, `backend/tests/test_rules.py`, `backend/tests/test_api.py` - 31 tests

Created:
- `backend/app/security.py` - password hashing and tokens (standard library)
- `backend/app/auth.py` - `current_user`, `require_user`, `require_admin`
- `backend/sample_images/` - 8 photos and `CREDITS.md`

## Frontend

Modified: `src/App.tsx`, `src/main.tsx`, `src/api.ts`, `src/types.ts`, `src/lib/validation.ts`, `src/lib/labels.ts`, `src/components/Header.tsx`, `src/pages/Home.tsx`, `index.html`, `vite.config.ts` (no `/images` proxy), `package.json` (no `lucide-react`), `tests/validation.test.ts`.

Created: `src/lib/cart.ts`, `src/lib/session.tsx`, `src/components/PhotoBits.tsx`, `src/components/UploadForm.tsx`, `src/pages/PhotoPage.tsx`, `CartPage.tsx`, `CheckoutPage.tsx`, `OrderPage.tsx`, `AuthPage.tsx`, `MyPhotosPage.tsx`, `MyShopPage.tsx`, `src/pages/admin/AdminLayout.tsx`, `AdminPhotos.tsx`, `AdminPhotoForm.tsx`, `AdminOrders.tsx`, `AdminUsers.tsx`, `tests/cart.test.ts`.

Removed: `SessionPage.tsx`, `Confirmation.tsx`, `SessionBits.tsx`, `AdminSessions.tsx`, `AdminSessionForm.tsx`, `AdminRegistrations.tsx`.

## Tests and config

- `e2e/checkout.spec.ts` replaces `e2e/register.spec.ts`
- `playwright.config.ts` - own database and upload folder
- Root `package.json` and `pyproject.toml` renamed to ShareShot; `uv.lock` and `package-lock.json` updated

## Where each requirement lives

| Requirement | Backend | Frontend |
|---|---|---|
| FR-1, FR-2, FR-3 | `services.register`, `login`, `logout`, `me`; `auth.py` | `AuthPage.tsx`, `Header.tsx`, `lib/session.tsx` |
| FR-4, FR-5 | `services.list_photos`, `get_photo` | `Home.tsx`, `PhotoPage.tsx`, `PhotoBits.tsx` |
| FR-6, FR-7, FR-8 | `services.checkout`, `get_order` | `lib/cart.ts`, `CartPage.tsx`, `CheckoutPage.tsx`, `OrderPage.tsx` |
| FR-9 | `services.my_purchases`, `download_path` | `MyPhotosPage.tsx` |
| FR-10, FR-11 | `services.create_photo`, `my_photos` | `MyShopPage.tsx`, `UploadForm.tsx` |
| FR-12, FR-13, FR-14 | `services.admin_photos`, `update_photo`, `admin_orders`, `admin_users` | `pages/admin/*` |
| R-1 to R-8 | `rules.py`, `services.checkout`, `db.order_lines` unique constraint | `lib/validation.ts` repeats the form and upload checks |

## Version 2: share and vote, English, leaderboard (Group H, steps 23 to 28)

Commits 50b7c17 (backend), b576f14 (frontend), 1a559e2 (tests) and the docs commit.

- Backend: all messages and categories in English; English sample titles and descriptions; `rules.rank_photos` and `rules.rank_creators` (R-9); `services.leaderboard`; `GET /api/leaderboard`; the photo page returns its `rank`. pytest: 34 tests, including leaderboard order and hidden photos.
- Frontend: English interface with vote wording (vote basket, cast votes, My shots, My votes); English route slugs; new `pages/LeaderboardPage.tsx` (podium, ranked photos, top creators); home page hero, how-it-works steps and "Top voted" block; `RankBadge` in `PhotoBits.tsx`; vote counts on gallery tiles.
- Tests: Vitest 10 tests; Playwright votes for two photos and checks the leaderboard order.
- The leaderboard was checked with screenshots on a throwaway database (port 8020), with no console errors.

## Deviations from the plan

- `rules.py` and `security.py` were written in Group A, because `db.py` needs them for the sample accounts.
- Sign-in and sign-up share `AuthPage.tsx` instead of `LoginPage.tsx` and `RegisterPage.tsx`.
- Between the Group A and Group B commits the backend did not start, and from Group C until Group E the type check failed, first on the old admin pages, then on the old Vitest file. The Group E commit and later pass every test and the type check.
