# Data model: AI QA Platform

**Database:** SQLite and PostgreSQL `[confirmed: brief §6, 2026-12-22]`; PostgreSQL 18 `[observed: compose.yaml]` and the SQLite built into Node.js 26 `[observed: apps/api/src/shared/db/sqlite.ts]`  **Last reviewed:** not yet reviewed

## 1. Entities
Main tables only. `[inferred: proposed from the brief]` The only table so far is `migration_checksums`, which records what each applied migration contained. `[observed: apps/api/src/shared/db/migrations/0001-migration-checksums.ts]`

```mermaid
erDiagram
  CLIENT ||--o{ PROJECT : owns
  CLIENT ||--o{ CONNECTION : owns
  PROJECT ||--o{ PROJECT_MEMBER : has
  CONNECTION |o--o{ PROJECT : "used by"
  PROJECT ||--o{ ENVIRONMENT : has
  PROJECT ||--o{ WORK_ITEM : has
  WORK_ITEM ||--o{ ATTACHMENT : has
  WORK_ITEM ||--o| REQUIREMENT_REVIEW : has
  REQUIREMENT_REVIEW ||--o{ REQUIREMENT : lists
  REQUIREMENT ||--o{ TEST_CASE : "covered by"
  TEST_CASE ||--o{ CASE_VERSION : has
  ENVIRONMENT ||--o{ RUN : "target of"
  RUN ||--o{ CASE_RESULT : has
  CASE_VERSION ||--o{ CASE_RESULT : "executed as"
  CASE_RESULT ||--o{ ASSERTION : has
  CASE_RESULT ||--o{ EVIDENCE : has
  RUN ||--o{ RUN_INTERVENTION : "paused by"
  PROMPT ||--o{ PROMPT_VERSION : has
  PROMPT_VERSION ||--o{ AI_CALL : used
```

## 2. Tables
- Every table has an `id` primary key, and required columns are NOT NULL. `[inferred: DATABASE.md §2.2, §3.1]`
- Every foreign key is indexed. `[inferred: DATABASE.md §3.2]`
- `project_id` separates clients' data. It is required on every table below except `users`, `sessions`, `clients`, `connections`, `prompts`, `prompt_versions`, `evaluation_runs` and `settings`; it is optional on `ai_calls` and `audit_events`, which also record work outside a project. `[inferred: follows Q2]`
- Links between project-owned tables include `project_id`, so the database refuses a link across projects. `[inferred: MULTI-TENANCY.md §2.3]`

| Table | Purpose | Main constraints and indexes | Personal data | Source |
|---|---|---|---|---|
| `users` | Accounts and roles | Unique login name; role in a fixed list | Yes | `[inferred: from brief §6]` |
| `sessions` | Active logins | Unique token hash; index on expiry | Yes | `[inferred: from security.md §3]` |
| `clients` | Clients and their recorded AI approval | Unique name; approver and date set together | No | `[inferred: follows Q2]` |
| `project_members` | Who may reach a project | Unique user per project; index on user | User id only | `[inferred: follows Q2]` |
| `connections` | Configured trackers | One client; unique name per client; holds the secret's name, never its value | No | `[inferred: from REQ-C5, C8]` |
| `projects` | Projects | One client; unique name per client; connection optional and from the same client | No | `[inferred: from REQ-1, C2, brief §6]` |
| `environments` | Test targets | Unique name per project; kind in a fixed list | No | `[inferred: from REQ-1]` |
| `environment_hosts` | Allowed and extra hosts | Unique host per environment and type | No | `[inferred: from REQ-1]` |
| `project_knowledge` | Application map | One per project | Possible | `[inferred: from REQ-14]` |
| `work_items` | Items in the common format | Unique project, connection and key, when a connection exists; index on project and date | Yes | `[inferred: from REQ-2]` |
| `work_item_comments` | Author, date, text | Unique source id per item | Yes | `[inferred: from REQ-2]` |
| `work_item_links` | Linked items | Unique pair and type | Possible | `[inferred: from REQ-2]` |
| `attachments` | File details and read outcome | Size at least 0; read status in a fixed list | Yes | `[inferred: from REQ-15]` |
| `requirement_reviews` | Summary, notes, state | One per item; confirmer and time set together | Possible | `[inferred: from REQ-3]` |
| `requirements` | Numbered requirements and source | Unique number per review | Possible | `[inferred: from REQ-3]` |
| `review_questions` | Questions and answers | Unique position 1 to 5 per review | Possible | `[inferred: from REQ-3]` |
| `test_cases` | A case's identity and state | One requirement; archived date | No | `[inferred: from REQ-4]` |
| `case_versions` | Full content of each version | Unique version number per case; approver and time set together | Possible | `[inferred: from REQ-5]` |
| `case_comments` | Review comments | Index on case and date | Possible | `[inferred: from REQ-5]` |
| `write_backs` | Posted comment's remote id | One per work item | No | `[inferred: from REQ-C9]` |
| `runs` | State, limits, starter | One active run per machine (partial unique index) | No | `[inferred: from REQ-6, rule 10]` |
| `case_results` | Status, reason, duration, unverified parts, deviations | Unique case version per run; one of six statuses | Possible | `[inferred: from REQ-6, REQ-8]` |
| `assertions` | Expected, observed, passed | Unique position per result | Possible | `[inferred: from REQ-6]` |
| `evidence` | Screenshot and trace details | Type in a fixed list; index on date for purging | Yes | `[inferred: from REQ-6, REQ-21]` |
| `run_interventions` | Logins, confirmations, agent questions | Type and outcome in fixed lists | Possible | `[inferred: from REQ-7, rule 11]` |
| `run_data_values` | Placeholder values for a run | Unique placeholder per run | No, generated | `[inferred: from REQ-13]` |
| `prompts`, `prompt_versions` | Managed prompts | One active version per prompt; unique version number | No | `[inferred: from REQ-10]` |
| `evaluation_runs` | Scores per prompt version | Index on prompt version | No, samples are cleaned | `[inferred: from REQ-10]` |
| `ai_calls` | Model, prompt version, usage, cost | Usage at least 0; empty cost means "unpriced"; index on user and date | No | `[inferred: from rule 9]` |
| `settings` | Limits, retention, screenshots | Unique name | No | `[inferred: from brief §7]` |
| `audit_events` | Who, what, when, ids, counts | Append-only; index on date | User id only | `[inferred: from REQ-20]` |

## 3. Rules
- **Ids:** UUIDv7 stored as text on both databases. `[inferred: portable and not guessable in sequence]`
- **Times:** UTC to the millisecond; `timestamptz(3)` on PostgreSQL, ISO 8601 text on SQLite. `[observed: apps/api/src/shared/db/columns.ts]`
- **Money:** whole millionths of a US dollar, because one AI call can cost less than a cent. `[inferred: DATABASE.md §2.3; budgets in brief §7 are in US$]`
- **Price used:** saved with each AI call, so later price changes don't alter history. `[inferred: implements rule 9]`
- **Approval:** belongs to one case version; an edit creates a new, unapproved version. `[inferred: implements REQ-5]`
- **History:** case versions with results, finished results and audit rows are never edited. `[inferred: keeps reports truthful]`
- **Deleting a case:** a case with results is archived, not deleted. `[open]` Q17
- **Deleting users:** the account is deactivated, so approvals keep their author. `[inferred: supports REQ-20]`
- **A client leaving:** `[open]` Q23
- **Evidence purge:** the file is deleted and its row is marked purged. `[inferred: implements REQ-21]` Other data: `[open]` Q9
- **Files:** stored outside the database under generated names, in a folder per project. `[inferred: QUESTIONS-BY-TOPIC.md §10]`
- **Text:** every free-text column has a maximum length. `[inferred: DATABASE.md §2.6]`
- **Deferred tables:** suites, tags, failure analysis and labels wait for their release. `[inferred: brief §7 release split]`

## 4. Migrations
- One set of migrations through Kysely, tested on both databases `[observed: apps/api/src/shared/db/migrator.test.ts]`; not run in CI yet `[observed: absent, no CI run for the slice 1 branch, 2026-12-23]`
- All pending migrations apply or none do; an edited or missing applied migration is refused. `[observed: apps/api/src/shared/db/migrator.ts]`
- They run only through `npm run db:migrate`. `[confirmed: requester, slice 1 spec, 2026-12-23]`
- Every schema change is tier 3. `[inferred: DATABASE.md §1.3]`
- A backup is taken before each upgrade. After a failure, restore it or apply a corrected migration. `[inferred: single local installation]`
- Regular backups and restore tests: `[open]` Q21

## 5. Gaps
Rules the database can't enforce on its own. All need code and a named test. `[inferred: they span several tables]`

| Finding | Evidence | Ticket |
|---|---|---|
| PASS needs passing assertions, nothing unverified and browser use | `[confirmed: brief rule 1, 2026-12-22]` | None yet `[observed: absent, no tracker for this project]` |
| Only approved versions may run | `[confirmed: brief REQ-6, 2026-12-22]` | None yet `[observed: absent, no tracker for this project]` |
| A run's environment must not be production | `[confirmed: brief REQ-1, 2026-12-22]` | None yet `[observed: absent, no tracker for this project]` |
| A generation prompt needs a passing evaluation before activation | `[confirmed: brief REQ-10, 2026-12-22]` | None yet `[observed: absent, no tracker for this project]` |
| Approver and confirmer must have been a lead at the time | `[confirmed: brief §2, rule 11, 2026-12-22]` | None yet `[observed: absent, no tracker for this project]` |
