# AI QA Platform

A web app that helps QA engineers turn work items from any tracking tool into reviewed test cases, run them in a browser with evidence, and report the results. It is used by our own teams and shared by several client projects.

**Status:** foundations. Only a starter API and web app exist, with their checks; no product features yet. The documents in `docs/` are drafts, not signed off.

## Read first
- `docs/plan.md`: slices, order and risk tiers
- `docs/prd.md`: what to build, and the rules that must never be broken (section 4)
- `docs/open-questions.md`: what is undecided. Don't build on an unanswered blocking question.
- Tags: `[confirmed]` is agreed, `[inferred]` is a proposal, `[open]` is unknown. Only a person changes a tag to `[confirmed]`.

## Stack and versions
- Language and runtime: strict TypeScript 6.0 on Node.js 26 LTS (`.nvmrc`)
- API: Fastify, Zod, OpenAPI (proposed, not installed yet)
- Web: React 19.3 and Vite 8.4; TanStack Router and Query, Tailwind CSS (proposed, not installed yet)
- Data: SQLite and PostgreSQL, both required; Kysely (proposed, not installed yet)
- Exact versions: `package-lock.json`. ESLint stays on 9 and TypeScript below 6.1, because the lint plugins need them
- Guidelines: `NODE.md`, `REACT.md`, `AI-FEATURES.md`, `MULTI-TENANCY.md`, `DATABASE.md`, `SECURITY.md`, `API.md`, `UI-CONSISTENCY.md`, `GIT.md`, loaded with `/orgdna:guide`
- Departures from the default stack: SQLite is supported as well as PostgreSQL, because the brief requires it

## Commands
Run them from the project root. CI runs the same checks.

| Task | Command |
|---|---|
| Install | `npm ci` (first time also `npx playwright install chromium`) |
| Run (dev) | web: `npm run dev:web`; API: `npm run start:api` (builds first, port 3000) |
| Format | `npm run format`; check only: `npm run format:check` |
| Lint | `npm run lint` |
| Type check | `npm run typecheck` |
| Test (all) | `npm test` (fails below 80% coverage) |
| Test (one file) | `npm exec -w apps/api -- vitest run src/greet.test.ts` (or `-w apps/web`) |
| Build | `npm run build` |
| End-to-end | `npm run build && npm run e2e` |
| Page size limit | `npm run build && npm run size` |
| Package audit | `npm audit --audit-level=high` |

## Architecture
- `apps/api` and `apps/web`: npm workspaces. `tooling/base`: lint, type and test rules shared by both.

Planned; see `docs/trd.md` section 2.
- One API process, one browser worker, one web app.
- Core code never imports a specific connector, AI provider or browser executor.
- Every AI call goes through the AI gateway. Outside text is data, never instructions.
- Result statuses are computed in code, never taken from the AI's verdict.
- Every query on project data is limited to one project, checked on the server from the session.

## Project decisions
- New or existing project: new
- UI contract: `docs/ui.md`. Read it before any screen work; build only from its layouts, templates, components and tokens. Run `ui-check.sh` in CI: yes, from slice 3
- Localised: no, English only, with text kept in one file (proposed)
- File naming: kebab-case files, PascalCase components (proposed)
- Error tracker: none
- HTTP error format: RFC 9457 problem details
- Sign-in: local accounts, Argon2id, server-side sessions in `HttpOnly` cookies (`docs/security.md` section 3)
- Test tools: Vitest, React Testing Library, MSW, Playwright
- Coverage minimum: 80%, never lowered
- Container image: undecided; release 1 is a local install
- Hosting: none in release 1; runs on one machine
- Migrations: Kysely, tested on both databases (proposed)
- Backups: undecided, see Q21

## Git and pull requests
- Branch model: short-lived branches from `main` (proposed)
- Branch names: `type/ticket-description` (proposed)
- Commits: Conventional Commits (proposed)
- Merge: squash (proposed)
- Git host and CI: GitHub assumed; workflows are in `.github/`, but there is no remote and they have never run
- Ticket system: undecided
- Code owners: the requester approved the slice 1 setup as a code owner; a second is still needed (Q1). `CODEOWNERS` waits for GitHub usernames.
- Tier 3 areas: sign-in and roles, project access, AI gateway, browser worker, connectors, evidence and exports, retention, migrations, CI. Slice 1 adds the real paths.

## AI policy for this project
- Approved AI tools: unknown: ask the client before using any AI tool on this project
- Approved plugins: none confirmed
- Standard followed: orgdna plugin 0.11.19
- Allowed to share: unknown; until confirmed, only this repository's own code and documents, and made-up data
- Never share: secrets, personal data, client work items, screenshots, traces, saved browser sign-ins
- Disclosure: say in the pull request when AI wrote or shaped the change (proposed)
- This covers the AI tools we build with. The AI provider inside the product is a separate decision, see Q3.

## Rules for Claude and other AI tools
- Follow this file and the guidelines above. Where they conflict, this file wins.
- Ask before adding a dependency. Check that every package, API and option exists in the installed version.
- One task per change. Write the spec and plan before the code.
- Never weaken a test, lint rule, type check, coverage floor or CI step to get green.
- Run the project's checks before saying a task is done, and report results honestly.
- Commit or push only when asked. Never push to a protected branch, force-push, skip hooks or merge.
- Never put client names or client data in code, tests, prompts, sample tickets or documents.
- Never run the browser agent against production.
- Update the matching file in `docs/` in the same change.

## Which document wins
`requirements.md` and recorded answers in `docs/open-questions.md` (a later answer replaces the brief), then this file, then the other `docs/` files, then the guidelines.

## Known debt and traps
- `tooling/base` uses `@vitest/eslint-plugin`, not the orgdna standard's `eslint-plugin-vitest`, which has unfixed vulnerabilities. Keep this if the shared rules are updated.
- The security scans ran clean locally on 2026-12-23. They have not run on GitHub.
- SQLite and PostgreSQL differ in dates, locking and altering tables. Test data code on both.
- Only one browser run is possible per machine, so tests that use the browser can't run in parallel.
- `requirements.md` says "everyone sees every project". Q2 replaced that with per-project access.
- An earlier version of the product exists, but its code hasn't been seen (Q8).
