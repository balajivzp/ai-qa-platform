# Open questions and decisions: AI QA Platform

Every `[open]` tag in docs/ points here. Answer in the row, then change the tag in the source document to `[confirmed: name, date]`.

Questions 1 to 7 were asked on 2026-12-23. The requester accepted the recommendations for Q5, Q6 and Q7 on 2026-12-23. Q2 and Q22 were answered on 2026-12-23. Q1, Q3 and Q4 are unanswered, so their "If no answer" column applies for now. Once Q1 names the owner, the owner should check the answers given so far.

"Brief" is `requirements.md`, dated 2026-12-22. Recommendations are proposals, not decisions.

## Round 1: blocking

| # | Blocking? | Question | Why it matters | Recommended answer | If no answer | Asked of | Asked on | Answer | Answered on | Document to update |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | yes | Who owns the product and signs off, and who are the code owners for tier 3 changes? (brief §8.4, §8.10) | Sign-in, roles and personal data need a code owner's approval before coding | One named owner and at least two code owners, so nobody reviews their own change | Documents stay drafts; tier 3 work cannot start | Requester | 2026-12-23 | Partly: the requester is a code owner and approved the slice 1 setup on 2026-12-23. The owner and a second code owner are still to be named | | prd.md, trd.md |
| Q2 | yes | Internal tool, shared by several client projects, or a service we sell? (brief §8.2) | Everyone sees every project, which would expose one client's data to another client's team | Internal, with a separate installation per client | Designed for that; sharing needs per-project access first | Product owner | 2026-12-23 | Shared by several client projects (requester). Differs from the recommendation; per-project access approved and applied the same day | 2026-12-23 | prd.md, trd.md, app-flow.md, security.md, data-model.md, ui.md, plan.md, glossary.md |
| Q3 | yes | Which AI provider and access method in production? (brief §8.3) | Customer data goes there; it affects cost and the client's written approval | A provider the client approves and signs a data-processing agreement with, through a company API account | Provider stays replaceable; only made-up data is used | Product owner, client | 2026-12-23 | | | prd.md §6, trd.md, security.md |
| Q4 | yes | Who supplies the real sample tickets for the evaluation set? (brief §8.4) | Without them no generation prompt can go live (REQ-10) | A named QA lead supplies about 10 varied tickets with personal and client data removed | Placeholders are used; no prompt counts as evaluated | Product owner | 2026-12-23 | | | plan.md |
| Q5 | yes | Which connectors, if any, join paste/upload, Jira and ClickUp in the first release? (brief §8.1) | Each one adds build and test work | None; two trackers are enough to prove the design is not tied to one | Only those three are built | Product owner | 2026-12-23 | As recommended: only paste/upload, Jira and ClickUp (requester) | 2026-12-23 | prd.md §2 |
| Q6 | yes | Is the preferred stack (TypeScript, Node, React) accepted? (brief §8.11) | The technical design depends on it | Yes; the earlier version used it | Drafted with it, marked unconfirmed | Product owner, tech lead | 2026-12-23 | As recommended: accepted (requester) | 2026-12-23 | prd.md §6, trd.md §1, ui.md |
| Q7 | yes | Are the targets, starting values and release split in brief §7 right? (brief §8.9) | They set budgets, retention and scope | Accept all; measure the 40% baseline on the first three real work items; judge the 70% automation target only when automation ships | Used as changeable defaults, marked unconfirmed | Product owner | 2026-12-23 | As recommended: all accepted; 40% baseline from the first three real work items; 70% judged when automation ships (requester) | 2026-12-23 | prd.md §1, §2, §4, §6, trd.md §4, security.md §1, plan.md |
| Q22 | yes | Will clients' own staff sign in, or only our teams? | Client staff need access from outside the office, which makes the platform internet-facing, while release 1 is planned for one local machine | Only our teams in release 1; clients receive reports | Designed for our teams only | Product owner | 2026-12-23 | As recommended: only our teams in release 1; clients receive reports (requester) | 2026-12-23 | prd.md §3, §4, security.md §3, plan.md |

## Round 2: not blocking the documents

| # | Blocking? | Question | Why it matters | Recommended answer | If no answer | Asked of | Asked on | Answer | Answered on | Document to update |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Q8 | no | Where is the earlier version's code? (brief §9) | It shows how the rules were implemented before | Give a readable folder path; it is read only as evidence | Designed from the brief alone | Requester | | | | trd.md |
| Q9 | no | How long are work items, cases, audit rows and downloaded reports kept? | The brief asks for a retention limit on all sensitive data but gives one only for evidence; a report embeds screenshots, so a downloaded copy outlives the purge | Items and cases until an admin deletes the project; audit rows one year; stored reports purged with their evidence; downloads carry a "contains sensitive data" notice | The recommendation is built and marked deferred | Product owner, client | | | | prd.md §6, security.md §1 |
| Q10 | no | How long does a run wait if no lead is available to confirm a high-impact action? | A paused run holds the only browser slot | Wait up to 30 minutes, then mark the case BLOCKED and continue | The recommendation is built and marked deferred | Product owner | | | | prd.md §4, app-flow.md |
| Q11 | no | May a lead approve cases they wrote or edited? | Self-approval weakens the human check | Allow it, but record it in the audit log and show it on the report | The recommendation is built and marked deferred | Product owner | | | | prd.md §4, security.md |
| Q12 | no | What stops a run when the AI price is unknown, and what happens at the per-case limit? | A money budget cannot stop an "unpriced" run; the brief says only run and day budgets stop a run | Add a usage (token) limit that always applies; at the per-case limit the case becomes INCONCLUSIVE and the run continues | The recommendation is built and marked deferred | Product owner | | | | prd.md §4, trd.md |
| Q13 | no | Is a non-production environment available for every application? (brief §8.7) | Production can never be tested, so an application without one cannot be run | Require one before a project is added | Such projects can draft cases but not run them | Product owner | | | | prd.md §2 |
| Q14 | no | Do the applications under test use single sign-on or MFA? (brief §8.6) | It decides how often a person must take over a run | Assume yes; the pause-and-hand-over rule covers it | Handover is built for all login walls | Product owner | | | | app-flow.md |
| Q20 | no | Will people use the platform from their own computers, or only on the machine it runs on? | A lead must confirm actions while a run waits; network access needs encrypted connections | Office network access with HTTPS, never the public internet | It works only on its own machine, so a lead has to go to it | Product owner | 2026-12-23 | | | security.md, trd.md |
| Q21 | no | How much work can be lost if the machine fails? | One machine holds every case, approval and result | Automatic daily backup to an encrypted location, under the same retention limits; at most one day is lost | The setup guide explains manual backups and the risk is recorded | Product owner | 2026-12-23 | | | trd.md §4 |
| Q23 | no | When a client leaves, what happens to their data? | They may ask for a copy or proof of deletion, and backups hold their data too | An admin exports it, then deletes the client's projects and files within 30 days; backups expire on their normal schedule | The recommendation is built and marked deferred | Product owner, client | 2026-12-23 | | | security.md §5, data-model.md §3 |

## Round 3: later

| # | Blocking? | Question | Why it matters | Recommended answer | If no answer | Asked of | Asked on | Answer | Answered on | Document to update |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Q15 | no | How long does a login last, and is there a lockout after failed attempts? | Too long exposes private data on a shared machine; too short interrupts runs | 12 hours, ended by logout, password change or removal; slow down after 5 failed attempts | The recommendation is built and marked deferred | Product owner | | | | security.md §3 |
| Q16 | no | Is the optional Viewer role in the first release? | Adding a role later touches every permission check | Yes, reports only; dashboards come in the second release | The recommendation is built and marked deferred | Product owner | | | | prd.md §1 |
| Q17 | no | Can a case that has results be deleted during review in the first release? | The brief forbids it for the library (second release) but not for review (REQ-5) | No; archive it instead, so reports stay complete | The recommendation is built and marked deferred | Product owner | | | | prd.md §2, data-model.md |
| Q18 | no | Do teams use Xray, Zephyr or TestRail? (brief §8.5) | It decides which export comes first, later | Decide when exports are scheduled | No export is built | Product owner | | | | prd.md §2 |
| Q19 | no | Are mobile apps and API-only testing wanted later? (brief §8.8) | It affects how general the executor plug-in must be | Not planned; the executor stays replaceable | Treated as out of scope | Product owner | | | | prd.md §3 |

Topics of `core/QUESTIONS-BY-TOPIC.md` that applied: money and quantities (AI spend); repeats and retries; login and roles; personal and sensitive data; lists and large data; time and dates; background jobs; files and uploads; calling another system. Not applicable now: reservations and holds, webhooks into the platform, changing what already exists.

Decisions that change the design become an ADR (`templates/ADR.md`).

## Review points

- The earlier version's code was not read; no path was given (Q8).
- `prd.md`, `glossary.md`, `trd.md`, `app-flow.md`, `security.md`, `data-model.md`, `ui.md` and `plan.md` were approved for writing on 2026-12-23. That is not a sign-off: all still hold `[inferred]` or `[open]` lines.
- Please check: cases keep their approval when their requirement review changes, and are only marked "requirement changed" (app-flow.md §4). The brief does not say.
- Please check: any browser action the policy cannot classify also needs a lead's confirmation (trd.md §2). This is safer but adds pauses.
- Please check: admins reach every project, and opening one they are not a member of is audited (security.md §3). The requester approved per-project access; this detail is a proposal.
- Please check: prompts are shared by all clients, so a lead's prompt change affects every client.
- Please check: the 21 slices in plan.md have not been checked for size by a developer.
- Runbook: not written, because release 1 runs locally and is not deployed.
- `CLAUDE.md` still has undecided lines: the AI policy for building this project, and the ticket system. GitHub is assumed as the git host.
- The project folder is a git repository with no commits and no remote (checked with `git log` and `git remote`, 2026-12-23), so these documents are not under version control yet.
- Nothing has been run. The speed and cost figures are the brief's, from two runs on one demo site.
- Contradiction handled: the brief says "users with access to the project" (REQ-6, rule 13) and "everyone sees every project" (§6). Settled by Q2: people see only the projects they are members of.
- Contradiction handled: the brief calls REQ-18 "second stage" in §4 and "Later" in §7. The PRD follows §7, accepted in Q7.
