---
inclusion: always
---

# Structure

```
package.json          root npm scripts: dev, seed, test; frontend/ is a workspace
pyproject.toml        Python project for backend/, managed by uv
uv.lock
backend/
  app/                FastAPI app: main.py, db.py, schemas, routes, rules (capacity, duplicates)
  sample_data.json    the 6 sample sessions
  seed.py             loads sample_data.json into a fresh database
  tests/              pytest
frontend/
  src/
    pages/            Home, SessionPage, Confirmation, AdminSessions, AdminRegistrations
    components/       shared UI: header, track badge, seats left, time range
    api.ts            calls to the backend's JSON API
  tests/              Vitest
e2e/                  Playwright test for registering
docs/                 the original challenge brief, stack and brand (read only)
seed/                 the original shop sample data (read only, not used)
SUBMISSION.md         written at the end
```

- Keep files short and named for what they do.
- Don't edit `docs/` or `seed/`.
