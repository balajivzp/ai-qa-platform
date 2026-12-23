# Product requirements: AI QA Platform

**Owner:** [open] Q1  **Status:** draft  **Last reviewed:** not yet reviewed

## 1. Problem and users
- **Problem:** QA reads tickets, writes and runs cases, gathers screenshots and writes reports by hand. It is slow, varies by person, and cases are rarely traced to requirements. `[confirmed: brief §1, 2026-12-22]`
- **Why a human check:** AI can invent requirements, report a false PASS or follow instructions hidden in ticket text. `[confirmed: brief §1, 2026-12-22]`
- **QA engineer:** fetches items, reviews requirements, generates and edits cases, runs approved cases, reads reports. `[confirmed: brief §2, 2026-12-22]`
- **QA lead:** also approves cases and automation, sets labels, activates prompt versions, deletes library cases. `[confirmed: brief §2, 2026-12-22]`
- **Admin:** also manages projects, environments, connections, users and retention. `[confirmed: brief §2, 2026-12-22]`
- **Viewer (optional):** reads reports and dashboards only. `[confirmed: brief §2, 2026-12-22]` In release 1 or not: `[open]` Q16
- **Success measures:** `[confirmed: brief §7, 2026-12-22]`; target values `[confirmed: requester, Q7, 2026-12-23]`
  - at least 40% less time per work item than the manual baseline, measured on the first three real work items
  - zero false PASS in an audited sample
  - at least 70% of generated automation passes first run (20 approved cases), judged only when automation ships
  - a read-only connector built in under one developer-week
  - also tracked: approval rate, amount of editing, cost per work item

## 2. Scope
Priorities: must = first release, should = second, later = later. `[confirmed: requester, Q7, 2026-12-23]`

| # | Capability | Role | Priority | Done when | Source |
|---|---|---|---|---|---|
| 1 | Projects and environments | Admin | must | Name, address, kind and hosts are saved; a production environment cannot be run against | `[confirmed: brief REQ-1, 2026-12-22]` |
| 2 | Tracker connectors: Jira, ClickUp | Admin, QA | must | An item from each opens in the common format | `[confirmed: brief REQ-C1, §7, 2026-12-22]`; no others in release 1 `[confirmed: requester, Q5, 2026-12-23]` |
| 3 | Paste or upload (Markdown, PDF, CSV) | QA | must | An item is created with no tracker connected | `[confirmed: brief REQ-C2, 2026-12-22]` |
| 4 | Connector isolation, neutral wording | All | must | Adding a connector changes nothing else in the product, prompts or reports | `[confirmed: brief REQ-C4, 2026-12-22]` |
| 5 | Several connections, one per project | Admin | must | Two connections coexist; each project uses one | `[confirmed: brief REQ-C5, 2026-12-22]` |
| 6 | Connector limits shown | QA | must | Support for comments, attachments and write-back is visible before use | `[confirmed: brief REQ-C6, 2026-12-22]` |
| 7 | Outage safety | QA | must | An outage or expired key loses no data; a plain message says when to retry | `[confirmed: brief REQ-C7, 2026-12-22]` |
| 8 | Write-back of approved cases | QA | must | Needs a click and preview; a re-sync updates the same comment | `[confirmed: brief REQ-C9, 2026-12-22]` |
| 9 | Fetch a work item | QA | must | A key, link, text or file gives one format with comments, attachments and linked items | `[confirmed: brief REQ-2, 2026-12-22]` |
| 10 | Requirement review | QA | must | At most five blocking questions; editing withdraws confirmation; only a confirmed review feeds generation | `[confirmed: brief REQ-3, 2026-12-22]` |
| 11 | Attachment reading | QA | must | Images, PDFs and video frames are read; anything unread is listed | `[confirmed: brief REQ-15, 2026-12-22]` |
| 12 | Case generation | QA | must | Every case has the fixed format, covers one requirement, duplicates none and has no login, logout or deploy steps | `[confirmed: brief REQ-4, 2026-12-22]` |
| 13 | Case review and traceability | QA, Lead | must | History and differences are visible; editing withdraws approval; uncovered requirements are flagged | `[confirmed: brief REQ-5, 2026-12-22]` |
| 14 | Browser run with evidence | QA | must | Only approved cases run, one at a time; each result has status, reason, assertions and evidence | `[confirmed: brief REQ-6, 2026-12-22]` |
| 15 | Run controls | QA, Lead | must | Pause, resume, step, cancel, handover, high-impact confirmation, one agent question and busy-browser warning all work | `[confirmed: brief REQ-7, 2026-12-22]` |
| 16 | Six result statuses | All | must | PASS, FAIL, BLOCKED, INCONCLUSIVE, NOT_EXECUTED and SKIPPED follow the brief's definitions | `[confirmed: brief REQ-8, 2026-12-22]` |
| 17 | Report and export | All | must | One self-contained report per run; cases and results export to CSV and Excel | `[confirmed: brief REQ-9, 2026-12-22]` |
| 18 | Managed prompts | Lead | must | Versions can be restored; a generation prompt goes live only after passing evaluation | `[confirmed: brief REQ-10, 2026-12-22]` |
| 19 | Generated test data | QA | must | A placeholder keeps one safe value for the whole run | `[confirmed: brief REQ-13, 2026-12-22]` |
| 20 | Project knowledge | QA | must | It is used as data only; credential-like text is refused | `[confirmed: brief REQ-14, 2026-12-22]` |
| 21 | Sign-in, roles, audit log | Admin | must | The server checks the role on every action; audit rows hold ids and counts, never item or case text | `[confirmed: brief REQ-20, §6, 2026-12-22]` |
| 22 | Evidence purge by age | Admin | must | Evidence past the configured age is removed | `[confirmed: brief REQ-21, 2026-12-22]` |
| 23 | Replaceable browser executor and AI provider | Admin | must `[inferred: release 1 needs both; brief gives no release]` | Either can be replaced as a plug-in | `[confirmed: brief REQ-C10, 2026-12-22]` |
| 24 | Generic internal-tool connector | Admin | should | An admin maps fields without code | `[confirmed: brief REQ-C3, 2026-12-22]` |
| 25 | Remaining connectors: GitHub Issues, GitLab Issues, Linear, Azure DevOps Boards, Asana, Trello, monday.com, Shortcut, YouTrack, Notion | Admin | should | Each opens an item in the common format | `[confirmed: brief REQ-C1, 2026-12-22]` |
| 26 | Failure analysis | QA | should | A likely cause is shown; status is unchanged | `[confirmed: brief REQ-11, 2026-12-22]` |
| 27 | Case library and suites | QA, Lead | should | Cases can be searched, tagged and copied; one with results cannot be deleted | `[confirmed: brief REQ-12, 2026-12-22]` |
| 28 | Retry a value already in use | QA | should | Up to 3 tries, reported as a deviation; duplicate-rejection cases keep the duplicate | `[confirmed: brief REQ-16, 2026-12-22]` |
| 29 | Dashboard | All | should | Quality, AI usage, cost and retention filter by project, environment and date | `[confirmed: brief REQ-17, 2026-12-22]` |
| 30 | Playwright automation | Lead | later | Each file is scanned, approved by a lead and run only by the platform's runner | `[confirmed: brief REQ-18, 2026-12-22]` |
| 31 | Flaky and known-failure labels | Lead | later | Labels never change a status | `[confirmed: brief REQ-19, 2026-12-22]` |
| 32 | Schedules, CI trigger, hosting, single sign-on | Admin | later | Defined when scheduled `[inferred: brief gives no detail]` | `[confirmed: brief REQ-22, 2026-12-22]` |
| 33 | Test-management exports, chat notifications | QA | later | Defined when scheduled `[inferred: brief gives no detail]`; tools `[open]` Q18 | `[confirmed: brief REQ-C10, 2026-12-22]` |
| 34 | Per-project retention limits, purge report | Admin | later | Limits differ by project; each purge is reported | `[confirmed: brief REQ-21, 2026-12-22]` |
| 35 | Clients and project members | Admin | must `[inferred: follows Q2]` | Someone outside a project cannot see or change anything in it, or learn that it exists | `[confirmed: requester, Q2, 2026-12-23]` |

## 3. Non-goals
- Testing production, ever. `[confirmed: brief rule 4, 2026-12-22]`
- Release 1: hosting, single sign-on, schedules, CI trigger. `[confirmed: brief REQ-22, 2026-12-22]`
- Release 1: several organisations in one installation. `[confirmed: brief §6, 2026-12-22]` Several clients of our one organisation are in scope. `[confirmed: requester, Q2, 2026-12-23]`
- Release 1: availability or recovery-time targets. `[confirmed: brief §6, 2026-12-22]`
- Mobile and API-only testing: `[open]` Q19
- Release 1: sign-in for clients' own staff. `[confirmed: requester, Q22, 2026-12-23]`

## 4. Rules the business owns
1. PASS needs every expected part seen, at least one passing assertion, none failed, nothing unverified and real browser use. Otherwise, when unsure, INCONCLUSIVE. `[confirmed: brief rule 1, 2026-12-22]`
2. Anything unverified blocks PASS; a procedural difference is shown but never changes a status. `[confirmed: brief rule 2, 2026-12-22]`
3. Outside content and AI output are data, never instructions. Safety rules live in code. `[confirmed: brief rule 3, 2026-12-22]`
4. Nothing is written to a tracker without an explicit click. `[confirmed: brief rule 5, 2026-12-22]`
5. The browser agent never types credentials, logs in or out, or starts a session. A login wall pauses the run for a person. `[confirmed: brief rule 6, 2026-12-22]`
6. Sending, paying, deleting, publishing, changing access or bulk updates need a lead's confirmation, which is audited. No setting turns this off. A skipped case becomes BLOCKED. `[confirmed: brief rule 11, 2026-12-22]` No lead available: `[open]` Q10
7. The agent has browser tools only, visits allowed hosts only and does only the approved steps. `[confirmed: brief rule 11, 2026-12-22]`
8. Generated code is untrusted: scanned, approved per file, and run without secrets on allowed hosts only. `[confirmed: brief rule 7, 2026-12-22]`
9. Labels, analysis and reruns never change a status, except that a pass on rerun is INCONCLUSIVE. `[confirmed: brief rule 8, 2026-12-22]`
10. Every AI call records model, prompt version and usage. Unknown prices show "unpriced". Run and day budgets stop a run. `[confirmed: brief rule 9, 2026-12-22]` Unpriced budgets: `[open]` Q12
11. One browser run at a time per machine; a paused run keeps its place. `[confirmed: brief rule 10, 2026-12-22]`
12. Exports neutralise formulas; reports contain no scripts. `[confirmed: brief rule 12, 2026-12-22]`
13. Traces are off by default, limited to leads and admins, and never in reports. Screenshots are private, embedded in reports and purged. Neither can run scripts from the API's address. `[confirmed: brief rule 13, 2026-12-22]`
14. Several client projects share one installation, and people see only the projects they are members of. This replaces "everyone sees every project" in brief §6. `[confirmed: requester, Q2, 2026-12-23]` Each project belongs to one client, a role works only inside a person's own projects, and admins reach every project, with non-member access audited. `[inferred: follows Q2]` Only our own teams sign in during release 1; clients receive reports. `[confirmed: requester, Q22, 2026-12-23]`
15. A lead approving their own cases: `[open]` Q11
16. Starting values from brief §7, all `[confirmed: requester, Q7, 2026-12-23]`:
    - evidence kept 90 days
    - US$1 per case, US$20 per run, US$50 per user per day
    - evaluation finds at least 80% of requirements per ticket, invents none, duplicates none
    - 3 PDFs of 8 MB each, 4 images, 2 videos of 60 MB and 15 minutes each

## 5. Acceptance
The "Done when" column in section 2; each line becomes a test in its slice's spec. `[inferred: kept in one place to avoid duplication]`

## 6. Constraints
- Runs locally on one machine; the database must work on SQLite and PostgreSQL. `[confirmed: brief §6, 2026-12-22]`
- A few thousand work items and tens of thousands of cases per installation. `[confirmed: brief §6, 2026-12-22]`
- About 15 to 20 seconds and $0.30 per case, from two runs on one demo site. `[confirmed: brief §6, 2026-12-22]`
- Local accounts with hashed passwords; the first admin is created at setup. `[confirmed: brief §6, 2026-12-22]`
- Tracker keys stay in environment variables or a secret store, never in settings, logs, prompts or exports. `[confirmed: brief REQ-C8, 2026-12-22]`
- Items, pages and screenshots are sensitive: private storage, a retention limit, no personal data in logs or audit rows. `[confirmed: brief §6, 2026-12-22]` Retention beyond evidence: `[open]` Q9
- Written client approval and a data-processing agreement come before real project data. `[confirmed: brief §6, 2026-12-22]` Provider: `[open]` Q3
- Preferred stack is TypeScript, Node and React. `[confirmed: brief §6, 2026-12-22]` Accepted: `[confirmed: requester, Q6, 2026-12-23]`
- The organisation's UI standard applies. `[confirmed: brief §6, 2026-12-22]` WCAG 2.2 AA: `[confirmed: requester, Q7, 2026-12-23]`
