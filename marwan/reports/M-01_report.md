# Report — M-01 — Deals: fields + layouts
Developer: Marwan · Date: 2026-11-02 · Status: Partial (rework — PR #11)

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| Stage | field (standard picklist) | `Stage` | 4 values only. Probability / Record Category / Forecast Category as set in the org: Discovery 10 / Open / مسار · Solution Design 40 / Open / مسار · Closed Won 100 / Closed Won / مغلق · Closed Lost 0 / Closed Lost / تم الحذف. Read-only through Client Script (Eid decision — Stage cannot be Read Only by permission). Section: Deal Info. No help text (field has no help-text option). |
| Business Line | field (global picklist) | `Business_Line` | Global Set from A-03. Section: Deal Info |
| Opportunity Type | field (global picklist) | `Opportunity_Type` | Global Set from A-03. Section: Deal Info |
| Solution Phase | field (picklist) | `Solution_Phase` | BoM in Progress, Quotation. Field Permission = Read Only on every profile except Administrator. Section: Deal Info |
| Primary Pre-Sales | field (user lookup) | `Primary_Pre_Sales` | Actual API name in the org (spec name `Primary_PreSales`). Section: Pre-Sales |
| Customer Analysis | field (multi-line) | `Customer_Analysis` | Section: Analysis |
| Competitor Info | field (multi-line) | `Competitor_Info` | Section: Analysis |
| Is Renewal | field (boolean) | `Is_Renewal` | Moved to System Info. Help text added. |
| Reason For Loss | field (standard picklist) | `Reason_For_Loss__s` | Values: Price, Competitor, Budget Cancelled, Postponed, No Decision, Technical Fit, Other. Section: Lost |
| Loss Competitor | field (single line) | `Loss_Competitor` | Section: Lost |
| Is Existing Customer | field (boolean) | `Is_Existing_Customer` | Field Permission = Read Only on every profile except Administrator. Section: System Info |
| Last Progress At | field (datetime) | `Last_Progress_At` | Field Permission = Read Only on every profile except Administrator. Section: System Info |
| Lost section visibility | layout rule | `Lost` | Shows the Lost section when `Stage = Closed Lost` |
| Layout sections | layout | — | Deal Info, Pre-Sales, Analysis, Renewal, Lost, System Info (order per UX_LAYOUT_STANDARD §Deals) |

## Deviations from the task
- `Previous_Agreement` lookup not created — `Service_Agreements` module does not exist yet; waits for G-10.
- `Stage` is read-only through Client Script, not Field Permissions — Eid decision (Stage cannot be Read Only by permission).
- Layout rule "show Renewal section when `Is_Renewal` = true" **not applied**: the Renewal section is empty (its only field, `Previous_Agreement`, waits for G-10), so a layout rule cannot target it. To be applied when G-10 adds the field.
- Custom field `Loss_Reason` still exists in Fields (values "Option 1 / Option 2"); removed from the layout only, not deleted — Eid decides.
- Help text: added on `Is_Renewal` only. `Stage` has no help-text option.

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| M01-T1 | PASS | `Stage` not editable in the UI (Client Script). |
| M01-FP | NOT RUN | Read Only on `Solution_Phase`, `Is_Existing_Customer`, `Last_Progress_At` for non-Administrator profiles: no non-Administrator test user yet (`TEST_<role>` users come with A-02). |

## Questions / blockers
- Renewal section is empty until G-10 → layout rule on `Is_Renewal` cannot be applied now. OK to leave it for G-10?
- `Loss_Reason` (custom, unused): delete or keep? (Eid decides.)

## Placeholders still open
- (none)
