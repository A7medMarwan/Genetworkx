# Report — M-10 — Quote fields + line pricing
Developer: Marwan · Date: 2026-11-05 · Status: In Progress

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| Quote Status values | standard picklist (Quotes) | `Quote_Stage` | Order: Draft · Pending Approval · Approved · Sent · Accepted · Negotiated · Rejected · Superseded · Edited · Closed Lost. Draft and Closed Lost kept (Zoho defaults); 8 new values added in English; Zoho defaults Negotiation / Delivered / On Hold / Confirmed / Closed Won → Unused (not deleted). Read Only for all profiles except Administrator. Zoho shows the default values in Arabic in this org (display translation) — **actual values (English) Not Verified** in the UI (no option in the picklist settings) → please check via MCP. |

## Deviations from the task
- (none yet)

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| M10-T1 | NOT RUN | |
| M10-T2 | NOT RUN | |
| M10-T3 | NOT RUN | |

## Questions / blockers
1. `Quote_Stage` default values are shown in Arabic — confirm the actual values are English (code compares "Draft", "Accepted", "Closed Lost").

## Placeholders still open
- (none)
