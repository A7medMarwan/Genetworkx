# Report — M-09 — Ready for Quotation / Back to BoM
Developer: Marwan · Date: 2026-11-05 · Status: Review

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| Ready for Quotation button | button (Deals, In Record, Details) | Button name `Ready for Quotation` — Description `BTN_Deals_ReadyForQuotation` | Zoho buttons have no API name. Profiles: Administrator, Sales Representative, Sales Manager, Pre-Sales Engineer, Commercial Manager, Managing Director/GM. |
| dl_ready_for_quotation | function (button, `String deal_id`) | `dl_ready_for_quotation` | Solution_Phase must be BoM in Progress. Checks: ≥ 1 Completed **Standard** BoM (Supplementary never counted — rework 2026-11-05); no Draft / Pending Approval BoM (Supplementary and Cancelled ignored); `Customer_Analysis` and `Competitor_Info` filled. All problems in one message, open BoMs by number. OK → `Solution_Phase` = Quotation + Governance_Log `Ready_For_Quotation`. BoMs found with `searchRecords("BoMs","(Deal:equals:<id>)")`. Code: `src/deluge/dl_ready_for_quotation.dg`. |
| Back to BoM button | button (Deals, In Record, Details) | Button name `Back to BoM` — Description `BTN_Deals_BackToBoM` | Same profiles. |
| dl_back_to_bom | function (button, `String deal_id`) | `dl_back_to_bom` | Solution_Phase must be Quotation. Blocked if a Quote of the Deal (`Deal_Name`) has `Quote_Stage` (label Quote Status) = Accepted, with the quote subject. OK → `Solution_Phase` = BoM in Progress + Governance_Log `Back_To_BoM`. Code: `src/deluge/dl_back_to_bom.dg`. |

## Deviations from the task
- (none)

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| M09-T1 | PASS | `TEST M04 Deal 1` (BOM-0003 Completed, BOM-0002 / BOM-0005 Draft, BOM-0004 Draft Supplementary): "Not ready for quotation: Customer Analysis is empty. Competitor Info is empty. BoMs still open: BOM-0005 (Draft), BOM-0002 (Draft)." — BOM-0004 correctly ignored (Supplementary). |
| Ready for Quotation OK | PASS | Same Deal after filling both fields and cancelling BOM-0002 / BOM-0005 → "The Deal is now in Quotation.", Solution_Phase = Quotation, Governance_Log `Ready_For_Quotation`. |
| Back to BoM OK | PASS | Same Deal → "The Deal is back in BoM in Progress.", Solution_Phase = BoM in Progress, Governance_Log `Back_To_BoM`. |
| M09-T2 | PASS | 2026-11-05 (after M-12): `TEST M04 Deal 1` with `QT-2026-0026-V2` Accepted → Back to BoM refused: "Back to BoM is not allowed: accepted quote QT-2026-0026-V2." |
| M09-T1 (rework) | PASS | 2026-11-05, new code: `TEST M09 Deal 2` (BoM in Progress, BOM-0008 Standard Draft, fields empty) → "Not ready for quotation: Customer Analysis is empty. Competitor Info is empty. No Completed Standard BoM. BoMs still open: BOM-0008 (Draft)." |
| M09-T2 (rework) | PASS | 2026-11-05, after the Quote_Stage rework (stored value Accepted): `TEST M04 Deal 1` with `QT-2026-0026-V2` Accepted → "Back to BoM is not allowed: accepted quote QT-2026-0026-V2." |
| Completed Supplementary only | NOT RUN | Needs a Completed Supplementary BoM on a Deal in BoM in Progress (Supplementary needs a Draft Target_Quote). Covered by code review: the Supplementary branch is skipped before counting. |

## Questions / blockers
1. ~~M09-T2~~ — done (PASS above).
2. **Button profiles** are not in the task — chosen: Administrator, Sales Representative, Sales Manager, Pre-Sales Engineer, Commercial Manager, Managing Director/GM. OK?
3. **Event type names** `Ready_For_Quotation`, `Back_To_BoM` are not in any spec — OK?

## Test records (not deleted)
`TEST M04 Deal 1` (Solution Phase back to BoM in Progress; BOM-0002 and BOM-0005 now Cancelled).

## Placeholders still open
- (none)
