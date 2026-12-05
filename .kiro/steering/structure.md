
# Structure

```
package.json          root npm scripts: dev, seed, test; frontend/ is a workspace
pyproject.toml        Python project for backend/, managed by uv
uv.lock
playwright.config.ts  e2e settings, own database and upload folder
backend/
  app/                FastAPI app: main.py, db.py, auth.py, security.py, schemas.py, services.py, rules.py, config.py
  sample_data.json    3 sample accounts and 8 sample photos
  sample_images/      the 8 photo files and CREDITS.md
  seed.py             resets to the sample data
  serve.py            starts the API for npm run dev and the e2e test
  data/               database and uploads (gitignored)
  tests/              pytest
frontend/
  src/
    pages/            Home, PhotoPage, LeaderboardPage, CartPage (vote basket), CheckoutPage (cast votes), OrderPage, AuthPage, MyPhotosPage (My votes), MyShopPage (My shots)
    pages/admin/      AdminLayout, AdminPhotos, AdminPhotoForm, AdminOrders, AdminUsers
    components/       Header, PhotoBits (badge, coins, rank, photo tile), UploadForm, Reveal
    lib/              cart, session (current user, cart, RequireUser), validation, labels
    api.ts            calls to the backend's JSON API
  tests/              Vitest
e2e/                  Playwright test for voting
docs/                 the original challenge brief, stack and brand (read only)
seed/                 the original shop sample data (read only, not used)
SUBMISSION.md
```

- Keep files short and named for what they do.
- Don't edit `docs/` or `seed/`.
