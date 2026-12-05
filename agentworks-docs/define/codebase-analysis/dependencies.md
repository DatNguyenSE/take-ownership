# Dependencies

## Internal Dependencies

```mermaid
flowchart LR
    Scripts["root package.json scripts"]
    FE["frontend workspace"]
    BE["backend uv project"]
    BT["backend/tests"]
    FT["frontend/tests"]
    E2E["e2e"]
    Sample["backend/sample_data.json"]

    Scripts --> FE
    Scripts --> BE
    FE -->|"HTTP /api at runtime"| BE
    BE --> Sample
    BT --> BE
    FT --> FE
    E2E --> FE
    E2E --> BE
```

Text alternative: the root scripts run the frontend and the backend. The frontend calls the backend over HTTP at runtime. The backend reads the sample data file. Each test suite depends on the part it tests, and the e2e test starts both.

### root scripts depend on frontend and backend
- **Type**: Build and runtime
- **Reason**: `npm run dev`, `npm run seed` and `npm test` start or test both parts.

### frontend depends on backend
- **Type**: Runtime
- **Reason**: every page gets its data from the JSON API through the Vite proxy. No code is shared at build time.

### backend depends on backend/sample_data.json
- **Type**: Runtime
- **Reason**: `init_db` and `reset_db` load the 6 sample sessions.

### e2e depends on frontend and backend
- **Type**: Test
- **Reason**: Playwright starts both servers on their own ports with their own database.

## External Dependencies

Backend (`pyproject.toml`):

### fastapi
- **Version**: 0.165.1
- **Purpose**: JSON API
- **License**: MIT

### uvicorn
- **Version**: 0.55.0
- **Purpose**: ASGI server
- **License**: BSD-3-Clause

### sqlalchemy
- **Version**: 2.1.9
- **Purpose**: database access through Core
- **License**: MIT

### opentelemetry-api
- **Version**: 1.45.3
- **Purpose**: pinned below 1.46 to avoid the FastAPI `get_logger()` error
- **License**: Apache-2.0

### pytest (dev)
- **Version**: 9.2.0
- **Purpose**: backend tests
- **License**: MIT

### httpx (dev)
- **Version**: 0.29.0
- **Purpose**: FastAPI TestClient
- **License**: BSD-3-Clause

Frontend (`frontend/package.json`):

### react, react-dom
- **Version**: 19.3.1
- **Purpose**: UI
- **License**: MIT

### react-router
- **Version**: 7.18.7
- **Purpose**: routing
- **License**: MIT

### @tanstack/react-query
- **Version**: 5.108.4
- **Purpose**: server state
- **License**: MIT

### react-hook-form, @hookform/resolvers, zod
- **Version**: 7.92.0, 5.9.2, 4.6.7
- **Purpose**: forms and checks
- **License**: MIT

### clsx
- **Version**: 2.1.1
- **Purpose**: class names
- **License**: MIT

### lucide-react
- **Version**: 1.87.0
- **Purpose**: icons. Listed but not imported by any file.
- **License**: ISC

### tailwindcss, @tailwindcss/vite
- **Version**: 4.3.5
- **Purpose**: styling
- **License**: MIT

### vite, @vitejs/plugin-react
- **Version**: 8.4.1, 6.3.1
- **Purpose**: dev server and build
- **License**: MIT

### vitest
- **Version**: 5.1.2
- **Purpose**: unit tests
- **License**: MIT

### typescript
- **Version**: 7.0.2
- **Purpose**: type checking
- **License**: Apache-2.0

### @types/react, @types/react-dom, @types/node
- **Version**: 19.3.3, 19.3.0, 26.6.11
- **Purpose**: type definitions
- **License**: MIT

Root (`package.json`):

### @playwright/test
- **Version**: 1.65.2
- **Purpose**: end-to-end test
- **License**: Apache-2.0

### concurrently
- **Version**: 10.1.0
- **Purpose**: runs API and web together
- **License**: MIT
