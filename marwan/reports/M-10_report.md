# Report — M-10 — Quote fields + line pricing
Developer: Marwan · Date: 2026-11-05 · Status: In Progress

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| Quote Status values | standard picklist (Quotes) | `Quote_Stage` | Order: Draft · Pending Approval · Approved · Sent · Accepted · Negotiated · Rejected · Superseded · Edited · Closed Lost. Draft and Closed Lost kept (Zoho defaults); 8 new values added in English; Zoho defaults Negotiation / Delivered / On Hold / Confirmed / Closed Won → Unused (not deleted). Read Only for all profiles except Administrator. Zoho shows the default values in Arabic in this org (display translation) — **actual values (English) Not Verified** in the UI (no option in the picklist settings) → please check via MCP. |

| Header fields | custom fields (Quotes, Standard layout) | `Payment_Terms` (Lookup Cfg_Payment_Terms, Quote Info) · `Negotiation_Reason`, `Customer_Feedback`, `Parent_Quote` (RO) — section Negotiation · `Acceptance_Document_Type`, `Acceptance_Document`, `Acceptance_Document_Uploaded` (RO), `PO_No`, `PO_Date`, `PO_Amount`, `PO_Amount_Basis` — section Acceptance · `Quote_Base_No`, `Version_No`, `Required_Approver_Role`, `Margin_Reduction_Percent`, `Effective_Margin_Percent` (all RO) — section System Info | Values per FIELD_DICTIONARY §7. RO = Read Only for all profiles except Administrator. Layout rules for Negotiation (reason set) / Acceptance (from Sent) not built yet — they depend on the Quote Blueprint (M-12). |

| Markup % | line field (Percent, Quoted Items) | `Markup_Percent` | Default from Cfg_Markup_Rules — Part 4. |
| Selling Unit Price | line field (Formula, Currency) | `Selling_Unit_Price` | `List Price × (1 + Markup % / 100)`. |
| Amount | standard line formula | `Total` (label Amount) | Was `Quantity × (List Price × (1 + TEST_Markup_Percent / 100))` (SPIKE-01). Now `Quantity × (List Price × (1 + Markup % / 100))` = Selling Unit Price × Quantity. |

| Other line fields | Quoted Items fields | `Waste_Percent` (Percent, RO) · `Purchase_Qty` (Decimal, RO) · `Vendor` (Lookup Vendors, RO) · `Vendor_Unit_Price` (Currency, RO) · `Item_Type` (Goods · Service, RO) · `Billing_Type` (One-time · Recurring) · `Source_BoM` (Lookup BoMs, RO) | Columns ordered: customer columns first (Product, Qty, List Price, Markup %, Selling Unit Price, Discount, Amount, Billing Type), then cost / vendor columns. |

## Deviations from the task
- **Amount formula does not reference `Selling_Unit_Price`:** Zoho does not list a formula field inside another line-item formula (Observed). Amount repeats the same math with `Markup %` → same result as Selling Unit Price × Quantity.
- **`TEST_Markup_Percent` / `TEST_Selling_Price` not moved to Unused:** `TEST_Selling_Price` is used in the Inventory Template "نموذج تقديم عرض سعر_Cloned" (SPIKE-01 PDF template), and `TEST_Markup_Percent` is used by that formula → Zoho refuses to remove them. Left in the layout (no longer used by Amount).
- API names first came out as `Markup`, `Waste`, `Margin_Reduction`, `Effective_Margin` → renamed to the dictionary names.

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| M10-T1 | NOT RUN | |
| M10-T2 | NOT RUN | |
| M10-T3 | NOT RUN | |

## Questions / blockers
1. `Quote_Stage` default values are shown in Arabic — confirm the actual values are English (code compares "Draft", "Accepted", "Closed Lost").
2. **SPIKE-01 leftovers on Quoted Items:** `TEST_Markup_Percent`, `TEST_Selling_Price` (blocked by the template "نموذج تقديم عرض سعر_Cloned") and `Selling_Price` (Currency, Unused) — remove from the template now, or leave to M-14 (PDF)?

## Placeholders still open
- (none)
