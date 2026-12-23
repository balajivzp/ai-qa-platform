# Application flow: AI QA Platform

**Last reviewed:** not yet reviewed

## 1. Roles and what each can reach
| Role | Reaches | Source |
|---|---|---|
| Viewer | Reports | `[confirmed: brief §2, 2026-12-22]`; in release 1 `[open]` Q16 |
| QA engineer | Items, reviews, cases, runs, reports, project knowledge | `[confirmed: brief §2, REQ-14, 2026-12-22]` |
| QA lead | Also approvals, high-impact confirmations, prompts, traces | `[confirmed: brief §2, rules 11 and 13, 2026-12-22]` |
| Admin | Also projects, environments, connections, users, retention | `[confirmed: brief §2, 2026-12-22]` |
| All except admin | Only projects they are members of | `[confirmed: requester, Q2, 2026-12-23]` |
| Admin | Every project; non-member access is audited | `[inferred: follows Q2]` |
| Admin | Audit log screen | `[inferred: the brief does not say who reads it]` |

## 2. Screen map
`[inferred: proposed from the journeys below]`

```mermaid
flowchart LR
  Setup[First admin setup] --> Login --> Projects --> Items[Work items]
  Items --> Item[Work item] --> Review[Requirement review] --> Cases
  Cases --> Case[Case and history]
  Cases --> Trace[Traceability]
  Cases --> Run[Live run] --> Report
  Projects --> Knowledge[Project knowledge]
  Login --> Prompts
  Login --> Admin[Admin settings and audit log]
```

## 3. Journeys
**A. Set up (admin)**
1. Create the first admin, then users and roles. `[confirmed: brief §6, 2026-12-22]`
2. Add a connection and see what it supports. `[confirmed: brief REQ-C5, C6, 2026-12-22]`
3. Create a client and record its AI approval. `[inferred: follows Q2]`
4. Create a project for that client, with its environments. `[confirmed: brief REQ-1, 2026-12-22]`; client link `[inferred: follows Q2]`
5. Add project members. `[confirmed: requester, Q2, 2026-12-23]`
- Failure: a non-member who opens a project link sees "not found". `[inferred: follows Q2]`
- Failure: an environment marked production can't be selected for a run. `[inferred: implements REQ-1]`

**B. Item to confirmed review (QA)**
1. Enter a key or link, paste text or upload a file. `[confirmed: brief REQ-2, 2026-12-22]`
2. The AI drafts the summary, requirements, assumptions and up to five questions. `[confirmed: brief REQ-3, 2026-12-22]`
3. QA edits, answers and confirms. `[confirmed: brief REQ-3, 2026-12-22]`
- Failure: if the tracker is down or the key expired, saved items stay and a message says when to retry. `[confirmed: brief REQ-C7, 2026-12-22]`
- Failure: unreadable attachments are listed. `[confirmed: brief REQ-15, 2026-12-22]`
- Failure: if the AI fails, the item is kept and QA can retry. `[inferred: AI-FEATURES.md §8.4]`

**C. Cases to approval (QA, lead)**
1. Generate from the confirmed review. `[confirmed: brief REQ-3, 2026-12-22]`
2. QA edits, comments, regenerates and compares versions. `[confirmed: brief REQ-5, 2026-12-22]`
3. A lead approves or rejects. `[confirmed: brief §2, REQ-5, 2026-12-22]` Own cases: `[open]` Q11
4. Optional write-back: preview, then click to post. `[confirmed: brief REQ-C9, 2026-12-22]`
- Failure: malformed or duplicate cases are flagged and can't be approved. `[inferred: implements REQ-4]`

**D. Run (QA, lead)**
1. A person signs in to the application under test in the run browser. `[confirmed: brief rule 6, 2026-12-22]`
2. QA picks approved cases and an environment. `[confirmed: brief REQ-6, 2026-12-22]`
3. Cases run one at a time, with pause, resume, step and cancel. `[confirmed: brief REQ-6, REQ-7, 2026-12-22]`
- Login wall: the run pauses for a person, who signs in and resumes. `[confirmed: brief REQ-7, rule 6, 2026-12-22]`
- High-impact action: the run pauses and shows the exact action; a lead confirms it, or skips the case, which becomes BLOCKED. `[confirmed: brief rule 11, 2026-12-22]` No lead available: `[open]` Q10
- Agent lacks information: it asks one question. `[confirmed: brief REQ-7, 2026-12-22]`
- Browser busy: a warning appears before the start. `[confirmed: brief REQ-7, 2026-12-22]` It never names a project the person cannot see. `[inferred: follows Q2]`
- Run or day budget reached: remaining cases are SKIPPED. `[confirmed: brief REQ-8, rule 9, 2026-12-22]` Per-case limit or unknown price: `[open]` Q12
- Restart: cases not yet run are SKIPPED; finished results stay. `[confirmed: brief REQ-8, 2026-12-22]`; keeping finished results `[inferred: they are saved per case]`

**E. Report (all roles)**
1. Open the self-contained report, or export to CSV or Excel. `[confirmed: brief REQ-9, 2026-12-22]`
- Purged evidence shows "removed by retention". `[inferred: avoids a broken image]`

**F. Change a prompt (lead)**
1. Edit, evaluate on sample tickets, then activate or restore. `[confirmed: brief REQ-10, 2026-12-22]`
- Failure: a generation prompt that fails evaluation can't be activated. `[confirmed: brief REQ-10, 2026-12-22]` Sample tickets: `[open]` Q4

## 4. State machines
Review and case: `[confirmed: brief REQ-3, REQ-5, 2026-12-22]`; state names `[inferred: proposed]`

```mermaid
stateDiagram-v2
  state "Requirement review" as R {
    [*] --> r_draft
    r_draft --> r_confirmed: QA confirms
    r_confirmed --> r_draft: any edit
  }
  state "Test case" as C {
    [*] --> c_draft
    c_draft --> c_approved: lead approves
    c_draft --> c_rejected: lead rejects
    c_approved --> c_draft: any edit
    c_rejected --> c_draft: edit or regenerate
  }
```

Run: controls `[confirmed: brief REQ-7, 2026-12-22]`; state names `[inferred: proposed]`

```mermaid
stateDiagram-v2
  [*] --> running
  running --> paused: person pauses
  running --> waiting: login, confirmation or question
  paused --> running: resume
  waiting --> running: person responds
  running --> completed
  running --> stopped: budget, fatal error or restart
  running --> cancelled
  paused --> cancelled
  waiting --> cancelled
  paused --> stopped: restart
  waiting --> stopped: restart
```

If a confirmed review changes after cases exist, those cases are marked "requirement changed" but keep their approval. `[inferred: the brief does not say; please check]`

## 5. Screens
All screens have loading, empty, error and forbidden states. `[inferred: UI-CONSISTENCY.md]`

| Screen | Template | Data shown | Main actions | Source |
|---|---|---|---|---|
| First admin setup, Login | Auth | Account form | Create admin, sign in | `[inferred: from brief §6]` |
| Projects, Work items, Cases | List | Names, status, counts | Create, open, filter | `[inferred: from REQ-1, 2, 5]` |
| Work item | Detail | Text, comments, attachments, links | Start review | `[inferred: from REQ-2]` |
| Requirement review | Form | Summary, requirements, questions | Edit, confirm | `[inferred: from REQ-3]` |
| Case | Detail | Steps, versions, comments, results | Edit, approve, reject | `[inferred: from REQ-5]` |
| Traceability | List | Requirement, cases, results, gaps | Open case | `[inferred: from REQ-5]` |
| Live run | Detail | Current step, status, cost, time | Pause, resume, step, cancel, confirm | `[inferred: from REQ-7]` |
| Report | Detail | Results, reasons, evidence | Export | `[inferred: from REQ-9]` |
| Project knowledge | Form | Application map | Save | `[inferred: from REQ-14]` |
| Prompts | Detail | Versions, evaluation score | Evaluate, activate, restore | `[inferred: from REQ-10]` |
| Admin settings | Settings | Clients, members, environments, connections, users, retention | Save | `[inferred: from brief §2]` |
| Audit log | List | Who, what, when, ids | Filter | `[inferred: from REQ-20]` |
