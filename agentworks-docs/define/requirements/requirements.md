# Requirements (Lean)

Source: `.kiro/steering/product.md`, `.kiro/steering/tech.md`, `.kiro/steering/structure.md`.

## Intent

Watch & Build Party HCMC: a registration site for the AWS re:Invent 2026 Watch & Build Party, floor 26, Bitexco Financial Tower, on 05/12/2026. Interface labels in Vietnamese.

## Functional requirements

| ID | Requirement |
|---|---|
| FR-1 | Home lists the sessions of the day in time order with title, time (`HH:MM–HH:MM`), room, host, track badge and seats left as a number. A full session shows "Hết chỗ". |
| FR-2 | Search by title, ignoring upper and lower case. Filter by track (Keynote, Workshop, Build, Networking). |
| FR-3 | Session page shows title, description, time, room, host, track, capacity, seats left and the registration form. |
| FR-4 | Registration needs name, phone and email. An empty field shows an error and nothing is saved. |
| FR-5 | After registering, a confirmation page shows the code (`WB-000001`), the session and its time. |
| FR-6 | Admin sessions table: time, room, track, capacity, seats taken. Add and edit sessions. |
| FR-7 | Admin registrations table, newest first: code, attendee, session, status. |

## Rules

| ID | Rule |
|---|---|
| R-1 | Seats left = capacity minus registrations that aren't cancelled. A full session takes no more registrations. |
| R-2 | The same phone can't register twice for the same session (cancelled ones don't count). |
| R-3 | The organizer can't set a capacity below the seats already taken. |
| R-4 | The seat check, the duplicate check and the insert run in one transaction. |

## Non-functional

- Stack and the four commands from `docs/TECH_STACK.md` and `.kiro/steering/tech.md`.
- Data survives a restart (SQLite file). `npm run seed` resets to `backend/sample_data.json`.
- Tests use their own database.

## Out of scope for this build

Extras except phone and email format checks: sorting, cancel, check-in, lookup, admin overview.
