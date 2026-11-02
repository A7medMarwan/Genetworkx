# Report — M-01 — Deals: fields + layouts
Developer: Marwan · Date: 2026-11-02 · Status: Done

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| Stage | field (standard picklist) | `Stage` | Values: Discovery, Solution Design, Closed Won, Closed Lost. Made read-only via Client Script since system permissions are not applicable here. |
| Business Line | field (global picklist) | `Business_Line` | Section: Deal Info (linked to Global Set from A-03) |
| Opportunity Type | field (global picklist) | `Opportunity_Type` | Section: Deal Info (linked to Global Set from A-03) |
| Solution Phase | field (picklist) | `Solution_Phase` | Values: BoM in Progress, Quotation. Read-only for all profiles. Section: Deal Info |
| Primary Pre-Sales | field (user lookup) | `Primary_Pre_Sales` | Section: Pre-Sales (verify exact API name in CRM: `Primary_PreSales` or `Primary_Pre_Sales`) |
| Customer Analysis | field (multi-line) | `Customer_Analysis` | Section: Analysis |
| Competitor Info | field (multi-line) | `Competitor_Info` | Section: Analysis |
| Is Renewal | field (boolean) | `Is_Renewal` | Section: Renewal (placed inside the Renewal section) |
| Loss Competitor | field (single line) | `Loss_Competitor` | Section: Lost |
| Is Existing Customer | field (boolean) | `Is_Existing_Customer` | Section: System Info (read-only) |
| Last Progress At | field (datetime) | `Last_Progress_At` | Section: System Info (read-only) |
| Lost section visibility | layout rule | `Lost` | Shows Lost section/fields when `Stage = Closed Lost` |

## Deviations from the task
- `Previous_Agreement` lookup to `Service_Agreements` not created yet because the `Service_Agreements` module (G-10) does not exist yet (skipped as instructed).
- `Loss_Reason` field was not created because the Global Set is not available yet.
- `Is Renewal` field is placed inside the Renewal section itself, which prevents using a layout rule on that section to show/hide it.
- Stage read-only enforcement implemented via Client Script instead of system permissions.
- No `Tender` lookup created on `Deals` per Build instruction ("No Tender lookup on Deal (Tender has the Deal lookup)") and `CRM_DESIGN_SPEC §5`.

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| M01-T1 | PASS | Verified `Stage` is read-only via Client Script. |

## Questions / blockers
- `Service_Agreements` module (`G-10`) is not built yet; `Previous_Agreement` lookup on `Deals` will be added once `G-10` is Ready.
- `Loss_Reason` Global Set is missing; needs confirmation or creation when available.
- Since `Is Renewal` resides inside the Renewal section, how should the section visibility be handled if layout rules cannot target a section containing its own trigger field?
- Build bullet 3 mentions a layout rule for `Opportunity_Type = Tender`, while `UX_LAYOUT_STANDARD §3 (Deals)` has no Tender-only fields/sections on `Deals` (all Tender fields live on the `Tenders` module in `G-07`). Please confirm no Tender fields are needed on `Deals`.

## Placeholders still open
- (none)