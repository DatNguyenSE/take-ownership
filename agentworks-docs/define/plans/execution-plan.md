# Execution Plan: ShareShot

**Change on 2026-12-05 (requirements version 2):** the interface goes to English and the concept becomes sharing and voting with a leaderboard (`define/requirements/change-share-vote-questions.md`, all answers A). Same stages and same single unit; the work is added to the implementation plan as Group H (steps 23 to 28). No stage is added or removed.

Detail level: Lean. This plan replaces the morning's plan for the Watch & Build Party app (kept in git at commit `d49d4bc`).

Inputs: `define/codebase-analysis/` (architecture, component inventory, technology stack, dependencies), `define/requirements/requirements.md` and the three question files with their answers. User Stories did not run.

## Detailed Analysis Summary

### Transformation Scope
- **Transformation Type**: Application change inside the current architecture. Same two processes (FastAPI and Vite), same SQLite file approach, same npm commands. No infrastructure.
- **Primary Changes**: replace the sessions and registrations domain with accounts, photos, orders and ShareCoin balances. Add sign-in, file upload and file serving.
- **Related Components**: `backend/app`, `backend/sample_data.json`, `backend/seed.py`, `backend/tests`, `frontend/src`, `frontend/tests`, `e2e`, `playwright.config.ts`, `frontend/vite.config.ts`, `.gitignore`, `.kiro/steering/*.md`, `SUBMISSION.md`.

### Change Impact Assessment
- **User-facing changes**: Yes. Every page changes: store, photo page, cart, checkout, confirmation, "Ảnh của tôi", "Gian hàng của tôi", sign-in, sign-up, three admin tables.
- **Structural changes**: Minor. The layers stay (routes, services, rules, db). New pieces: password hashing and session tokens, file storage for uploads, a static route for photo files.
- **Data model changes**: Yes. New tables for users, sign-in tokens, photos, orders and order lines. The sessions and registrations tables go away.
- **API changes**: Yes. New endpoints for auth, photos, cart checkout, purchases, the seller area and admin.
- **NFR impact**: Small. Passwords hashed with Python's standard library, masked emails on public pages, upload size and type checks. Stack unchanged. Both addons are off.

### Component Relationships
- **Primary Component**: `backend` (data, rules, API) - Major change
- **Dependent Component**: `frontend` (all pages call the API) - Major change
- **Test Components**: `backend/tests`, `frontend/tests`, `e2e` - Major change
- **Supporting Components**: root `package.json` scripts and `playwright.config.ts` - Configuration only (new upload folder for tests)
- **Infrastructure Components**: none

### Risk Assessment
- **Risk Level**: Medium. Several parts change at once, and coin transfers must stay correct.
- **Rollback Complexity**: Easy. Each step is a git commit; the old app stays in history.
- **Testing Complexity**: Moderate. Rules R-1 to R-8 need pytest tests; the e2e test needs sign-up and checkout.

## Workflow Visualization

```mermaid
flowchart TD
    Start(["User Request"])

    subgraph DEFINE["DEFINE PHASE"]
        WS["Workspace Scan<br/><b>COMPLETED</b>"]
        CA["Codebase Analysis<br/><b>COMPLETED</b>"]
        RA["Requirements Analysis<br/><b>COMPLETED</b>"]
        US["User Stories<br/><b>SKIP</b>"]
        DP["Delivery Planning<br/><b>IN PROGRESS</b>"]
        SolDesign["Solution Design<br/><b>SKIP</b>"]
        WorkBrk["Work Breakdown<br/><b>SKIP</b>"]
    end

    subgraph DELIVER["DELIVER PHASE"]
        FD["Functional Design<br/><b>SKIP</b>"]
        NFRQ["Non-Functional Requirements<br/><b>SKIP</b>"]
        NFRDS["Non-Functional Requirements Design<br/><b>SKIP</b>"]
        ID["Infrastructure Design<br/><b>SKIP</b>"]
        IMPL["Implementation<br/>(Planning + Generation)<br/><b>EXECUTE</b>"]
        BV["Build and Verify<br/><b>EXECUTE</b>"]
    end

    subgraph OPERATE["OPERATE PHASE"]
        OPR["Operate<br/><b>PLACEHOLDER</b>"]
    end

    Start --> WS
    WS --> CA
    CA --> RA
    RA -.-> US
    RA --> DP
    DP -.-> SolDesign
    DP -.-> WorkBrk
    DP -.-> FD
    FD -.-> NFRQ
    NFRQ -.-> NFRDS
    NFRDS -.-> ID
    DP --> IMPL
    IMPL --> BV
    BV -.-> OPR
    BV --> End(["Complete"])

    style WS fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style CA fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style RA fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style DP fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style US fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style SolDesign fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style WorkBrk fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style FD fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style NFRQ fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style NFRDS fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style ID fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style IMPL fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style BV fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style OPR fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style Start fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style End fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style DEFINE fill:#BBDEFB,stroke:#1565C0,stroke-width:3px,color:#000
    style DELIVER fill:#C8E6C9,stroke:#2E7D32,stroke-width:3px,color:#000
    style OPERATE fill:#FFF59D,stroke:#F57F17,stroke-width:3px,color:#000

    linkStyle default stroke:#333,stroke-width:2px
```

### Text Alternative
```
Phase 1: DEFINE
- Workspace Scan (COMPLETED)
- Codebase Analysis (COMPLETED)
- Requirements Analysis (COMPLETED)
- User Stories (SKIP)
- Delivery Planning (IN PROGRESS)
- Solution Design (SKIP)
- Work Breakdown (SKIP)

Phase 2: DELIVER (one unit: shareshot-app)
- Functional Design (SKIP, at the user's request)
- Non-Functional Requirements (SKIP)
- Non-Functional Requirements Design (SKIP)
- Infrastructure Design (SKIP)
- Implementation, Planning + Generation (EXECUTE)
- Build and Verify (EXECUTE)

Phase 3: OPERATE
- Operate (PLACEHOLDER)
```

## Phases to Execute

### DEFINE PHASE
- [x] Workspace Scan (COMPLETED)
- [x] Codebase Analysis (COMPLETED)
- [x] Requirements Analysis (COMPLETED)
- [x] User Stories (SKIPPED)
  - **Rationale**: Lean, 90 minutes. requirements.md lists every feature with its checks and success criteria. The user approved requirements without adding the stage.
- [x] Execution Plan (IN PROGRESS)
- [ ] Solution Design - SKIP
  - **Rationale**: the existing layers (routes, services, rules, db on the backend; pages, api.ts, lib on the frontend) hold the new features. Data model and API are settled in Functional Design.
- [ ] Work Breakdown - SKIP
  - **Rationale**: one app in one repo, built as one unit of work: `shareshot-app`.

### DELIVER PHASE
- [ ] Functional Design - SKIP (changed at the user's request)
  - **Rationale**: first planned as EXECUTE because of the new tables and the ShareCoin transfer. On 2026-12-05 the user cut the budget to 60 minutes and approved skipping it. The tables, endpoints and checkout transaction are written into the implementation plan instead, so they are still reviewed before any code.
- [ ] Non-Functional Requirements - SKIP
  - **Rationale**: the stack is fixed by docs/TECH_STACK.md, both addons are off, and the few NFRs (hashed passwords, masked emails, upload limits, offline) are already in requirements.md.
- [ ] Non-Functional Requirements Design - SKIP
  - **Rationale**: Non-Functional Requirements is skipped.
- [ ] Infrastructure Design - ADDED (was SKIP)
  - **Rationale**: first skipped because the app runs on one computer. On 2026-12-05 the user asked to put it online for about 2 days with CloudFormation, so the stage was added (mid-flow change, see audit.md).
- [ ] Implementation - EXECUTE (ALWAYS)
  - **Rationale**: Planning the implementation and writing the code is needed
- [ ] Build and Verify - EXECUTE (ALWAYS)
  - **Rationale**: Building, testing, and verifying is required

### OPERATE PHASE
- [ ] Operate - PLACEHOLDER
  - **Rationale**: Deployment and monitoring workflows still to come

## Package Change Sequence

Sequential, because the frontend and the tests depend on the backend API.

1. **backend**: tables, sample data and photos, rules, services, routes, pytest tests. Critical path.
2. **frontend**: api.ts and types, then pages. Depends on the backend API.
3. **e2e and config**: Playwright test, test upload folder, Vite proxy for photo files.
4. **Docs**: steering files, SUBMISSION.md, agentworks-docs summaries.

Testing checkpoints: `uv run pytest` after step 1, `npm test` after steps 2 and 3. Every commit keeps `npm run dev` working, because an app that doesn't run scores at most 13 points.

## Estimated Timeline
- **Total Phases**: 7 executed (5 completed, 2 to go: Implementation, Build and Verify), 8 skipped
- **Estimated Duration**: 60 minutes from here (user's budget). Implementation 50 minutes, Build and Verify 10 minutes.

## Success Criteria
- **Primary Goal**: ShareShot works end to end: sign up with 100 ShareCoin, buy photos at 1 ShareCoin each, the seller gets the coin, the photo shows its buyers and total.
- **Key Deliverables**: working backend and frontend, 8 sample photos with credits, pytest tests for R-1 to R-8, Vitest tests, one Playwright checkout test, rewritten steering files, SUBMISSION.md.
- **Quality Gates**: implementation plan approved (it holds the data model and API); `npm test` passes; the 8 success criteria in requirements.md checked one by one; no browser console errors.
- **Integration Testing**: the Playwright test runs the backend and frontend together on their own database and upload folder.
- **Operational Readiness**: N/A for a local app; `npm run seed` restores the sample data.
