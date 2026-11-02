# Report — M-01 — Deals: fields + layouts
Developer: Marwan · Date: 2026-11-02 · Status: Done (rework 2 — PR #11)

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| Stage | field (standard picklist) | `Stage` | 4 values only. Probability / Record Category / Forecast Category as set in the org: Discovery 10 / Open / مسار · Solution Design 40 / Open / مسار · Closed Won 100 / Closed Won / مغلق · Closed Lost 0 / Closed Lost / تم الحذف. Read-only through Client Script (Eid decision — Stage cannot be Read Only by permission). Section: Deal Info (right column). No help text (field has no help-text option). |
| Business Line | field (global picklist) | `Business_Line` | Global Set from A-03. Section: Deal Info (left column) |
| Opportunity Type | field (global picklist) | `Opportunity_Type` | Global Set from A-03. Section: Deal Info (left column) |
| Solution Phase | field (picklist) | `Solution_Phase` | BoM in Progress, Quotation. Read Only on all non-Administrator profiles (Field Permissions). Section: Deal Info (right column) |
| Primary Pre-Sales | field (user lookup) | `Primary_Pre_Sales` | Actual API name in the org (spec name `Primary_PreSales`). Section: Pre-Sales |
| Customer Analysis | field (multi-line) | `Customer_Analysis` | Section: Analysis |
| Competitor Info | field (multi-line) | `Competitor_Info` | Section: Analysis |
| Is Renewal | field (boolean) | `Is_Renewal` | Section: System Info (checked after saving the layout). Help text added. |
| Reason For Loss | field (standard picklist) | `Reason_For_Loss__s` | Values: Price, Competitor, Budget Cancelled, Postponed, No Decision, Technical Fit, Other. Section: Lost |
| Loss Competitor | field (single line) | `Loss_Competitor` | Section: Lost |
| Is Existing Customer | field (boolean) | `Is_Existing_Customer` | Read Only on all non-Administrator profiles. Section: System Info |
| Last Progress At | field (datetime) | `Last_Progress_At` | Read Only on all non-Administrator profiles. Section: System Info |
| Lost section visibility | layout rule | `Lost` | Shows the Lost section when `Stage = Closed Lost` |
| Deal Info order | layout | — | Left: Deal Name, Account, Contact, Business Line, Opportunity Type, Currency, Tag · Right: Stage, Solution Phase, Amount, Closing Date, Owner, Exchange Rate |
| Layout sections | layout | — | Deal Info, Pre-Sales, Analysis, Renewal, Lost, System Info. Zoho system fields (Lead Conversion Time, Overall Sales Duration, Sales Cycle Duration, Stage Modified Time, Last Activity Time…) placed below Deal Info fields / in System Info |

## Deviations from the task
- `Previous_Agreement` lookup not created — `Service_Agreements` does not exist yet; moved to G-10 (with the Renewal layout rule).
- `Stage` is read-only through Client Script, not Field Permissions — Eid decision.
- Renewal section is empty until G-10; the layout rule "show Renewal when `Is_Renewal` = true" is not applied (moved to G-10 by Eid).
- Custom field `Loss_Reason` still exists in Fields, Unused (not on the layout) — accepted by Eid.
- Help text: added on `Is_Renewal` only. `Stage` has no help-text option.

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| M01-T1 | PASS | `Stage` not editable in the UI (Client Script). |
| M01-FP | PASS | Read Only on `Solution_Phase`, `Is_Existing_Customer`, `Last_Progress_At` for all 11 non-Admin profiles — verified by Eid via MCP. |

## Questions / blockers
- (none)

## Placeholders still open
- (none)