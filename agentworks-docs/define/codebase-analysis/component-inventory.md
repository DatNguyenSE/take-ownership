# Component Inventory

## Application Packages
- `backend` - FastAPI JSON API, rules, SQLite data, seed and serve entry points (uv project in `pyproject.toml`)
- `frontend` - React site and admin pages (npm workspace)

## Infrastructure Packages
- none

## Shared Packages
- none. The track list, statuses and validation rules are written twice, in `backend/app` and in `frontend/src`.

## Test Packages
- `backend/tests` - Unit and API (pytest) - 13 tests: rules, capacity, duplicates, capacity edits, search and filter, empty fields, adding a session
- `frontend/tests` - Unit (Vitest) - 5 tests: form schemas and the seats label
- `e2e` - End to end (Playwright Test, Chrome) - 1 test: registering

## Other folders (not code)
- `docs/` - the original challenge brief, stack and brand. Read only.
- `seed/` - the Take Ownership shop's sample products and photos. Read only, not used by the current code.
- `assets/` - the README cover image.
- `.kiro/` - steering files and the AgentWorks rules.
- `agentworks-docs/` - AgentWorks artifacts.

## Total Count
- **Total Packages**: 5
- **Application**: 2
- **Infrastructure**: 0
- **Shared**: 0
- **Test**: 3
