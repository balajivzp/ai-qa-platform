# Implementation plan: AI QA Platform, release 1

**Owner:** [open] Q1  **Status:** draft, not approved

## 1. Approach
- Prove the browser agent first, because a false PASS or an unwanted action would sink the product. `[inferred: brief §9 says it was tried on only one demo site]`
- Then build the thinnest full path, from pasted text to a report (slices 3 to 14), before adding any tracker. `[inferred: REQ-C2 allows use without a tracker]`
- Release 1 scope follows the suggested split. `[confirmed: brief §7, 2026-12-22]`; accepted `[confirmed: requester, Q7, 2026-12-23]`
- Only made-up data is used until the client approves the AI provider in writing. `[confirmed: brief §6, 2026-12-22]`; provider `[open]` Q3

## 2. Slices
- Slices, order and tiers are proposals. `[inferred: PRD scope and WORKFLOW.md §2]`
- Every tier 3 slice needs a code owner's approval before coding; names `[open]` Q1.
- Slice 1 has started: the starter apps, checks and CI files are in place. `[observed: apps/, .github/workflows/, 2026-12-23]` Fastify, both databases, migrations and their tests are built `[observed: apps/api/src]`, following `docs/specs/slice-1-foundations.md`; still to do: a code review by a second code owner and the first run on GitHub. No other slice has started. `[observed: absent, searched apps/ and docs/]`

| # | Slice | Outcome a user or test can see | PRD items | Tier | Depends on | Source |
|---|---|---|---|---|---|---|
| 1 | Foundations: repository, starter API and web app, CI checks, both databases | An empty app passes every check on SQLite and PostgreSQL | None | 3 | Q1 | `[inferred: enforce skill; CI is tier 3]` |
| 2 | Browser agent proof, thrown away afterwards | On a demo app we control: correct statuses, blocked hosts, a pause before sending, hidden instructions ignored; time and cost measured | 14, 23 | 3 | 1, Q3 | `[inferred: riskiest unknown]` |
| 3 | App layout and shared components | Every page state and status badge appears on the component page | None | 2 | 1 | `[inferred: ui.md]` |
| 4 | Sign-in, users, roles, audit log | The first admin is created once; every role is checked on the server | 21 | 3 | 3 | `[inferred: from REQ-20, brief §6]` |
| 5 | Clients, projects, members, environments | A non-member can't see or change a project (separation test); production can't be a target | 1, 35 | 3 | 4 | `[inferred: from REQ-1, Q2]` |
| 6 | Paste or upload a work item | Text, Markdown, PDF and CSV open in the common format | 3, 9 | 3 | 5 | `[inferred: from REQ-C2, REQ-2]` |
| 7 | AI gateway | Calls are fenced, checked, recorded and stopped by budgets; blocked until the project's client has approved | 23 | 3 | 5, Q3 | `[inferred: from rules 3 and 9]` |
| 8 | Requirement review | QA edits and confirms; any edit withdraws confirmation | 10 | 3 | 6, 7 | `[inferred: from REQ-3]` |
| 9 | Project knowledge, case generation, test data | Cases follow the fixed format, one requirement each, no duplicates; credential-like text is refused in project knowledge | 12, 19, 20 | 3 | 8 | `[inferred: from REQ-4, REQ-13, REQ-14]` |
| 10 | Case review, approval, traceability | An edit withdraws approval; uncovered requirements are flagged | 13 | 3 | 9 | `[inferred: from REQ-5]` |
| 11 | Status rules and evidence store | Tests prove no PASS without evidence; evidence links are private and can't run scripts | 16 | 3 | 10 | `[inferred: from REQ-8, rules 1, 2, 13]` |
| 12 | Safe browser run | Approved cases run; hosts are enforced; login walls and high-impact actions pause; each project has its own browser profile | 14, 15, 19, 23 | 3 | 2, 11 | `[inferred: from REQ-6, REQ-7, rules 6, 10, 11]` |
| 13 | Remaining run controls | Step, cancel, one agent question, budget stop and restart work | 15 | 3 | 12 | `[inferred: from REQ-7, REQ-8]` |
| 14 | Report and exports | A script-free report; CSV and Excel with formulas neutralised. **First full demo** | 17 | 3 | 12 | `[inferred: from REQ-9, rule 12]` |
| 15 | Connector framework and ClickUp | An item opens by key or link; limits are shown; an outage loses nothing | 2, 4 to 7, 9 | 3 | 6 | `[inferred: from REQ-C1, C4 to C8; ClickUp is certain]` |
| 16 | Jira connector | It works with no change outside the connector; build time is measured | 2, 4 | 3 | 15 | `[inferred: tests REQ-C4 and the one-week target]` |
| 17 | Write-back | Preview, then click; a re-sync updates the same comment | 8 | 3 | 10, 15 | `[inferred: from REQ-C9]` |
| 18 | Attachment reading | Images, PDFs and video frames feed the review; unread files are listed | 11 | 3 | 8 | `[inferred: from REQ-15]` |
| 19 | Prompt management and evaluation | A failing generation prompt can't go live; old versions can be restored | 18 | 3 | 9, Q4 | `[inferred: from REQ-10]` |
| 20 | Retention and settings | Evidence past its age is removed and the report still opens | 22 | 3 | 14 | `[inferred: from REQ-21]` |
| 21 | Release check | Audited sample has no false PASS; accessibility, restore and penetration tests done; setup guide tried | All | 3 | 1 to 20, Q13 | `[inferred: from brief §7, SECURITY.md §9.8]` |

- **Can run side by side:** slice 15 can start after slice 6, while 7 to 14 continue. `[inferred: dependencies above]`
- **Before real work items:** slice 19 must be finished and client approval recorded. `[inferred: from REQ-10, brief §6]`
- **Second release:** generic and remaining connectors, failure analysis, library, value retry, dashboard. `[confirmed: brief §7, 2026-12-22]`
- **Later:** automation, labels, schedules, hosting, single sign-on, exports, notifications. `[confirmed: brief §7, 2026-12-22]`

## 3. Foundations
All part of slice 1 unless noted. `[inferred: enforce skill]`
- [x] `CLAUDE.md` through `/orgdna:init-project` `[observed: CLAUDE.md]`
- [x] First commit `[observed: git log, f4fd365]`
- [x] GitHub remote `[observed: git remote]`
- [ ] Code owners file `[observed: absent, checked project root and .github/]`
- [x] Fastify API, both databases, migrations and tests on both `[observed: apps/api/src]`
- [x] Lint, types, tests at 80% and build pass locally `[observed: package.json]`
- [ ] The same checks pass on GitHub for slice 1 `[observed: absent, no CI run for its branch, 2026-12-23]`
- [ ] Tier 3 security checks and secret scan: files added `[observed: .github/workflows/security.yml, secret-scan.yml]`, clean in a local run `[observed: local scan run, 2026-12-23]`; also run on GitHub `[observed: gh run list, 2026-12-23]`, not for slice 1 yet
- [ ] Dependency test that keeps connectors, AI and browser code out of the core `[inferred: trd.md §2]`
- [ ] UI check, turned on in slice 3 `[inferred: enforce skill]`
- [ ] Smoke test against the local app `[inferred: SECURITY.md §9.8; there is no staging in release 1]`

## 4. Risks and unknowns
| Risk | Effect | Mitigation | Owner | Source |
|---|---|---|---|---|
| The agent is unreliable on real applications | False or inconclusive results | Slice 2 first; stop and rethink if it fails | `[open]` Q1 | `[inferred: brief §9]` |
| Hidden instructions steer the agent | Unwanted actions | Checks in code, allowed hosts, lead confirmation | `[open]` Q1 | `[inferred: rules 3 and 11]` |
| Too many confirmation pauses | The time saving is lost | Count pauses in slice 2, then tune the policy | `[open]` Q1 | `[inferred: trd.md §2]` |
| One client's data reaches another | Loss of trust, breach of contract | Separation test on every route from slice 5 on | `[open]` Q1 | `[inferred: follows Q2]` |
| All clients share one browser slot | A paused run blocks everyone | Waiting limit (`[open]` Q10); measure waiting time | `[open]` Q1 | `[inferred: follows Q2]` |
| No code owners | Nearly everything waits | Name at least two before slice 1 | `[open]` Q1 | `[inferred: WORKFLOW.md §2]` |
| No sample tickets | No generation prompt can go live | Start collecting them now | `[open]` Q4 | `[inferred: REQ-10]` |
| Client approval is late | No real data can be used | Request it during slice 1 | `[open]` Q3 | `[inferred: brief §6]` |
| Two databases differ | Bugs on only one of them | Run data tests on both | `[open]` Q1 | `[inferred: trd.md §6]` |
| Cost above $0.30 per case | Budgets stop runs early | Measure in slice 2 | `[open]` Q1 | `[inferred: figure comes from two runs]` |
| No manual baseline | The 40% target can't be judged | Time the first three real work items | `[open]` Q1 | `[inferred: brief §8.9]` |

## 5. Definition of done
- The slice's spec was approved first, and each of its acceptance lines has a test. `[inferred: WORKFLOW.md]`
- Format, lint, types, tests and build pass, with nothing skipped or weakened. `[inferred: CHEATSHEET.md]`
- The matching files in `docs/` are updated in the same change. `[inferred: analyze skill step 8]`
- A code owner has reviewed every tier 3 change. `[inferred: WORKFLOW.md §2]`
