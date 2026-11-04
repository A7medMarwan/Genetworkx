# Report — M-06 — bom_calculate (Calculate + Submit)
Developer: Marwan · Date: 2026-11-04 · Status: Review · Started while M-05 is in Review (Eid away 2026-11-04)

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| bom_calculate | function (Standalone, `string bom_id, string mode`) | `bom_calculate` | Per Line_No cheapest `Unit_Price` in `Vendor_Quotes` (price only) → `Selected_Vendor`, `Vendor_Unit_Price`; `Waste_Percent` copied from the Product; `Qty_incl_Waste` = Qty × (1 + Waste/100); `Line_Cost` = Qty_incl_Waste × price; `Total_Cost` = sum. Qty ≤ 0 → error; no price → error (submit) / warning (preview); price 0 → warning. On error nothing is saved and the text starts with "ERROR". Does not change BoM_Status. Code: `src/deluge/bom_calculate.dg`. |
| bom_calculate_preview | function (button, `String bom_id`) | `bom_calculate_preview` | One line → `bom_calculate(bom_id, "preview")`. Code: `src/deluge/bom_calculate_preview.dg`. |
| Calculate button | button (BoMs, In Record, Details) | Button name `Calculate` — Description `BTN_BoMs_Calculate` | Zoho buttons have no separate API name. Profiles: Pre_Sales_Engineer, Sales_Representative, Sales_Manager, Administrator. |

## Deviations from the task
- (none)

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| M06-T1 | PASS | `BOM-0003`: Line 1 Switch, Vendor Quotes Line 1: A 2800, B 2650 → Calculate → Selected Vendor B, Vendor Unit Price 2650. (First try had B on Line 2 → A chosen — correct for that data.) |
| M06-T2 | PASS | `BOM-0004`: Product Waste % = 10, Qty 2000 → Waste % 10 copied, Qty incl. Waste 2200, vendor B 2000 → Line Cost 4,400,000. (Waste typed on the BoM line is overwritten by the Product value, as the spec says.) |
| M06-T3 | PASS | `BOM-0004` with Line 1 Cable (quote) + Line 2 Switch (no quote). Preview (Calculate button) → "OK. Total Cost: 4400000.00 \| Warnings: Line 2 (Switch): no vendor price." Submit (Execute `bom_calculate`, mode submit) → "ERROR: Line 2 (Switch): no vendor price.", nothing saved. Submit button comes with M-07. |

## Questions / blockers
1. Submit mode is tested by Execute only — the Submit transition that calls it is built in M-07.

## Placeholders still open
- (none)
