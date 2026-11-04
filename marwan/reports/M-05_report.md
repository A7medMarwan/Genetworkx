# Report — M-05 — BoMs module + subforms + permissions
Developer: Marwan · Date: 2026-11-04 · Status: In Progress · Eid away 2026-11-04: questions collected here

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| Waste % | field (Percent) on Products | `Waste_Percent` | Default 0. |
| Item Type | field (Pick List) on Products | `Item_Type` | Goods · Service, mandatory. |
| Default Billing Type | field (Pick List) on Products | `Default_Billing_Type` | One-time · Recurring, default One-time. |
| Business Line | field (Pick List, Global Set Business_Line) on Products | `Business_Line` | Global Set from A-03. |
| Books ID | field (Single Line 30) on Products | `Books_ID` | RO non-Admin. Filled by Gad in G-02 (Products sync). |

## Deviations from the task
- (none yet)

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| M05-T1 | NOT RUN | |
| M05-T2 | NOT RUN | |
| M05-T3 | NOT RUN | |

## Questions / blockers
- (none yet)

## Placeholders still open
- (none)
