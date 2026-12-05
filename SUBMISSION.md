# Submission: Watch & Build Party HCMC

## Team

- <Họ tên thành viên 1>
- <Họ tên thành viên 2>

## Open the app

```
npm install
npm run dev
```

Then open http://localhost:5173. The API runs on http://127.0.0.1:8000.

- Site: `/` (sessions), `/phien/:id` (session and registration form), `/dang-ky/:code` (confirmation)
- Admin: `/admin` (sessions, add and edit), `/admin/dang-ky` (registrations)

`npm run seed` resets to the 6 sample sessions and deletes every registration. `npm test` runs Vitest, pytest and the Playwright test on their own database.

## Extras built

- Phone (10 digits starting with 0) and email format checks, in the browser and on the server.

## Not finished

- Sorting sessions by time or seats left (the list is always in time order).
- Cancel and check-in in admin.
- Lookup by phone number.
- Admin overview.

## Extra setup

None beyond `docs/TECH_STACK.md`: Node.js 22.12 or later, uv, and Google Chrome for the Playwright test.
