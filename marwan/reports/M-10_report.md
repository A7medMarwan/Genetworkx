# Report — M-10 — Quote fields + line pricing
Developer: Marwan · Date: 2026-11-05 · Status: Review

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| Quote Status values | standard picklist (Quotes) | `Quote_Stage` | Order: Draft · Pending Approval · Approved · Sent · Accepted · Negotiated · Rejected · Superseded · Edited · Closed Lost. Draft and Closed Lost kept (Zoho defaults); 8 new values added in English; Zoho defaults Negotiation / Delivered / On Hold / Confirmed / Closed Won → Unused (not deleted). Read Only for all profiles except Administrator. Zoho shows the default values in Arabic in this org (display translation) — **actual values (English) Not Verified** in the UI (no option in the picklist settings) → please check via MCP. |
| Header fields | custom fields (Quotes, Standard layout) | `Payment_Terms` (Lookup Cfg_Payment_Terms, Quote Info) · `Negotiation_Reason`, `Customer_Feedback`, `Parent_Quote` (RO) — section Negotiation · `Acceptance_Document_Type`, `Acceptance_Document`, `Acceptance_Document_Uploaded` (RO), `PO_No`, `PO_Date`, `PO_Amount`, `PO_Amount_Basis` — section Acceptance · `Quote_Base_No`, `Version_No`, `Required_Approver_Role`, `Margin_Reduction_Percent`, `Effective_Margin_Percent` (all RO) — section System Info | Values per FIELD_DICTIONARY §7. RO = Read Only for all profiles except Administrator. Layout rules for Negotiation (reason set) / Acceptance (from Sent) not built — they depend on the Quote Blueprint (M-12). |
| Markup % | line field (Percent, Quoted Items) | `Markup_Percent` | Default from Cfg_Markup_Rules: see Question 3. |
| Selling Unit Price | line field (Formula, Currency) | `Selling_Unit_Price` | `List Price × (1 + Markup % / 100)`. |
| Amount | standard line formula | `Total` (label Amount) | Was `Quantity × (List Price × (1 + TEST_Markup_Percent / 100))` (SPIKE-01). Now `Quantity × (List Price × (1 + Markup % / 100))` = Selling Unit Price × Quantity. |
| Other line fields | Quoted Items fields | `Waste_Percent` (Percent, RO) · `Purchase_Qty` (Decimal, RO) · `Vendor` (Lookup Vendors, RO) · `Vendor_Unit_Price` (Currency, RO) · `Item_Type` (Goods · Service, RO) · `Billing_Type` (One-time · Recurring) · `Source_BoM` (Lookup BoMs, RO) | Columns ordered: customer columns first (Product, Qty, List Price, Markup %, Selling Unit Price, Discount, Amount, Billing Type), then cost / vendor columns. |
| qte_validate_lines / _edit / _clone | Client Script (Quotes, Standard, Create / Edit / Clone page, onSave) | `qte_validate_lines`, `qte_validate_lines_edit`, `qte_validate_lines_clone` | Below-cost guard per line: Markup % ≥ 0 and Discount ≤ (Selling Unit Price − List Price) × Quantity; message names the line and the max discount. When OK, shows the selling total and margin % before the save. Blank rows skipped; try/catch (never blocks silently). UI only. Code: `marwan/client_scripts/qte_validate_lines.js` (same code in all 3). |

## Deviations from the task
- **Below-cost guard is a Client Script, not a validation rule:** Quotes validation rules do not list any Quoted Items field (Observed). UI only — API / import edits are not covered (M-12 Submit can re-check on the server).
- **Amount formula does not reference `Selling_Unit_Price`:** Zoho does not list a formula field inside another line-item formula (Observed). Amount repeats the same math with `Markup %` → same result as Selling Unit Price × Quantity.
- **"Live" price + margin while typing:** shown at save time (summary message), not on every keystroke — subform cell events Not Verified.
- **`TEST_Markup_Percent` / `TEST_Selling_Price` not moved to Unused:** `TEST_Selling_Price` is used in the Inventory Template "نموذج تقديم عرض سعر_Cloned" (SPIKE-01 PDF template), and `TEST_Markup_Percent` is used by that formula → Zoho refuses to remove them. Left in the layout (no longer used by Amount).
- API names first came out as `Markup`, `Waste`, `Margin_Reduction`, `Effective_Margin` → renamed to the dictionary names.

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| M10-T1 | PASS | Test quote, line Cable: List Price 100, Markup 40% → Selling Unit Price 140, Amount 140. |
| M10-T2 | PASS | Discount 10 (amount) → line total 130. |
| M10-T3 | PASS | Discount 50 → refused: "Price below cost: Line 1 (Cable): discount 50.00 brings the price below cost (max 40.00)." |
| T3 with % discount | PASS | Discount 30 % (= 42) → refused "discount 42.00 … (max 40.00)" — the page gives the discount as an amount even when entered as %. |
| Discount % entry | Observed | The standard line Discount offers **% or direct amount**. |

## Questions / blockers
1. `Quote_Stage` default values are shown in Arabic — confirm the actual values are English (code compares "Draft", "Accepted", "Closed Lost").
2. **SPIKE-01 leftovers on Quoted Items:** `TEST_Markup_Percent`, `TEST_Selling_Price` (blocked by the template "نموذج تقديم عرض سعر_Cloned") and `Selling_Price` (Currency, Unused) — remove from the template now, or leave to M-14 (PDF)?
3. **Markup default from Cfg_Markup_Rules:** quotes are created only from BoMs (M-11) → the default markup (Business Line + Opportunity Type) is set by the M-11 function when it writes the lines. Not built in M-10. OK?
4. **Below-cost on API / import:** add a server check at Submit in M-12 (`qte_evaluate_approval`)?

## Placeholders still open
- (none)
