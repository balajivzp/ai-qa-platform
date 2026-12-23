# Technical requirements: AI QA Platform

**Owner:** [open] Q1  **Risk tier of the system:** 3 `[inferred: sign-in, roles, personal data and third-party AI are tier 3 areas in WORKFLOW.md §2]`  **Last reviewed:** not yet reviewed

## 1. Stack and versions
TypeScript, Node and React are preferred `[confirmed: brief §6, 2026-12-22]`; accepted `[confirmed: requester, Q6, 2026-12-23]`. The specific libraries below are still proposals.

| Part | Choice | Source |
|---|---|---|
| Runtime, language | Node.js Active LTS (26), strict TypeScript | `[inferred: default of NODE.md]` |
| API | Fastify, Zod validation, OpenAPI file | `[inferred: default of NODE.md]` |
| Database access | Kysely, with migrations | `[inferred: NODE.md allows Kysely or Drizzle; to be proven on both databases]` |
| Database | SQLite and PostgreSQL | `[confirmed: brief §6, 2026-12-22]` |
| Web app | Vite with React, TanStack Router and Query, React Hook Form, Tailwind CSS | `[inferred: default of REACT.md for an app with a separate API]` |
| Browser executor | Playwright-driven Chromium, behind a plug-in | `[inferred: the brief already names Playwright for automation]` |
| AI provider | Behind a plug-in; exact model pinned in configuration | plug-in `[confirmed: brief REQ-C10, 2026-12-22]`; pinning `[inferred: AI-FEATURES.md §5.1]`; provider `[open]` Q3 |
| Tests | Vitest, React Testing Library, Playwright | `[inferred: defaults of NODE.md and REACT.md]` |

## 2. Architecture
One API process, one separate browser worker, one web app. `[inferred: one machine and one browser run at a time]`

Diagram: `[inferred: proposed from the brief]`

```mermaid
flowchart LR
  Web[Web app] --> API[API: roles, reviews, cases, reports]
  API --> DB[(SQLite or PostgreSQL)]
  API --> Conn[Connector plug-ins] --> Trackers[Tracking tools]
  API --> AI[AI gateway: prompts, budgets, usage] --> Provider[AI provider]
  API --> Worker[Run worker: policy, evidence]
  Worker --> AI
  Worker --> Browser[Signed-in browser] --> App[Test environment]
  Worker --> Files[(Private evidence store)]
  Web --> Ev[Evidence address] --> Files
```

- Core code never imports a specific connector, provider or executor; a dependency test enforces it. `[inferred: implements REQ-C4 and REQ-C10]`
- All AI calls pass through the gateway, which fences outside content, checks output shape, records usage and applies budgets. `[inferred: implements rules 3 and 9]`
- The final status is computed in code from the assertions, never taken from the AI's own verdict. `[inferred: implements rules 1 and 3]`
- The worker checks every browser action against allowed hosts and the high-impact policy before it happens. `[inferred: implements rule 11]`
- An action the policy can't classify is treated as high-impact. `[inferred: safer default]`
- Project access is checked on the server from the session, once per request; every query is limited to that project, and a missing project is refused. `[inferred: follows Q2]`
- Background work, stored files and log lines carry the project id. `[inferred: follows Q2]`
- Each project has its own browser profile, so one client's sign-ins are never open during another's run. `[inferred: follows Q2]`
- A database lock allows one run per machine. `[inferred: implements rule 10]`

## 3. Interfaces
- **API:** REST with an OpenAPI file; RFC 9457 errors; bounded lists. `[inferred: API.md and CHEATSHEET.md]`
- **Live run updates:** server-sent events, with reload from saved state. `[inferred: updates flow one way]`

| Integration | Direction | Access | On failure | Source |
|---|---|---|---|---|
| Tracking tools | Read; write only on click | Key from environment or secret store | Keep saved data, say when to retry | `[confirmed: brief REQ-C7 to C9, 2026-12-22]` |
| AI provider | Send and receive | Company API account | Limited retries, then a clear error; no automatic second provider | `[inferred: AI-FEATURES.md §8]`; provider `[open]` Q3 |
| Test environment | Browser only | A person's existing sign-in | Page unavailable becomes BLOCKED | `[confirmed: brief REQ-8, rule 6, 2026-12-22]` |

- **Connector contract:** fetch an item, list capabilities, optionally write or update one comment. `[inferred: from REQ-2, C6, C9]`
- **Write-back:** the remote comment's id is saved, so a repeat updates it. `[inferred: implements REQ-C9]`

## 4. Non-functional requirements
| Quality | Target | How it is checked | Source |
|---|---|---|---|
| Availability | None in release 1 | Not applicable | `[confirmed: brief §6, 2026-12-22]` |
| Recovery time | None in release 1 | Not applicable | `[confirmed: brief §6, 2026-12-22]` |
| Acceptable data loss | `[open]` Q21 | Restore test | `[open]` Q21 |
| Case duration | Shown per case; 15 to 20 seconds seen earlier | Recorded per result | `[confirmed: brief §6, 2026-12-22]` |
| API response | 95% within 500 ms, excluding AI and tracker calls | Load test at the volume below | `[inferred: proposed target]` |
| Volume | Thousands of items, tens of thousands of cases | Seeded data | `[confirmed: brief §6, 2026-12-22]` |
| Accessibility | WCAG 2.2 AA | Automated and manual checks | `[confirmed: requester, Q7, 2026-12-23]` |

## 5. Security and data
See `docs/security.md`. `[inferred: template pointer]`

## 6. Delivery
- CI runs lint, types, tests (at least 80% coverage), build, security and secret scans. `[inferred: CHEATSHEET.md, SECURITY.md §9.8]`
- A separation test on every project route proves that a non-member can neither read nor change its data. `[inferred: follows Q2]`
- Data tests run on both SQLite and PostgreSQL. `[inferred: both are required and behave differently]`
- Release 1 is installed locally, so there is no deployment. `[confirmed: brief §6, 2026-12-22]`
- CI files for GitHub exist `[observed: .github/workflows/]`; the git host is not confirmed and there is no remote. `[observed: absent, checked git remote]`

## 7. Gaps against the standard
Only starter apps exist, so gaps are not assessed yet; missing foundations are in `docs/plan.md` section 3. `[observed: apps/api/src, apps/web/src]`
