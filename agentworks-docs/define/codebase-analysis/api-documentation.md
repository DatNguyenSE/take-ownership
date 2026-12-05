# API Documentation

## REST APIs

All paths are under `/api`. Errors use these shapes:
- 422: `{"detail": "Thông tin chưa hợp lệ", "errors": {"<field>": "<message>"}}`. An error that belongs to the whole body (end time before start time) uses the key `form`.
- 404 and 409: `{"detail": "<message in Vietnamese>"}`.

None of the endpoints needs a login, including `/api/admin/*`.

### Meta
- **Method**: GET
- **Path**: /api/meta
- **Purpose**: event date, tracks and statuses. The e2e test uses it to know the backend is up; the frontend doesn't call it.
- **Request**: none
- **Response**: `{"event_date": "05/12/2026", "tracks": [...], "statuses": [...]}`

### List sessions
- **Method**: GET
- **Path**: /api/sessions?q=&track=
- **Purpose**: the schedule, in time order. `q` matches the title ignoring case, `track` must match exactly.
- **Request**: optional query parameters `q` and `track`
- **Response**: `Session[]`

### Get a session
- **Method**: GET
- **Path**: /api/sessions/{session_id}
- **Purpose**: one session with its seats left.
- **Request**: integer `session_id`
- **Response**: `Session`, or 404

### Register
- **Method**: POST
- **Path**: /api/registrations
- **Purpose**: register one attendee for one session.
- **Request**: `RegistrationRequest`
- **Response**: 201 `Registration`; 422 for missing or badly formatted fields; 404 for an unknown session; 409 "Số điện thoại này đã đăng ký phiên này." or "Phiên này đã hết chỗ."

### Get a registration
- **Method**: GET
- **Path**: /api/registrations/{code}
- **Purpose**: the confirmation page.
- **Request**: code such as `WB-000001`
- **Response**: `Registration`, or 404

### Admin: list sessions
- **Method**: GET
- **Path**: /api/admin/sessions
- **Purpose**: the admin sessions table.
- **Request**: none
- **Response**: `Session[]`

### Admin: add a session
- **Method**: POST
- **Path**: /api/admin/sessions
- **Purpose**: create a session.
- **Request**: `SessionInput`
- **Response**: 201 `Session`; 422 for bad fields; 409 when capacity is below 1

### Admin: edit a session
- **Method**: PUT
- **Path**: /api/admin/sessions/{session_id}
- **Purpose**: replace a session's fields.
- **Request**: `SessionInput`
- **Response**: `Session`; 404; 422; 409 when capacity is below 1 or below the seats taken

### Admin: list registrations
- **Method**: GET
- **Path**: /api/admin/registrations
- **Purpose**: the admin registrations table, newest first.
- **Request**: none
- **Response**: `Registration[]`

## Internal APIs

### backend/app/services.py
- **Methods**: `list_sessions(q: str = "", track: str = "") -> list[dict]`, `get_session(session_id: int) -> dict`, `create_session(body: SessionInput) -> dict`, `update_session(session_id: int, body: SessionInput) -> dict`, `register(body: RegistrationRequest) -> dict`, `get_registration(code: str) -> dict`, `list_registrations() -> list[dict]`
- **Parameters**: the Pydantic models below, or ids and codes
- **Return Types**: dicts shaped like `Session` or `Registration`. Raises `NotFound` (404) and `Conflict` (409).

### backend/app/rules.py
- **Methods**: `seats_left(capacity: int, taken: int) -> int`, `check_can_register(capacity: int, taken: int, phone_already_registered: bool) -> None`, `check_capacity(capacity: int, taken: int) -> None`
- **Parameters**: plain integers and a flag, no database access
- **Return Types**: `None` or an `int`. Breaking a rule raises `RuleError` with a Vietnamese message. `SEAT_STATUSES = ("Registered", "Checked in")`.

### backend/app/db.py
- **Methods**: `get_engine() -> Engine`, `dispose_engine() -> None`, `init_db() -> None`, `reset_db() -> None`, `now_iso() -> str`
- **Parameters**: none; the path comes from `config.db_path()`
- **Return Types**: `init_db` creates the tables and loads the sample sessions into an empty database. `reset_db` drops and recreates everything.

### frontend/src/api.ts
- **Methods**: `api.sessions(q, track)`, `api.session(id)`, `api.register(body)`, `api.registration(code)`, `api.admin.sessions()`, `api.admin.create(s)`, `api.admin.update(id, s)`, `api.admin.registrations()`
- **Parameters**: strings, ids and the TypeScript types in `types.ts`
- **Return Types**: promises of `Session`, `Session[]`, `Registration` or `Registration[]`. A failed request throws `ApiError(status, message, fields)`.

## Data Models

### sessions (table) and Session (response)
- **Fields**: `id` integer key, `title`, `track`, `start_time` and `end_time` (`HH:MM` text), `room`, `host`, `capacity` integer, `description` text. The response adds `taken` and `seats_left`.
- **Relationships**: one session has many registrations.
- **Validation** (`SessionInput`): title, room and host required; track one of Keynote, Workshop, Build, Networking; times `HH:MM`; end after start; capacity at least 1 and not below the seats taken.

### registrations (table) and Registration (response)
- **Fields**: `id` integer key, `code` unique (`WB-NNNNNN`, set right after the insert in the same transaction), `name`, `phone` (indexed), `email`, `session_id`, `status` (default Registered), `created_at` (ISO 8601, UTC). The response adds `session_title`, `start_time` and `end_time`.
- **Relationships**: `session_id` is a foreign key to `sessions.id`.
- **Validation** (`RegistrationRequest`): name, phone and email required; phone `0` and 9 more digits, spaces removed; email `something@something.something`.

### Frontend types (frontend/src/types.ts)
- **Fields**: `Session`, `SessionInput`, `Registration`, `Track`, `Status` mirror the backend models.
- **Relationships**: none beyond the backend's.
- **Validation**: `lib/validation.ts` repeats the backend checks with zod.
