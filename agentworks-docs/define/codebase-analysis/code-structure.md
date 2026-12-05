# Code Structure

## Build System
- **Type**: npm workspaces for JavaScript, uv for Python
- **Configuration**:
  - `package.json` (root): workspace `frontend`. Scripts: `postinstall` runs `uv sync`; `dev` runs `dev:api` (`uv run python -m backend.serve 8000 --reload`) and `dev:web` (`npm run dev -w frontend`) through `concurrently`; `seed` runs `uv run python -m backend.seed`; `test` runs `npm run test -w frontend && uv run pytest && playwright test`.
  - `frontend/package.json`: `dev` (vite), `build` (`tsc --noEmit && vite build`), `typecheck`, `test` (`vitest run`).
  - `pyproject.toml`: Python `>=3.12,<3.13`, `package = false`, pytest settings (`testpaths = backend/tests`, `pythonpath = .`).
  - `playwright.config.ts`: `testDir ./e2e`, one worker, Chrome channel, two web servers with their own database.
  - `frontend/vite.config.ts`: React and Tailwind plugins, proxy for `/api` (and `/images`), Vitest settings.

## Key Classes/Modules

Backend modules (arrow = imports or starts):

```mermaid
flowchart LR
    serve_py["backend/serve.py"] --> main_py["backend/app/main.py"]
    serve_py --> db_py["backend/app/db.py"]
    seed_py["backend/seed.py"] --> db_py
    seed_py --> config_py["backend/app/config.py"]
    main_py --> services_py["backend/app/services.py"]
    main_py --> schemas_py["backend/app/schemas.py"]
    main_py --> config_py
    main_py --> db_py
    services_py --> rules_py["backend/app/rules.py"]
    services_py --> db_py
    services_py --> schemas_py
    schemas_py --> config_py
    db_py --> config_py
```

Text alternative: `serve.py` starts `main.py` and can reset the database through `db.py`. `seed.py` uses `db.py` and `config.py`. `main.py` uses `services.py`, `schemas.py`, `config.py` and `db.py`. `services.py` uses `rules.py`, `db.py` and `schemas.py`. `schemas.py` and `db.py` read `config.py`.

Frontend modules:

```mermaid
flowchart LR
    main_tsx["src/main.tsx"] --> App_tsx["src/App.tsx"]
    App_tsx --> Header_tsx["components/Header.tsx"]
    App_tsx --> pages["pages: 6 files"]
    pages --> api_ts["src/api.ts"]
    pages --> validation_ts["lib/validation.ts"]
    pages --> labels_ts["lib/labels.ts"]
    pages --> SessionBits_tsx["components/SessionBits.tsx"]
    SessionBits_tsx --> labels_ts
    api_ts --> types_ts["src/types.ts"]
```

Text alternative: `main.tsx` renders `App.tsx`, which holds the header and the routes to the 6 pages. Pages use `api.ts` (typed by `types.ts`), `lib/validation.ts`, `lib/labels.ts` and `components/SessionBits.tsx`.

### Existing Files Inventory

Root and config:
- `package.json` - root scripts and workspace. Its name and description still say Take Ownership.
- `pyproject.toml` - backend Python project and pytest settings. Its name and description still say Take Ownership.
- `uv.lock`, `package-lock.json` - lock files.
- `.python-version` - `3.12`.
- `.gitignore` - ignores dependencies, databases, test output, `backend/data/` and `e2e/.tmp/`.
- `playwright.config.ts` - e2e settings and the two servers it starts.

Backend:
- `backend/__init__.py`, `backend/app/__init__.py` - package markers.
- `backend/app/config.py` - paths, event date, tracks, statuses, database path from `TO_DB_PATH`, cached sample data.
- `backend/app/db.py` - SQLAlchemy Core tables `sessions` and `registrations`, engine with `BEGIN IMMEDIATE`, `init_db`, `reset_db`.
- `backend/app/rules.py` - capacity and duplicate rules as pure functions.
- `backend/app/schemas.py` - Pydantic request and response models, Vietnamese validation messages.
- `backend/app/services.py` - queries and writes, registering in one transaction, code generation.
- `backend/app/main.py` - FastAPI app, routes, error handlers.
- `backend/sample_data.json` - the 6 sample sessions.
- `backend/seed.py` - `npm run seed`.
- `backend/serve.py` - starts uvicorn; resets the database first when `TO_RESET_DB=1`.
- `backend/tests/conftest.py` - `client` fixture on a temporary database, `attendee()` helper.
- `backend/tests/test_rules.py` - 5 unit tests of `rules.py`.
- `backend/tests/test_api.py` - 8 API tests.

Frontend:
- `frontend/package.json`, `frontend/tsconfig.json`, `frontend/vite.config.ts` - frontend config (strict TypeScript).
- `frontend/index.html` - HTML shell, Google Fonts, page title.
- `frontend/public/favicon.svg` - icon in Midnight, Sea Green and Marigold.
- `frontend/src/main.tsx` - React root, TanStack Query client, router.
- `frontend/src/App.tsx` - layout, routes, scroll to top on navigation.
- `frontend/src/api.ts` - fetch wrapper, `ApiError` with field errors, one function per endpoint.
- `frontend/src/types.ts` - types for sessions and registrations, the track list.
- `frontend/src/index.css` - Tailwind v4 theme tokens from `docs/BRAND.md` and shared classes.
- `frontend/src/lib/validation.ts` - zod schemas for the registration and session forms.
- `frontend/src/lib/labels.ts` - track badge colors, status labels, seats label.
- `frontend/src/components/Header.tsx` - header with navigation, footer.
- `frontend/src/components/SessionBits.tsx` - `TrackBadge`, `TimeRange`, `SeatsLeft`.
- `frontend/src/pages/Home.tsx` - schedule with search and track filter.
- `frontend/src/pages/SessionPage.tsx` - session details and the registration form.
- `frontend/src/pages/Confirmation.tsx` - registration code page.
- `frontend/src/pages/AdminSessions.tsx` - sessions table.
- `frontend/src/pages/AdminSessionForm.tsx` - add and edit form.
- `frontend/src/pages/AdminRegistrations.tsx` - registrations table.
- `frontend/tests/validation.test.ts` - 5 Vitest tests.

End to end:
- `e2e/register.spec.ts` - registers for the workshop, checks the code, seats left, the admin table and the console.

## Design Patterns

### Layered backend
- **Location**: `backend/app/`
- **Purpose**: keep HTTP, data access and rules apart.
- **Implementation**: `main.py` (routes) calls `services.py`, which calls `rules.py` (pure functions) and the tables in `db.py`.

### One write transaction per registration
- **Location**: `db.py` (`begin` event), `services.register`
- **Purpose**: two people can't take the last seat at the same time.
- **Implementation**: the engine turns off the driver's own transactions and issues `BEGIN IMMEDIATE`, so SQLite takes the write lock before the seat and duplicate checks.

### Test database isolation
- **Location**: `config.db_path`, `db.dispose_engine`, `backend/tests/conftest.py`, `playwright.config.ts`
- **Purpose**: tests never touch the real data.
- **Implementation**: `TO_DB_PATH` points to a temporary file; the engine is dropped between tests.

### Validation on both sides
- **Location**: `frontend/src/lib/validation.ts`, `backend/app/schemas.py`, `main.py` (422 handler)
- **Purpose**: fast feedback in the browser, and the server stays the source of truth.
- **Implementation**: zod and Pydantic check the same rules with the same messages. The server returns field errors, which the forms put under the matching field.

### Server state with refresh after writes
- **Location**: `frontend/src/main.tsx`, pages
- **Purpose**: seats left always come from the backend.
- **Implementation**: TanStack Query with `staleTime: 0`; every write calls `invalidateQueries()`.

## Critical Dependencies

### FastAPI
- **Version**: 0.165.1
- **Usage**: `backend/app/main.py`
- **Purpose**: HTTP routes, validation through Pydantic.

### opentelemetry-api
- **Version**: 1.45.3 (pinned `>=1.44,<1.46`)
- **Usage**: pulled in by FastAPI
- **Purpose**: the pin avoids the `get_logger()` TypeError with 1.46 noted in `.kiro/steering/tech.md`.

### SQLAlchemy
- **Version**: 2.1.9
- **Usage**: `backend/app/db.py`, `backend/app/services.py`
- **Purpose**: tables and queries through Core (`select`, `insert`, `update`), no raw SQL in queries.

### React, react-router, TanStack Query
- **Version**: 19.3.1, 7.18.7, 5.108.4
- **Usage**: all of `frontend/src`
- **Purpose**: UI, routing, server state.

### react-hook-form and zod
- **Version**: 7.92.0 and 4.6.7
- **Usage**: `SessionPage.tsx`, `AdminSessionForm.tsx`, `lib/validation.ts`
- **Purpose**: forms and their checks.

### Playwright Test
- **Version**: 1.65.2
- **Usage**: `e2e/`, `playwright.config.ts`
- **Purpose**: the end-to-end test in the installed Chrome.
