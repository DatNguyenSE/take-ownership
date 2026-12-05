---
inclusion: always
---

# Product

The organizers opened the topic at the start of the session: we build our own app. Every other rule of the challenge stays: Kiro with AgentWorks, the stack and the four commands, the tests, the commits, `SUBMISSION.md`. Ignore the Take Ownership shop in `docs/requirements.md` and the files in `seed/`, and don't edit or delete them.

## What we build

**Watch & Build Party HCMC**, the registration site for the AWS re:Invent 2026 Watch & Build Party, floor 26, Bitexco Financial Tower, on 05/12/2026. It runs on one computer and has two parts:

- the **site**, where attendees browse the sessions of the day, see the seats left, register and get a registration code;
- the **admin** area, where the organizer manages sessions and sees who registered.

Interface labels are in Vietnamese.

### Site

- **Home**: the sessions of the day in time order. Each shows title, time (`09:55–11:25`), room, host, track badge, and seats left as a number (a bar alone isn't enough). Search by title, ignoring upper and lower case. Filter by track. A full session shows "Hết chỗ".
- **Session page**: title, description, time, room, host, track, capacity, seats left, and the registration form.
- **Register**: name, phone number and email are all required. An empty field shows an error and nothing is saved. Afterwards a confirmation page shows the registration code (like `WB-000001`), the session and its time.

### Admin

- **Sessions**: a table of sessions with time, room, track, capacity and seats taken. Add and edit sessions.
- **Registrations**: a table of registrations, newest first, with code, attendee, session and status.

### Two kinds of record

- **Session**: title, track (Keynote, Workshop, Build, Networking), start time and end time (`HH:MM`, all on 05/12/2026), room, host, capacity, description.
- **Registration**: code, attendee name, phone, email, session, status (Registered, Checked in, Cancelled), created date. A new registration starts as Registered.

### Rules

- **Capacity**: seats left = capacity minus the registrations that aren't cancelled. A full session takes no more registrations. One registration takes one seat.
- **No duplicates**: the same phone number can't register twice for the same session (cancelled registrations don't count).
- **Capacity edits**: the organizer can't set a capacity below the seats already taken.

### Sample data

On first run the site has these 6 sessions and no registrations. Keep them in `backend/sample_data.json`.

| Time | Title | Track | Room | Host | Capacity |
|---|---|---|---|---|---|
| 09:00–09:45 | Đón khách và check-in | Networking | Sảnh tầng 26 | Ban tổ chức | 120 |
| 09:45–09:55 | Công bố đề Build Time | Keynote | Phòng chính | Ban tổ chức | 100 |
| 09:55–11:25 | Build Time: 90 phút với Kiro | Build | Phòng chính | Ban giám khảo | 60 |
| 11:25–11:40 | Lucky Spin | Networking | Phòng chính | Ban tổ chức | 100 |
| 11:40–12:00 | Công bố kết quả và trao giải | Keynote | Phòng chính | Ban giám khảo | 100 |
| 13:30–15:00 | Workshop: AgentWorks từ yêu cầu đến code | Workshop | Phòng B | AWS Study Group | 3 |

Write a one or two sentence Vietnamese description for each. The workshop has 3 seats so a full session is easy to try.

### Extras, if there's time

- Sort sessions by time or by seats left.
- Phone (exactly 10 digits starting with `0`) and email (`name@domain.com`) format checks, in the browser and on the server.
- Cancel a registration in admin, asking for confirmation first. The seat comes back.
- Check in a registration in admin.
- Lookup: an attendee enters a phone number and sees their registrations and their status.
- Admin overview: number of registrations, check-in rate, sessions nearly full (3 seats left or fewer, full ones included).

## Success criteria

1. `npm install` then `npm run dev` starts the app, and the home page shows the 6 sample sessions with the right time, room, track and seats left.
2. Search by title and filter by track give the right results.
3. An attendee registers end to end and sees the code. Seats left goes down and the registration shows in admin.
4. A full session can't take a registration, and the same phone can't register twice for the same session.
5. The organizer can add and edit sessions, including capacity, and the site shows the change at once.
6. Every change survives a restart. `npm run seed` brings back the sample data.
7. `npm test` passes, with tests for capacity and for duplicate registrations. The app causes no errors in the browser console.
8. The interface follows the visual rules below (colors, fonts, surfaces, tone), with the name Watch & Build Party HCMC instead of Take Ownership.

## Look and tone

Use the colors, fonts, surfaces and tone of this brand file. Only the name changes.

#[[file:docs/BRAND.md]]

## Priorities

1. Success criteria 1, 3, 4 and 5 first.
2. Then the rest of the required part, then the extras.
3. Simple and working beats complete and broken. The build ends at 11:25.
