# Execution Plan

Detail level: Lean. One unit of work: the registration app (backend, frontend, tests).

## Stages

| Stage | Decision | Reason |
|---|---|---|
| Workspace Scan | Run | Required |
| Codebase Analysis | Skip | The base code was a shop app being replaced, not a system to keep |
| Requirements Analysis | Run (Lean) | `requirements.md` |
| User Stories | Skip | Requirements in the steering files are clear and short |
| Delivery Planning | Run | This file |
| Solution Design | Skip | Single unit, layout fixed by `structure.md` |
| Work Breakdown | Skip | Single unit |
| Functional / NFR / Infrastructure Design | Skip | Rules are small and listed in `requirements.md` |
| Implementation | Run | Backend, frontend, tests |
| Build and Verify | Run (Lean) | `npm test` |

## Implementation steps

- [x] Backend: tables for sessions and registrations, sample data, seed
- [x] Backend: capacity and duplicate rules in `backend/app/rules.py`, register in one transaction
- [x] Backend: pytest tests for capacity, duplicates, capacity edits, search and filter
- [x] Frontend: home with search and track filter, session page with form, confirmation
- [x] Frontend: admin sessions (add, edit) and admin registrations
- [x] Vitest tests for form validation and the seats label
- [x] Playwright test for registering
- [x] `npm test` passes

```mermaid
flowchart LR
    A[Workspace Scan] --> B[Requirements Lean]
    B --> C[Delivery Planning]
    C --> D[Implementation]
    D --> E[Build and Verify]
```

Text alternative: Workspace Scan, then Requirements (Lean), then Delivery Planning, then Implementation, then Build and Verify.
