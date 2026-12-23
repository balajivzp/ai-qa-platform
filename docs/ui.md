# UI contract: AI QA Platform

**Last checked against the code:** starter page only, none of this contract is built `[observed: apps/web/src/App.tsx]`  **Owner:** [open] Q1  **Stack:** React `[confirmed: brief §6, 2026-12-22]`, accepted `[confirmed: requester, Q6, 2026-12-23]`

Paths are proposals, relative to the web app folder. `[inferred: layout from REACT.md §2]`

## 1. Sources of truth
| What | Where | Source |
|---|---|---|
| Component base | React Aria Components, styled with Tailwind CSS | `[inferred: default of REACT.md]` |
| Design tokens | `src/styles/tokens.css` | `[inferred: proposed]` |
| Shared components | `src/components/` | `[inferred: proposed]` |
| Layouts | `src/layouts/` | `[inferred: proposed]` |
| Component page | `/ui`, development only | `[inferred: template option]` |
| Brand guide | None supplied | `[observed: absent, searched requirements.md]` |
| Departures from the standard | None | `[inferred: nothing in the brief requires one]` |

## 2. Layouts and page templates
| Name | Used for | Contains | File | Source |
|---|---|---|---|---|
| App layout | Every signed-in page | Skip link, header, side navigation, breadcrumbs, content, footer | `AppLayout` | `[inferred: UI-CONSISTENCY.md §3]` |
| Auth layout | Login, first admin setup | Logo, centred card, footer | `AuthLayout` | `[inferred: UI-CONSISTENCY.md §3]` |
| Error layout | 403, 404, 500, maintenance, offline | Message, next action, trace id | `ErrorLayout` | `[inferred: UI-CONSISTENCY.md §3]` |
| List page | Projects, items, cases, traceability, audit log | Header, filters, table, pagination | `ListPage` | `[inferred: app-flow.md §5]` |
| Detail page | Item, case, report, prompts | Header, description list, tabs, activity | `DetailPage` | `[inferred: app-flow.md §5]` |
| Live run page | An active run | Detail page plus a fixed control bar and current step | `RunPage` | `[inferred: a detail page has no place for REQ-7 controls]` |
| Form page | Requirement review, project knowledge | Header, form, action bar | `FormPage` | `[inferred: app-flow.md §5]` |
| Settings page | Admin settings | Section cards, each with its own save | `SettingsPage` | `[inferred: app-flow.md §5]` |

- **Not used in release 1:** public layout and dashboard page. `[inferred: no public pages; REQ-17 is in the second release]`
- **Header:** app name, project switcher (only the person's own projects), help, user menu. `[inferred: UI-CONSISTENCY.md §3]`
- **Run indicator:** the header shows when a run is active or waiting for a person. `[inferred: a waiting run holds the only browser]`
- **Footer:** app version. `[inferred: no other links are known]`

## 3. Component inventory
| Job | Component | Variants | Notes | Source |
|---|---|---|---|---|
| Table | `DataTable` | Selection, row actions | Sorting, filters and page kept in the address | `[inferred: UI contract template]` |
| Pagination | `Pagination` | Cursor | Matches the API | `[inferred: UI contract template]` |
| Confirmation | `ConfirmDialog` | Normal, destructive | Says exactly what will happen | `[inferred: UI contract template]` |
| High-impact action | `HighImpactDialog` | Confirm action, skip case | Shows the exact action and target; no default button | `[inferred: implements rule 11]` |
| Write-back preview | `WriteBackPreview` | First post, update | Shows the full comment before posting | `[inferred: implements REQ-C9]` |
| Run controls | `RunControls` | Running, paused, waiting | Pause, resume, step, cancel | `[inferred: implements REQ-7]` |
| Status | `StatusBadge` | One per row in section 5 | Icon and text, never colour alone | `[inferred: WCAG 2.2 AA]` |
| Version comparison | `VersionDiff` | Side by side, inline | Marks changes with text as well as colour | `[inferred: implements REQ-5]` |
| Steps editor | `StepsEditor` | Edit, read-only | Reordering works by keyboard | `[inferred: implements REQ-4]` |
| Evidence viewer | `EvidenceViewer` | Image, purged | Loads from the evidence address only | `[inferred: implements rule 13]` |
| Outside text | `UntrustedText` | Plain, simple formatting | Never renders raw HTML | `[inferred: implements rule 3]` |
| Cost | `CostLabel` | Amount, "unpriced" | Never shows an estimate as fact | `[inferred: implements rule 9]` |
| Connector limits | `CapabilityList` | Supported, not supported | Shown before use | `[inferred: implements REQ-C6]` |
| Form field | `Field` | Text, long text, select, checkbox, file | Label, help and error included | `[inferred: UI contract template]` |
| Button | `Button` | Primary, secondary, danger, link, icon | One primary per page | `[inferred: UI contract template]` |
| Messages | `Toast`, `Alert` | Info, success, warning, error | Errors stay until dismissed | `[inferred: UI contract template]` |
| Page states | `LoadingState`, `EmptyState`, `ErrorState` | One each | Each offers a next step | `[inferred: UI contract template]` |
| Other basics | `Card`, `Tabs`, `Menu`, `Tooltip`, `Breadcrumbs`, `DescriptionList` | Standard | One of each | `[inferred: UI contract template]` |
| Icons | `Icon` | Small, medium | Lucide | `[inferred: default of REACT.md]` |

## 4. Copy and formats
| Decision | Choice | Source |
|---|---|---|
| Neutral words | "Work item", "key", "comment"; tracker names appear only in connection settings | words `[confirmed: brief REQ-C4, 2026-12-22]`; exception `[inferred]` |
| Capitals | Sentence case | `[inferred: UI contract template]` |
| Buttons | Verb and noun, such as "Approve case" | `[inferred: UI contract template]` |
| Review words | "Confirm" for requirement reviews, "Approve" for cases | `[confirmed: brief REQ-3, REQ-5, 2026-12-22]` |
| Removal words | "Archive" keeps results; "Delete" is permanent | `[inferred: follows the Q17 recommendation]` |
| Language | English only, text kept in one file | `[inferred: the brief names no other language]` |
| Dates | Stored in UTC, shown in the user's time zone | `[inferred: UI contract template]` |
| Empty value | — | `[inferred: UI contract template]` |
| Page title | Page · AI QA Platform | `[inferred: UI contract template]` |

## 5. Status and colour mapping
Status names in the first six rows: `[confirmed: brief REQ-8, 2026-12-22]`. Colours and labels: `[inferred: proposed]`.

| Status | Colour role | Text shown | Source |
|---|---|---|---|
| PASS | Success (green) | Pass | `[inferred: proposed]` |
| FAIL | Danger (red) | Fail | `[inferred: proposed]` |
| BLOCKED | Blocked (purple) | Blocked | `[inferred: distinct from FAIL]` |
| INCONCLUSIVE | Warning (amber) | Inconclusive | `[inferred: must not look like PASS]` |
| NOT_EXECUTED | Neutral outline | Not executed | `[inferred: proposed]` |
| SKIPPED | Neutral filled | Skipped | `[inferred: proposed]` |
| Draft | Neutral | Draft | `[inferred: app-flow.md §4]` |
| Confirmed, approved | Info (blue) | Confirmed, Approved | `[inferred: green is kept for PASS]` |
| Rejected | Danger outline | Rejected | `[inferred: app-flow.md §4]` |
| Requirement changed | Warning outline | Requirement changed | `[inferred: app-flow.md §4]` |
| Run waiting for a person | Warning | Needs you | `[inferred: app-flow.md §4]` |

## 6. Navigation
- One file, `src/navigation.ts`, holds the menu, order, icons and required roles. `[inferred: UI contract template]`
- **Project menu:** Work items, Cases, Runs and reports, Project knowledge. `[inferred: app-flow.md §2]`
- **General menu:** Projects, Prompts (lead and admin), Clients, Settings and Audit log (admin). Members are managed in the project's settings. `[inferred: app-flow.md §1]`
- Hiding a menu item is only for convenience; the server still checks the role. `[inferred: follows brief §6]`

## 7. SEO and page metadata
Every page is private and marked `noindex`; there is no sitemap or share image. `[inferred: the app has no public pages]`

## 8. Changes to this contract
| Date | Row added or changed | Spec or ticket | Approved by |
|---|---|---|---|
| None yet `[observed: absent, first draft]` | | | |
