# Security: AI QA Platform

**Risk tier:** 3 `[inferred: client and personal data goes to a third-party AI, plus sign-in and roles; WORKFLOW.md §2]`  **Last reviewed:** not yet reviewed  **Internet-facing:** no `[inferred: brief §6 says local first]`; other computers `[open]` Q20

## 1. Data classes
| Data | Class | Where stored | Who can read | Retention | Source |
|---|---|---|---|---|---|
| Items, comments, attachments | Sensitive | Database, private files | QA and leads in the project, admins | `[open]` Q9 | class `[confirmed: brief §6, 2026-12-22]`; readers `[inferred: Viewer sees reports only]` |
| Reviews, cases, project knowledge | Sensitive | Database | QA and leads in the project, admins | `[open]` Q9 | `[inferred: derived from items]` |
| Screenshots | Sensitive | Private files | Project members, admins | 90 days `[confirmed: requester, Q7, 2026-12-23]` | `[confirmed: brief rule 13, §6, 2026-12-22]` |
| Traces | Sensitive, may hold cookies | Private files | Leads in the project, admins | 90 days `[confirmed: requester, Q7, 2026-12-23]` | `[confirmed: brief rule 13, 2026-12-22]` |
| Reports and exports | Sensitive | Private files, users' downloads | Project members, admins | `[open]` Q9 | `[inferred: they embed screenshots]` |
| Password hashes, sessions | Secret | Database | Nobody through the app | Until removed or expired, `[open]` Q15 | hashing `[confirmed: brief §6, 2026-12-22]`; rest `[inferred: SECURITY.md]` |
| Tracker and AI keys | Secret | Environment or secret store | Server only | Until replaced | trackers `[confirmed: brief REQ-C8, 2026-12-22]`; AI key `[inferred: same rule applied]` |
| Run browser profile | Secret, holds live sign-ins | Private folder, one per project | Worker only | Cleared on request | `[inferred: needed by rule 6]` |
| Audit log | Internal, ids and counts only | Database | Admins | `[open]` Q9 | content `[confirmed: brief REQ-20, 2026-12-22]`; readers `[inferred]` |

## 2. Threat model
All controls are planned; only the API base and a starter web page exist. `[observed: apps/api/src, apps/web/src]`

| Asset | Entry point | Threat | Planned control | Remaining gap | Source |
|---|---|---|---|---|---|
| Test results | AI output | False PASS | Status computed in code from evidence | The AI may misreport what it saw; audit a sample | `[inferred: implements rule 1]` |
| Agent behaviour | Ticket, attachment or page text | Hidden instructions | Fenced as data; browser tools only; approved steps only | Fencing lowers the risk but doesn't remove it | `[confirmed: brief rules 3 and 11, 2026-12-22]`; gap `[inferred]` |
| Application under test | Browser actions | Unwanted send, payment or deletion | Lead confirmation; unclear actions also pause | Some effects are invisible from the page | `[confirmed: brief rule 11, 2026-12-22]`; unclear-action rule and gap `[inferred]` |
| Production | Environment settings, redirects | Running against production | Allowed hosts checked on every navigation | An admin could label production wrongly | `[confirmed: brief rule 4, 2026-12-22]`; check and gap `[inferred]` |
| Internal network | Links, generic addresses | Server made to call internal hosts | Connectors call only their configured host | Review again for the generic connector | `[inferred: SECURITY.md practice]` |
| Client data | AI calls | Data sent without approval | A project can't use AI until an admin records its client's approval | Relies on the admin being accurate | `[inferred: enforces brief §6]` |
| One client's data | Links, lists, searches, exports, files | People on another client's project see it | Project check on every request and query; separation test | A coding mistake; tests must cover every new route | `[inferred: follows Q2]` |
| One client's sign-in | Shared run browser | Used during another client's run | Separate browser profile per project | Everyone with access to the machine itself is trusted | `[inferred: follows Q2]` |
| Shared prompts | Prompt text, sample tickets | One client's data reaches others | No client data in prompts or samples, checked in review | Relies on the reviewer | `[inferred: follows Q2]` |
| Keys | Logs, prompts, exports | Leaked keys | Redaction, secret scanning, never saved in settings | Keys typed into a ticket by its author | `[confirmed: brief REQ-C8, 2026-12-22]`; rest `[inferred]` |
| Evidence | Evidence links | Page content running scripts, or leaked links | Separate address, no scripts, short-lived links | A port change alone doesn't separate cookies | `[confirmed: brief rule 13, 2026-12-22]`; method and gap `[inferred]` |
| Reports, exports | Case and page text | Script or formula injection | Escaped, script-free, formulas neutralised | Downloaded copies can't be purged, Q9 | `[confirmed: brief rule 12, 2026-12-22]`; gap `[inferred]` |
| Uploads | PDF, image, video, CSV | Malicious or huge files | Type checked by content, size limits, isolated parsing | Parser flaws | `[inferred: QUESTIONS-BY-TOPIC.md §10]` |
| Accounts | Login, API | Guessing, role bypass | Throttling; role checked on the server every time | No MFA in release 1 | role check `[confirmed: brief §6, 2026-12-22]`; rest `[inferred]` |
| Stored files | Lost or stolen machine | Reading data from the disk | Disk encryption required by the setup guide | The app can't enforce it | `[inferred: local install]` |

## 3. Access model
- Local accounts; the first admin is created at setup; admins create users and set roles. `[confirmed: brief §6, 2026-12-22]`
- Setup closes permanently once an admin exists. `[inferred: stops someone creating a second first admin]`
- Passwords use Argon2id. `[inferred: default of NODE.md]`
- Sessions are held on the server, with `HttpOnly`, `Secure`, `SameSite` cookies. `[inferred: NODE.md §9]` Duration and lockout: `[open]` Q15
- Removing a user or changing their role takes effect at once. `[inferred: server-side sessions allow it]`
- Every API action checks the role on the server and is refused by default. `[confirmed: brief §6, 2026-12-22]`; refused by default `[inferred: NODE.md]`
- One organisation per installation. `[confirmed: brief §6, 2026-12-22]` It serves several clients, and people reach only the projects they are members of. `[confirmed: requester, Q2, 2026-12-23]`
- To a non-member, a project gives the same answer as one that does not exist. `[inferred: follows Q2]`
- Admins reach every project; opening one they are not a member of is audited. `[inferred: follows Q2]`
- Removing a member takes effect at once. `[inferred: follows Q2]`
- Only our own teams have accounts in release 1; clients receive reports. `[confirmed: requester, Q22, 2026-12-23]` If client staff are added later, the platform becomes internet-facing and this document must be reviewed again. `[inferred: follows Q22]`
- The app listens only on its own machine by default. `[inferred: safer default]` Wider access: `[open]` Q20

## 4. Gates and testing
- Tier 3 gates: secrets, static analysis, two dependency scans, misconfiguration, workflow lint, exceptions and runtime checks. `[inferred: SECURITY.md §9.8]`
- Dynamic scanning becomes mandatory if the app is internet-facing. `[inferred: SECURITY.md §9.8]`
- A penetration test is required at tier 3; none has been done. `[inferred: SECURITY.md §9.8; no code yet]`
- Automated tests cover hidden instructions, false PASS, host escape and role bypass. `[inferred: the brief's main risks]`

## 5. Requirements the client states
- Written approval and a data-processing agreement come before real project data. `[confirmed: brief §6, 2026-12-22]`
- **Ask the client:** where may the data be processed, how long may the AI provider keep it, and are deletion or export on request needed? `[open]` Q3, Q9, Q23
