# System Architecture

## System Overview

A local web app in two processes. The FastAPI backend (uvicorn on `127.0.0.1:8000`) owns the data in one SQLite file through SQLAlchemy Core. The React frontend runs on the Vite dev server (port 5173) and reaches the backend through Vite's proxy for `/api`. `npm run dev` starts both with `concurrently`. No production build or deployment step is in use.

## Architecture Diagram

```mermaid
flowchart TB
    Browser["Browser"]
    subgraph FE["frontend: React 19 and Vite 8"]
        Pages["pages: Home, SessionPage, Confirmation, AdminSessions, AdminSessionForm, AdminRegistrations"]
        Client["api.ts: fetch wrapper"]
    end
    subgraph BE["backend: FastAPI on uvicorn"]
        Routes["app/main.py: routes and error handlers"]
        Services["app/services.py: reads and writes"]
        Rules["app/rules.py: capacity and duplicate rules"]
        Data["app/db.py: tables, engine, init and reset"]
    end
    Store["SQLite file: backend/data/party.db"]
    Sample["backend/sample_data.json"]

    Browser --> Pages
    Pages --> Client
    Client -->|"HTTP JSON through the Vite proxy"| Routes
    Routes --> Services
    Services --> Rules
    Services --> Data
    Data --> Store
    Sample --> Data
```

Text alternative: the browser renders the React pages. Pages call `api.ts`, which sends JSON requests through the Vite proxy to the FastAPI routes in `app/main.py`. Routes call `app/services.py`. Services apply the rules in `app/rules.py` and read and write through `app/db.py`, which uses the SQLite file. `app/db.py` loads `backend/sample_data.json` into a new database.

## Component Descriptions

### backend/app
- **Purpose**: JSON API and business rules.
- **Responsibilities**: validation (Pydantic), rules, transactions, error responses (422, 404, 409), loading the sample data on startup.
- **Dependencies**: FastAPI, Pydantic, SQLAlchemy Core, SQLite, `backend/sample_data.json`.
- **Type**: Application

### backend/seed.py and backend/serve.py
- **Purpose**: Entry points for the npm commands.
- **Responsibilities**: `seed.py` resets the database for `npm run seed`. `serve.py` starts uvicorn for `npm run dev` and for the e2e test, and resets the database first when `TO_RESET_DB=1`.
- **Dependencies**: backend/app, uvicorn.
- **Type**: Application

### frontend
- **Purpose**: Site and admin pages.
- **Responsibilities**: routing (react-router), server state (TanStack Query), forms (react-hook-form with zod), styling (Tailwind with the brand tokens).
- **Dependencies**: the backend JSON API at `/api`, Google Fonts.
- **Type**: Application

### backend/tests
- **Purpose**: Unit tests of the rules, and API tests through FastAPI's TestClient.
- **Dependencies**: pytest, httpx, a temporary SQLite file per test.
- **Type**: Test

### frontend/tests
- **Purpose**: Unit tests of the form schemas and the seats label.
- **Dependencies**: Vitest.
- **Type**: Test

### e2e
- **Purpose**: One end-to-end test of registering.
- **Dependencies**: Playwright Test with the installed Chrome. It starts its own backend on port 8010 with `e2e/.tmp/e2e.db` and its own frontend on port 5183.
- **Type**: Test

## Data Flow

Registering for a session:

```mermaid
sequenceDiagram
    participant B as Browser
    participant V as Vite dev server
    participant R as FastAPI routes
    participant S as services.register
    participant D as SQLite
    B->>V: POST /api/registrations
    V->>R: forward request
    R->>R: validate RegistrationRequest
    R->>S: register(body)
    S->>D: BEGIN IMMEDIATE
    S->>D: read session, count same phone, count seats taken
    S->>S: rules.check_can_register
    alt full session or same phone
        S-->>R: Conflict, transaction rolled back
        R-->>B: 409 with a Vietnamese message
    else seat free
        S->>D: insert registration, then set code WB-NNNNNN
        S->>D: COMMIT
        S-->>R: registration
        R-->>B: 201 with the code
        B->>V: GET /api/registrations/code
    end
```

Text alternative: the browser posts the form. FastAPI validates it and answers 422 with field errors when it isn't valid. `services.register` opens a write transaction with `BEGIN IMMEDIATE`, reads the session, counts registrations with the same phone and the seats taken, and applies `rules.check_can_register`. A full session or a duplicate phone rolls the transaction back and returns 409. Otherwise it inserts the registration, sets its code from the new row id, commits and returns 201. The browser then opens the confirmation page, which reads the registration by its code.

Editing a session: `PUT /api/admin/sessions/{id}` opens one transaction, counts the seats taken, applies `rules.check_capacity` and updates the row. A capacity below the seats taken returns 409.

## Integration Points
- **External APIs**: none.
- **Databases**: SQLite file `backend/data/party.db` (path from `TO_DB_PATH`, gitignored). pytest uses a temporary file per test. Playwright uses `e2e/.tmp/e2e.db`.
- **Third-party Services**: Google Fonts (Instrument Sans, Instrument Serif, JetBrains Mono), loaded by the browser from `frontend/index.html`.

## Infrastructure Components
- **CDK Stacks**: none. There are no Terraform, CloudFormation or Docker files.
- **Deployment Model**: runs on one computer with `npm run dev`.
- **Networking**: localhost only. `npm run dev` uses `127.0.0.1:8000` for the API and port 5173 for the web. The e2e test uses ports 8010 and 5183.
