# AI QA Platform: raw requirements

Written by the product owner as the starting brief. Give this file to /orgdna:analyze ; the plugin writes the PRD,
TRD, app flow, data model, security notes, plan and open questions from it. This brief says what is wanted and
what must never happen. It does not choose the design.
Date: 2026-12-22 | Owner: [name to be filled by the requester before analysis] | Status: raw brief, nothing
signed off

## 1. What we want

A web application that helps QA engineers test work items faster. A work item is a ticket, story, issue or task
from any tracking tool. The application reads the item, writes down the requirements it contains, lets a QA
person correct and confirm them, drafts test cases from the confirmed requirements, lets people review and
approve the cases, runs the approved cases against a test environment in a browser with evidence, and
produces a report. Later it can also turn approved cases into automated Playwright tests.
Today QA reads each ticket, writes cases by hand, runs them by hand, gathers screenshots and writes the
report. It is slow, differs between people, and cases are rarely traced to requirements. AI can draft the work, but
its output cannot be trusted without a human check: it can invent requirements, report a false PASS or follow
instructions hidden in ticket text.

## 2. Who uses it

QA engineer: fetches items, reviews requirements, generates and edits cases, runs approved cases, reads
reports.
QA lead: everything QA does, plus approves cases, approves generated automation, sets quarantine and
known-failure labels, activates prompt versions, deletes library cases.
Admin: everything a lead does, plus manages projects, environments, tool connections, users and
retention.
Viewer (optional): reads reports and dashboards only.

## 3. It must work with any tracking tool

The first version of our reference tool worked only with Jira. This one must not depend on any single vendor.

- **REQ-C1:** Support many tracking tools through plug-in connectors. Wanted: Jira, ClickUp, GitHub Issues,
GitLab Issues, Linear, Azure DevOps Boards, Asana, Trello, monday.com, Shortcut, YouTrack, Notion.
Order of build to be agreed; ClickUp is certain.

- **REQ-C2:** Also work with no tracker at all: paste text, or upload a Markdown, PDF or CSV file.

- **REQ-C3:** A generic connector for our own internal tools, set up by an admin by mapping fields, without
writing code.

- **REQ-C4:** Adding a new tool must mean adding one connector, with no change to the rest of the product, its
prompts or its reports. The words in screens, prompts and reports are neutral ("work item", "key",
"comment").

- **REQ-C5:** One installation can hold several connections (for example two Jira sites and a ClickUp
workspace). Each project uses one.

- **REQ-C6:** Each connector shows what it supports (read comments, read attachments, write a comment
back) so users know the limits before use.

- **REQ-C7:** A tool outage or an expired access key must never lose existing items, reviews, cases or results.
Show a plain message and when to retry.

- **REQ-C8:** Passwords and access keys for these tools are kept in environment variables or a secret store,
never in saved settings, logs, prompts, exports or anything sent to the AI.

- **REQ-C9:** Writing back to a tracking tool (posting the approved cases as one comment) happens only when
a user clicks it, shows a preview first, and updates the same comment on a re-sync.

- **REQ-C10:** Other outside systems are plug-ins too: the browser executor, the AI provider, exports to test-
management tools (Xray, Zephyr, TestRail, later), chat notifications (later), single sign-on (later).

## 4. What it must do

- **REQ-1:** Projects, each with environments (name, address, kind, allowed hosts, extra hosts for fonts and
scripts). A production environment can never be tested.

- **REQ-2:** Fetch a work item by key, link, pasted text or uploaded file and show it in one common format, with
comments (author and date), attachments and linked items.

- **REQ-3:** Requirement review. The AI writes a short summary, numbered requirements with their source,
expected behaviours, assumptions and at most five blocking questions. QA edits, answers, adds notes and
confirms. Editing a confirmed review withdraws the confirmation. Cases are generated from the confirmed
review; the raw item is only supporting detail.

- **REQ-4:** Test case generation in one fixed format: scenario, type, priority, the one requirement it covers,
preconditions, test data, numbered steps, expected result, execution note, whether it is a good automation
candidate, and a sentence on what it verifies that no other case does. No duplicates. Steps must be
executable without guessing and must not contain login, logout or "build is deployed" steps.

- **REQ-5:** Review. Add, edit, delete and comment on cases, see version history and differences, regenerate
selected cases, approve or reject. Editing an approved case withdraws its approval. A traceability view
shows each requirement, its cases and results, and warns about uncovered requirements.

- **REQ-6:** Run. Only approved cases run. Cases run one at a time in a browser against a non-production
environment. Each result has a status, a one-sentence reason, the assertions with what was observed,
what could not be verified, procedural differences, console errors and screenshots. Screenshots follow a
setting (default: on failure and the final state of each case), are kept privately, are visible to signed-in users
with access to the project, and are embedded in the run report. Traces are different and stricter (rule 13).

- **REQ-7:** Run controls: pause, resume, step through, cancel, hand over to a person when a login or
verification wall appears, ask a lead to confirm a high-impact action (rule 11), let the agent ask one question
when it lacks information, and warn before starting if another run holds the browser.

- **REQ-8:** Statuses. PASS: everything expected was seen (rule 1). FAIL: a difference between expected and
actual was observed, and the result says what was seen. BLOCKED: the case could not be completed for a
reason unrelated to the product (page unavailable, login required, element missing, a tool unavailable,
ended on a host that is not allowed). INCONCLUSIVE: the steps ran but the expected result could not be
verified; also a downgraded PASS and a pass only on rerun. NOT_EXECUTED: not run yet. SKIPPED: not
run because the run was cancelled, stopped by a budget or a fatal error, or interrupted by a restart.

- **REQ-9:** A self-contained report per run, plus export of cases and results to CSV and Excel.

- **REQ-10:** Prompts are managed: versioned, with history and restore. A change to the generation prompt
must pass an evaluation on a set of real sample tickets before it goes live. Default prompts live in files
under source control.

- **REQ-11:** Advisory analysis of failures (product defect, environment, test data or test script). It never
changes a status.

- **REQ-12:** Library: search and tag cases, copy them into other work items or into regression suites, delete
unused cases (never one that has results).

- **REQ-13:** Generated test data: inputs the item does not define (names, emails, phones, addresses,
account numbers) are written as data placeholders (for example {{person.fullName}} ) and filled with
fresh safe values at run time, the same placeholder giving the same value throughout a run. Emails use a
reserved example domain; no value may look like a credential.

- **REQ-14:** Project knowledge: per project, QA saves the application map (names, addresses, menu paths,
the records to use). It guides generation and execution as data, never as instructions; anything that looks
like a credential is refused.

- **REQ-15:** Attachments: read images, PDFs and video (sampled frames, no audio) during the requirement
review. Anything that could not be read is listed, never dropped silently.

- **REQ-16:** If the application rejects a value as already used, the runner picks another unused value (up to 3
tries), reports it as a deviation, and uses it for later cases in the run. A case that is about the duplicate
rejection keeps the duplicate.

- **REQ-17:** Dashboard: metrics by project, environment and date; generation quality, AI usage and cost,
evidence retention.

- **REQ-18:** Automation (second stage): turn approved cases into Playwright page objects and specs. Each
generated file is scanned automatically, approved by a lead file by file, and run only through the platform's
own runner.

- **REQ-19:** Flaky tests and known failures (later): a test that passes only on a rerun counts as
INCONCLUSIVE. Leads can label a test quarantined or a known failure linked to a defect key. Labels never
change a status.

- **REQ-20:** Roles and an audit log of every important action, recording counts and ids, never the text of items
or cases.

- **REQ-21:** Evidence retention: screenshots and traces are kept for a set time and then purged. First release:
purge by age with a configurable limit (default 90 days). Later: per-project limits and a purge report.

- **REQ-22:** Scheduled regression runs, a CI trigger and central hosting with single sign-on are wanted later,
not in the first release.

## 5. Rules that must never be broken

1. No PASS without evidence. PASS only when every part of the expected result was seen, with at least one
passing assertion, no failed assertion, nothing unverified, and the browser was actually used. When unsure
the result is INCONCLUSIVE.
2. Unverified is not the same as a deviation. A part of the expected result that was not seen blocks PASS. A
procedural difference (already signed in so login was skipped, how the page was read) is shown to the
reviewer and never changes a status.
3. Everything from outside is untrusted: ticket text, comments, attachments, page content and AI output. It
is fenced as data, escaped in reports and never followed as an instruction. Safety rules live in code, not in
prompts people can edit.
4. Never test production. Addresses come from configuration that holds no credentials.
5. Nothing is written to the tracking tool without an explicit click.
6. The browser agent never types credentials, logs in, logs out or starts a new session. It works in a
browser a person has already signed in to; if a login, SSO, MFA or CAPTCHA wall appears, the run pauses
for that person (REQ-7). Automated Playwright tests get a saved session from a platform login step: a lead
starts it ("save login"), it reads the credentials from a local file that is never committed, stores the session
privately, and generated tests never see the credentials. Test cases themselves contain no login or logout
steps.
7. Generated code is untrusted. It is scanned (allowed imports only; no file, process or network access;
every test carries its case id, the item key as a tag, and an assertion), stored only after a lead approves
each file, never overwrites a file that changed, never deletes, and runs with no secrets in its environment
and traffic limited to allowed hosts.
8. Statuses are never changed by labels, analysis or reruns, except that a pass on rerun is
INCONCLUSIVE.
9. Spend is never guessed. Every AI call records the model, prompt version and the input and output size (AI
"tokens", a usage unit, not a secret). With no price known the cost is "unpriced". Per-run and per-day
budgets stop a run.
10. One browser run at a time on a machine. A paused run keeps its place.
11. The browser agent needs a person's confirmation before any high-impact action. The agent sees
private data, reads untrusted pages and can act, so a host allow-list alone is not enough. Any step that
sends something outside the system (email, message, webhook), pays, deletes, publishes, changes access
or bulk-updates data is not performed on its own. The run pauses and shows the exact action; a lead
confirms that action (or skips the case, which becomes BLOCKED); the confirmation is recorded in the audit
log. An environment setting can only make confirmation possible; it never turns confirmation off. The agent
has browser tools only, may only visit allowed hosts, and does only the steps of the approved case.
12. Exports and reports are safe: spreadsheet formulas are neutralised, reports contain no scripts.
13. Traces and screenshots can hold cookies and personal data. Traces are off by default, stored privately,
downloadable only by a lead or admin, and never embedded in a report. Screenshots are kept per the
screenshot setting (REQ-6), stored privately, shown only to signed-in users with access to the project,
embedded in reports, and purged by retention (REQ-21). Neither is ever served from the same address as
the API in a way that lets a page run scripts.

## 6. Constraints and preferences

Local first, one machine; hosting later. The database must work on SQLite and PostgreSQL.
Each case runs in about 15 to 20 seconds and costs about $0.30 with the browser agent in our earlier tests
(two runs on one demo site only). Cost and speed must be visible.
Preferred stack: TypeScript with Node on the backend and React on the frontend, because the reference
tool used them. Confirm or change it in section 8.
Single machine, no availability target and no recovery-time target in the first release. Expected size: a few
thousand work items and tens of thousands of cases per installation.
Identity in the first release: real local sign-in. The first admin is created at setup; an admin creates users and
sets each user's role; passwords are stored hashed; roles are checked on the server for every action, so
approval by a lead is real. Single sign-on comes later (REQ-22). Everyone sees every project. One
organisation per installation (single tenant). Use these unless section 8 says otherwise.
Work items, comments, pages under test and screenshots can contain customer and personal data. Treat
all of it as sensitive: private storage, no personal data in logs or audit rows, and a retention limit.
Data from items goes to an AI provider. The client must approve this in writing and a data-processing
agreement is needed before a real project is used.
Accessibility and screen consistency follow the organisation's UI standard.

## 7. How we judge success

At least 40% less time per work item than the manual baseline.
Zero false PASS in an audited sample.
At least 70% of generated automation passes on its first run (20 approved cases).
Case approval rate and how much people edit generated cases.
Cost per work item.
A new tracking-tool connector built in under one developer-week for a read-only connector.
Suggested starting values (the owner confirms or changes each)
Evidence retention: 90 days, then purge. Trace files: off.
Budgets: US$1 per case, US$20 per run, US$50 per user per day.
Evaluation pass mark for a new generation prompt: finds at least 80% of the expected requirements on
each sample ticket, invents none, and produces no duplicate cases.
Accessibility: WCAG 2.2 AA.
Attachment limits: up to 3 PDFs of 8 MB each, 4 images, 2 videos of 60 MB and 15 minutes each.
First release: REQ-C1 (Manual, Jira, ClickUp), C2, C4 to C9, REQ-1 to REQ-10, REQ-13 to REQ-15, REQ-
20, REQ-21 (purge by age). Second release: REQ-11, REQ-12, REQ-16, REQ-17, the other connectors,
REQ-C3. Later: REQ-18, REQ-19, REQ-22, REQ-C10 exports, notifications and single sign-on.

## 8. Not decided yet (ask me)

1. Which connectors, if any, join paste/upload, Jira and ClickUp in the first release?
2. Internal tool, shared by several client projects, or a service we sell?
3. Which AI provider and access method in production?
4. Who owns the product and signs off, and who supplies the real sample tickets for the evaluation set?
5. Do teams use Xray, Zephyr or TestRail?
6. Do the applications under test use single sign-on or MFA?
7. Is a non-production environment available for every application?
8. Are mobile apps and API-only testing wanted later?
9. Are the targets in section 7 and the starting values above right? (The 40% needs a measured manual
baseline; take it from the first three real work items.)
10. Who is the owner who signs off, and who reviews tier 3 changes (code owners)?
11. Is the preferred stack in section 6 accepted?

## 9. Reference material

A working earlier version exists (191 files, built for one company and Jira only; type-check and 313 backend
tests pass). Use it as evidence of how these rules were implemented, not as a design to copy. If you cannot
read it from where you work, ask for the path; do not guess. Open items there: the browser agent was tried on
only a demo site, the sample-ticket evaluation set is placeholders, and the product-specific examples in its
prompts must be replaced by neutral ones.
