# Technology Stack

Versions are the ones installed on 2026-12-05.

## Programming Languages
- Python - 3.12.13 - backend and its tests
- TypeScript - 7.0.2 - frontend, Vitest tests, Playwright test and config
- HTML and CSS - with Tailwind CSS 4.3.5 - page shell and styling

## Frameworks
- FastAPI - 0.165.1 (on Starlette 1.10.0) - JSON API
- Pydantic - 2.14.4 - request and response models, validation
- SQLAlchemy - 2.1.9 - SQLite access through Core
- React - 19.3.1 - UI
- react-router - 7.18.7 - routing
- TanStack Query - 5.108.4 - server state
- react-hook-form - 7.92.0, with zod 4.6.7 and @hookform/resolvers 5.9.2 - forms and checks
- Tailwind CSS - 4.3.5 - styling with the brand tokens

## Infrastructure
- SQLite (through Python's `sqlite3`) - one database file on the local disk
- uvicorn 0.55.0 - runs the API on 127.0.0.1
- Google Fonts - Instrument Sans, Instrument Serif, JetBrains Mono

## Build Tools
- Node.js - 22.20.0 - runs npm, Vite and the tests
- npm workspaces - root and `frontend/`
- uv - 0.12.1 - Python version, virtual environment and packages (`uv sync`, `uv run`)
- Vite - 8.4.1 - dev server with the `/api` proxy
- concurrently - 10.1.0 - starts the API and the web together for `npm run dev`
- tsc - 7.0.2 - type check (`npm run typecheck -w frontend`)

## Testing Tools
- pytest - 9.2.0, with httpx 0.29.0 for FastAPI's TestClient - backend tests
- Vitest - 5.1.2 - frontend unit tests
- Playwright Test - 1.65.2 - end-to-end test in the installed Google Chrome (`channel: 'chrome'`)
