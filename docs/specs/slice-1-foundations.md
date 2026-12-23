# Spec and plan: finish slice 1 (Fastify API, two databases, migrations)

**Ticket:** none, ticket system undecided  **Author:** drafted by Claude, owned by the requester  **Risk tier:** 3 (migrations, public error format, CI)
**Spec approved by:** the requester, as code owner, 2026-12-23 ("Approve all")  **Plan approved by:** the requester, as code owner, 2026-12-23 ("Approve the plan")

## Goal
The API runs on Fastify and works the same on SQLite and PostgreSQL. Later slices can add tables and routes on a tested base.

## Out of scope
- Product tables, sign-in, roles and project access (slices 4 and 5)
- Any screen change
- Backups (Q21), network access and HTTPS (Q20), Docker packaging of the app
- Copying data from one database type to the other

## Decisions
1. **Packages:** `fastify`, `zod`, `@fastify/type-provider-zod`, `@fastify/swagger`, `openapi-types`, `kysely`, `pg`; for development `@types/pg`. SQLite uses Node's built-in module. The Zod plugin replaced `fastify-type-provider-zod` when the plan was approved: the Fastify team publishes it and NODE.md §5.4 names it.
2. **Database updates run only on request,** through `npm run db:migrate`. The API reports "not ready" until they are done.
3. **Tests need PostgreSQL,** so they need Docker locally. Without it they fail with instructions; they are never skipped.

## Acceptance criteria
Criteria 3 to 9 are tested on both databases.

| # | Criterion | Test |
|---|---|---|
| 1 | With a valid `DATABASE_URL` the API listens on `127.0.0.1` only | `test/server.test.ts` |
| 2 | A missing or invalid setting stops the start; the error names the setting, never its value | `src/config.test.ts`, `test/server.test.ts` |
| 3 | `/readyz` returns 200 when the database is reachable and up to date, otherwise 503 within 2 seconds | `src/shared/db/readiness.test.ts` |
| 4 | `/healthz` returns 200 whatever the database state | `src/shared/db/readiness.test.ts` |
| 5 | `db:migrate` applies everything to an empty database; a second run changes nothing | `src/shared/db/migrator.test.ts` |
| 6 | A migration that fails half-way leaves nothing behind and exits with an error | `src/shared/db/migrator.test.ts` |
| 7 | Two `db:migrate` commands at once apply each migration exactly once | `test/migrate-command.test.ts` |
| 8 | A missing or edited applied migration is refused | `src/shared/db/migrator.test.ts` |
| 9 | Ids, UTC times, true/false values and large whole numbers read back identically; the database refuses duplicates, broken links and over-long text | `src/shared/db/values.test.ts` |
| 10 | A missing SQLite file is never created, except by `db:migrate -- --create` | `src/shared/db/sqlite.test.ts`, `test/migrate-command.test.ts` |
| 11 | Unknown routes, invalid input and unexpected errors return RFC 9457 problem details with a request id and no internal details | `src/app.test.ts` |
| 12 | `openapi.json` matches the code | `test/openapi.test.ts` |
| 13 | On a stop signal, current requests finish, the database closes and the process exits within 10 seconds | `test/server.test.ts` |

## Edge cases and failures
| Case | Expected behaviour |
|---|---|
| Wrong or unknown fields | 422, listing every invalid field |
| Malformed JSON; body over 1 MB | 400; 413 |
| Database stops while running | `/readyz` returns 503, and recovers without a restart |
| Two SQLite writers | The second waits up to 5 seconds, then gets a clear error |
| SQLite file is read-only or not a database | The API doesn't start; the message names the cause |
| Whole number too large to read safely | An error, never a rounded value |
| PostgreSQL not running during tests | Tests fail with instructions |

## Design choices
- **Migrations are lists of SQL statements,** so each one has a checksum, stored in `migration_checksums`. Kysely alone does not notice an edited migration.
- **All pending migrations run in one transaction.** On SQLite we also take the write lock first, because Kysely has no lock there.
- **Forward only.** Recovery is restoring a backup or adding a corrective migration.
- **Error `type` is `about:blank`** until a problem needs its own address (API.md §3.2).

## Senior questions
**Pre-mortem:** a failed SQLite update left the database half-changed; a feature passed on SQLite but broke on PostgreSQL; a wrong path silently created an empty database. Criteria 6, 9 and 10 cover these.

| Question | Answer |
|---|---|
| Data | Handled: criterion 9 writes bad rows straight to the database. Growth and indexes: not applicable, no product tables |
| Concurrency and repeats | Handled: criteria 5 to 7 |
| Time and state | Handled: UTC everywhere; a migration is pending or applied. Expiry: not applicable |
| Trust | Handled: local address only, strict input checks, size limit, no secrets in logs. Rate limits and sign-in: deferred to slice 4, decided by a code owner |
| Failure and operation | Handled: logs carry the request id; readiness is tested with the database failing. Alerts: not applicable to a local install |
| Changing what exists | Handled: no other callers and no live data. Large-table safety: deferred to the first slice with real data, decided by a code owner |
| Time and dates | Handled: stored in UTC. Display time zone: not applicable, no screens |
| Scope and honesty | Assumed: PostgreSQL 18 and one machine. Not checked: Windows, Linux, speed at real volume |

## Checked by breaking it
On 2026-12-23 each guard below was broken on purpose in a temporary copy, and a test failed every time.

| Guard broken | Test file that failed |
|---|---|
| Lock before migrating (SQLite); creating a missing file; read-only check | `sqlite.test.ts` |
| Undo after a failed migration (SQLite); edited-migration check | `migrator.test.ts` |
| Waiting-migration check; 2-second limit; lost-connection handling | `readiness.test.ts` |
| Large-number check (PostgreSQL); text length; foreign keys (SQLite) | `values.test.ts` |
| Local address only; closing kept-open connections on stop | `server.test.ts` |
| Hidden error details; query string kept out of logs; body limit | `app.test.ts` |
| Setting values kept out of messages | `config.test.ts` |
| OpenAPI file matches the routes | `openapi.test.ts` |

## Known limits
- Node's SQLite pauses the whole API while it waits for another writer, for up to 5 seconds.
- There is no sign-in yet, so the API must not be opened to the network.

## Rollout and rollback
Run `db:migrate`, then start the API. To undo, revert the change and delete the empty development database.

## Open questions
- **Q1:** a second code owner should review the code before it merges. Q20 and Q21 don't block this slice.
