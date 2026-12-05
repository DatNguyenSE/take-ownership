# Code Quality Assessment

## Test Coverage
- **Overall**: Fair. No coverage tool is set up, so this is a judgment from the tests that exist. The last full run was `npm test` at 2026-12-05 11:17 +07:00: Vitest 5 passed, pytest 13 passed, Playwright 1 passed. `tsc --noEmit` also passed. The code hasn't changed since.
- **Unit Tests**: Good for `rules.py` (5 tests). The frontend has 5 tests on the form schemas and the seats label, and none on components.
- **Integration Tests**: 8 API tests through TestClient on a temporary database, covering sample data, search and filter, registering, empty fields, a full session, a duplicate phone, capacity edits and adding a session. One Playwright test covers registering in the browser.

## Code Quality Indicators
- **Linting**: Not configured. There is no ESLint, Prettier or Ruff. TypeScript runs in strict mode with `noUnusedLocals` and `noUnusedParameters`.
- **Code Style**: Consistent. Files are short and named for what they do.
- **Documentation**: Fair. Backend modules have docstrings. `SUBMISSION.md` explains how to run the app.

## Technical Debt
- Names left from the shop scaffold: `package.json` (`take-ownership`, "Take Ownership web shop"), `pyproject.toml` (`take-ownership-backend`), the environment variables `TO_DB_PATH` and `TO_RESET_DB`, and the CSS font alias `TO Serif VN`.
- `frontend/vite.config.ts` proxies `/images`, which the backend no longer serves.
- `lucide-react` is a dependency, but no file imports it.
- `frontend/src/index.css` keeps shop classes that nothing uses, such as `.money`, `.icon-btn` and `.btn-danger`.
- The statuses Checked in and Cancelled exist, but no endpoint or page changes a status.
- A server error for the whole body (key `form`, end time before start time) isn't shown on the admin form. The browser check catches that case first.
- The track list, statuses and validation messages are written twice, in the backend and in the frontend.
- `SUBMISSION.md` still has placeholder team names.
- `agentworks-docs/define/requirements/requirements.md` and `define/plans/execution-plan.md` were written after the code in the earlier run.

## Security Notes
- `/api/admin/*` and the admin pages have no login. Anyone who can reach the ports can edit sessions and read every registration.
- `GET /api/registrations/{code}` is public and returns the attendee's phone and email. Codes are sequential (`WB-000001`, `WB-000002` and so on), so anyone can read every attendee's contact details by counting up.

## Patterns and Anti-patterns
- **Good Patterns**: the rules live in one module with their own tests; registering is one `BEGIN IMMEDIATE` transaction; tests run on their own database; server field errors land under the matching form field; all labels are in Vietnamese; Instrument Serif has a fallback for Vietnamese tone marks.
- **Anti-patterns**: dead config left from the scaffold (`/images` proxy, unused dependency, unused CSS classes) in `frontend/`; constants duplicated across `backend/app/config.py` and `frontend/src/types.ts`.
