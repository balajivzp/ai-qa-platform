# Glossary: AI QA Platform

Code names are all `[inferred: proposed from the term]`.

| Term | Meaning | Code name | Not to be confused with | Source |
|---|---|---|---|---|
| Client | A customer of our organisation that owns one or more projects | `Client` | User, project | `[inferred: follows Q2]` |
| Project member | A person who has been given access to a project | `ProjectMember` | Role | `[inferred: follows Q2]` |
| Work item | A ticket, story, issue or task from any source | `WorkItem` | Test case | `[confirmed: brief §1, 2026-12-22]` |
| Key | A work item's identifier in its source | `key` | Access key | `[inferred: brief REQ-C4 uses the word without defining it]` |
| Connector | The plug-in for one kind of outside tool | `Connector` | Connection | `[confirmed: brief REQ-C1, C10, 2026-12-22]` |
| Connection | One configured link, such as one site | `Connection` | Connector | `[confirmed: brief REQ-C5, 2026-12-22]` |
| Environment | A non-production address under test, with allowed hosts | `Environment` | Environment variable | `[confirmed: brief REQ-1, 2026-12-22]` |
| Requirement review | The AI's reading of an item, corrected and confirmed by QA | `RequirementReview` | Case review | `[confirmed: brief REQ-3, 2026-12-22]` |
| Test case | Steps and an expected result covering one requirement | `TestCase` | Automated test | `[confirmed: brief REQ-4, 2026-12-22]` |
| Approved | A lead accepted this version of a case | `approved` | Confirmed (a requirement review) | `[confirmed: brief §2, REQ-5, 2026-12-22]` |
| Run | One execution of approved cases, in order | `Run` | Result | `[confirmed: brief REQ-6, 2026-12-22]` |
| Result | One case's outcome in one run | `CaseResult` | Report | `[confirmed: brief REQ-6, 2026-12-22]` |
| PASS | Everything expected was seen, with evidence | `PASS` | "No error seen" | `[confirmed: brief REQ-8, 2026-12-22]` |
| FAIL | A difference from expected was observed | `FAIL` | BLOCKED | `[confirmed: brief REQ-8, 2026-12-22]` |
| BLOCKED | Could not complete, for a reason unrelated to the product | `BLOCKED` | FAIL, SKIPPED | `[confirmed: brief REQ-8, 2026-12-22]` |
| INCONCLUSIVE | Steps ran but the result was not verified, or it passed only on rerun | `INCONCLUSIVE` | BLOCKED | `[confirmed: brief REQ-8, 2026-12-22]` |
| NOT_EXECUTED | Not run yet | `NOT_EXECUTED` | SKIPPED | `[confirmed: brief REQ-8, 2026-12-22]` |
| SKIPPED | Not run because the run was cancelled, stopped or interrupted | `SKIPPED` | A case a lead skips at confirmation (BLOCKED) | `[confirmed: brief REQ-8, rule 11, 2026-12-22]` |
| Deviation | A procedural difference that never changes a status | `deviation` | Unverified | `[confirmed: brief rule 2, 2026-12-22]` |
| Unverified | An expected part that was not seen; blocks PASS | `unverified` | Deviation | `[confirmed: brief rule 2, 2026-12-22]` |
| High-impact action | A send, payment, deletion, publication, access change or bulk update | `HighImpactAction` | An ordinary step | `[confirmed: brief rule 11, 2026-12-22]` |
| Evidence | Screenshots and traces from a run | `Evidence` | Report | `[confirmed: brief REQ-21, 2026-12-22]` |
| Trace | A detailed browser recording, restricted and off by default | `Trace` | Screenshot, traceability | `[confirmed: brief rule 13, 2026-12-22]`; "recording" `[inferred: usual meaning]` |
| Project knowledge | A project's saved application map, used as data | `ProjectKnowledge` | Prompt | `[confirmed: brief REQ-14, 2026-12-22]` |
