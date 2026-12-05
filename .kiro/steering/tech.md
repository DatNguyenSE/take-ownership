
# Tech

The stack, the four commands and the test layers are fixed by `docs/TECH_STACK.md`. Only the topic changed: the sample data is `backend/sample_data.json` and `backend/sample_images/` instead of `seed/`, and the rule tests are for ShareCoin balances, duplicate purchases and own photos instead of shipping and stock.

## Stack

1. **Frontend:** Node.js 22.12 or later, TypeScript, React and Vite, in `frontend/`.
2. **Backend:** Python 3.12 with uv, FastAPI, in `backend/`. `pyproject.toml` and `uv.lock` at the repo root. `python-multipart` for uploads.
3. **Data:** one SQLite file, accessed through SQLAlchemy Core with no raw SQL. A new database loads `backend/sample_data.json` by itself. Uploaded files go to `backend/data/uploads/` (gitignored).

The frontend gets its data from the backend's JSON API through the Vite proxy for `/api`. Sign-in uses an `HttpOnly` cookie `ss_token`. Prefer popular libraries to custom code.

## Commands

| Command | What it does |
|---|---|
| `npm install` | Installs both sides (a `postinstall` script runs `uv sync`) |
| `npm run dev` | Starts the backend and the frontend together |
| `npm run seed` | Resets the database to the sample data and deletes every order, new account and upload |
| `npm test` | Runs Vitest, pytest and the Playwright test, and fails if any test fails |

## Tests

1. Frontend unit tests with Vitest.
2. Backend unit tests with pytest, including balances, duplicate purchases, own photos, hidden photos and upload checks.
3. One end-to-end test of buying photos, in `e2e/`, with Playwright Test in the installed Google Chrome (`channel: 'chrome'`). It starts the app itself.

The tests use their own database and upload folder (`SS_DB_PATH`, `SS_UPLOAD_DIR`), so running them never changes your data.

## Conventions

- Purchase and upload rules live in `backend/app/rules.py`, with pytest tests next to them.
- The backend is the source of truth for balances, prices and purchases. The frontend never decides on its own that a purchase is allowed.
- Checkout checks the rules, moves the ShareCoin and saves the order in one `BEGIN IMMEDIATE` transaction.
- Passwords are hashed with `hashlib.pbkdf2_hmac`. Public pages only show masked emails.
- Use Python through `uv run`, never a bare `python`. Add packages with `uv add`, not `pip install`.
- No raw SQL: use SQLAlchemy Core (`select`, `insert`, `update`, `delete`).
- `data-testid` on interactive elements, named `{component}-{element-role}`.

## Known pitfalls

- FastAPI 0.165 with `opentelemetry-api` 1.46 fails every request with a `get_logger()` TypeError. Keep `opentelemetry-api>=1.44,<1.46` in `pyproject.toml`.
- In React effects use a block body, `useEffect(() => { window.scrollTo(0, 0); }, [pathname])`.
- Instrument Serif has no Vietnamese tone marks. Use it only for short accents; `index.css` gives it a fallback serif for Vietnamese characters.
