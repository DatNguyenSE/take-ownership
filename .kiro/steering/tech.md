---
inclusion: always
---

# Tech

The stack, the four commands and the test layers are fixed by `docs/TECH_STACK.md`. Only the topic changed: the sample data is `backend/sample_data.json` instead of `seed/seed-products.json`, there are no photos to serve, and the rule tests are for capacity and duplicate registrations instead of shipping and stock.

## Stack

1. **Frontend:** Node.js 22.12 or later, TypeScript, React and Vite, in `frontend/`.
2. **Backend:** Python 3.12 with uv, FastAPI, in `backend/`. `pyproject.toml` and `uv.lock` at the repo root.
3. **Data:** one SQLite file, accessed through SQLAlchemy Core with no raw SQL. A new database loads `backend/sample_data.json` by itself.

The frontend gets its data from the backend's JSON API. Prefer popular libraries to custom code, for example for routing, forms and API calls.

## Commands

npm scripts in a `package.json` at the repo root, with `frontend/` as an npm workspace, so they work the same on Mac, Linux and Windows. Always keep these four working:

| Command | What it does |
|---|---|
| `npm install` | Installs both sides (a `postinstall` script runs `uv sync`) |
| `npm run dev` | Starts the backend and the frontend together |
| `npm run seed` | Resets the database to the sample data and deletes every registration |
| `npm test` | Runs Vitest, pytest and the Playwright test, and fails if any test fails |

## Tests

1. Frontend unit tests with Vitest.
2. Backend unit tests with pytest, including tests for capacity and for duplicate registrations.
3. One end-to-end test of registering for a session, in `e2e/`, with Playwright Test (`@playwright/test`). It starts the app itself, so `npm test` needs nothing else running. It runs in the installed Google Chrome (`channel: 'chrome'` in the Playwright config), so no `npx playwright install` is needed.

The tests use a database of their own, so running them never changes your data.

## Conventions

- Capacity and duplicate rules live in one place in the backend, with pytest tests next to them.
- The backend is the source of truth for seats left. The frontend never decides on its own that a seat is free.
- Registering checks the seat and the duplicate, and saves the registration, in one transaction.
- Use Python through `uv run`, never a bare `python`. Add packages with `uv add`, not `pip install`.
- No raw SQL: use SQLAlchemy Core (`select`, `insert`, `update`).

## Known pitfalls

- FastAPI 0.165 with `opentelemetry-api` 1.46 fails every request with a `get_logger()` TypeError. Pin `opentelemetry-api>=1.44,<1.46` in `pyproject.toml`.
- In React effects use a block body, `useEffect(() => { window.scrollTo(0, 0); }, [pathname])`. An arrow that returns the call logs a console error in Chrome.
- Instrument Serif has no Vietnamese tone marks. Use it only for short accents, or give it a fallback serif for Vietnamese characters.
