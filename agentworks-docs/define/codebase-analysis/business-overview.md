# Business Overview

This describes the code at commit `d49d4bc` (2026-12-05 11:19 +07:00). The user plans to change the project's topic. Requirements Analysis decides which parts carry over.

## Business Context Diagram

```mermaid
flowchart LR
    Attendee["Attendee"]
    Organizer["Organizer"]
    Site["Site: schedule, session page, confirmation"]
    Admin["Admin: sessions, registrations"]
    Store["SQLite file: backend/data/party.db"]
    Sample["backend/sample_data.json"]

    Attendee -->|"browse, search, register"| Site
    Organizer -->|"add and edit sessions, read registrations"| Admin
    Site -->|"JSON API"| Store
    Admin -->|"JSON API"| Store
    Sample -->|"first run and npm run seed"| Store
```

Text alternative: attendees use the site to browse the schedule, search it and register. The organizer uses the admin pages to add and edit sessions and to read the registrations. Both go through the backend's JSON API to one SQLite file. `backend/sample_data.json` fills that file on first run and on `npm run seed`.

## Business Description

- **Business Description**: Registration site for the AWS re:Invent 2026 Watch & Build Party HCMC, floor 26, Bitexco Financial Tower, on 05/12/2026. Attendees see the sessions of the day and the seats left, register, and get a registration code. The organizer adds and edits sessions and sees who registered. It runs on one computer, with Vietnamese labels.
- **Business Transactions**:
  1. **Browse the schedule**: sessions in time order with time, room, host, track and seats left. Search by title ignoring case, filter by track. A full session shows "Hết chỗ".
  2. **View a session**: title, description, time, room, host, track, capacity, seats left and the registration form.
  3. **Register**: name, phone and email are required. The phone must be 10 digits starting with 0 and the email must look like `name@domain.com`, checked in the browser and on the server. The server refuses a full session and a phone already registered for that session, then saves the registration as Registered with a code such as `WB-000001`.
  4. **See the confirmation**: the code, the session and its time.
  5. **Manage sessions** (admin): a table with time, room, track, capacity and seats taken. Add a session or edit one. Capacity can't go below the seats taken.
  6. **Review registrations** (admin): newest first, with code, attendee, session and status.
  7. **Reset the data**: `npm run seed` reloads the 6 sample sessions and deletes every registration. A new database loads the sample sessions by itself.
- **Business Dictionary**:
  - **Session** (phiên): one slot on the schedule, with title, track, start and end time (`HH:MM`, all on 05/12/2026), room, host, capacity and description.
  - **Track** (nhóm): Keynote, Workshop, Build or Networking.
  - **Capacity** (sức chứa): the number of seats in a session.
  - **Seats taken** (đã đăng ký): registrations of the session whose status is Registered or Checked in.
  - **Seats left** (chỗ còn lại): capacity minus seats taken, never below 0.
  - **Registration** (đăng ký): one attendee holding one seat in one session.
  - **Registration code** (mã đăng ký): `WB-` followed by the registration's row number in 6 digits.
  - **Status**: Registered (Đã đăng ký), Checked in (Đã check-in), Cancelled (Đã hủy). The code only ever sets Registered.
  - **Duplicate**: a second registration with the same phone for the same session while the first isn't Cancelled.

## Component Level Business Descriptions

### backend
- **Purpose**: Holds the data and the rules, and serves the JSON API.
- **Responsibilities**: check input, work out seats left, refuse full sessions and duplicates, issue registration codes, store everything in SQLite, load the sample data.

### frontend
- **Purpose**: The site for attendees and the admin pages for the organizer, in Vietnamese.
- **Responsibilities**: show the schedule and the session details, run the forms with browser-side checks, show the server's errors, refresh seats left after every change.

### Tests (backend/tests, frontend/tests, e2e)
- **Purpose**: Show that the rules and the registration path work.
- **Responsibilities**: pytest covers capacity, duplicates, capacity edits, search and filter. Vitest covers the form checks and the seats label. Playwright registers for the workshop in Chrome and checks that the browser console has no errors.
