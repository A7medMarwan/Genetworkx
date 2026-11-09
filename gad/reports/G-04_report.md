# Report — G-04 — ord_create_sales_order
Developer: Gad · Date: 2026-11-09 · Status: **Review** (rework of `gad/reviews/G-04_review-2026-11-09.md` done: fix 1 + fix 2 PASS, header re-saved, `agr_create_draft` stub; G04-T3 NOT RUN until G-10 Phase C)

## Rework 2026-11-09 (fix list of the 13:00 review)
| Fix | Done | Test |
|---|---|---|
| 1. SO lines copy the quote line `Discount` + `Line_Tax` (Q3) | `ord_create_sales_order` step 7: `Discount` (amount) + `Line_Tax` (name + percentage of each line tax) | **PASS** — quote `QT-2026-0045-V1` (id 7668347000001242028, owner Mohamed Gad, line 1 discount 20 % = 61.60, line 3 VAT 14 % = 39.20, Grand Total 1,909.60) → `CREATED`, 3 POs; SO line 1 Discount 61.60 / Total 246.40, line 3 Tax 39.20 / Total 319.20, Sub Total 1,909.60 = quote (writing `Line_Tax` with name + percentage on create works — Observed) |
| 2. `Owner` of SO + every PO = quote `Owner` (Q8) | step 2 `owner_ref` → `Owner` on the SO and PO create calls; connection not re-authorised | **PASS** — SO 7668347000001242047 (`QT-2026-0045-V1`, Waiting for POs) Sales Order Owner = Mohamed Gad; its 3 POs (`- A` 370, `- B`, `- TEST G04 Vendor C`, Draft) Purchase Order Owner = Mohamed Gad (conn_crm user = Ahmed marwan) |
| 3. Org header = repo | function re-saved with the repo code (incl. the G-05 step 8b) | Done |
| G04-T2 after the rework | second click on quote 7668347000001242028 | **PASS** — "Sales Order ready (EXISTS), Purchase Orders: 3", no new SO / PO |
| Q1 → stub | `agr_create_draft` (standalone, `String quote_lines`) STUB created (`src/deluge/agr_create_draft.dg`), called for Recurring lines (step 8c and the NO_SO path). G04-T3 NOT RUN until G-10 Phase C | — |
| Q9 | Sales_Orders standard `Quote_Name` → Unused (not deleted) — done in layout Standard 2026-11-09 | — |

Observed during the rework (not G-04 — for Eid / M-11): a second Create Quote on `TEST G04 Deal 1` (BOM-0011, first quote Accepted) gave the subject **`QT-2026-0045-V1` again** (id 7668347000001242028) instead of `-V2` → two quotes and two SOs with the same subject. Quote line tax can be chosen only when the Product has a tax (Zoho: "No tax associated with this product").

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| SO Status values | field (standard picklist) | `Status` (Sales_Orders) | Waiting for POs · Draft · Pending Sales Manager · Pending Accountant · Confirmed · Cancelled - Edited (FIELD_DICTIONARY §9). Zoho default values replaced. Read Only for every profile except Administrator |
| SO Source Quote | field (custom Lookup → Quotes) | `Source_Quote` | System Info, Read Only except Administrator |
| SO Books ID | field (custom Single Line 30) | `Books_ID` | System Info, Read Only except Administrator |
| SO Books Sync Status | field (custom picklist) | `Books_Sync_Status` | Pending · Synced · Partial · Failed, no default. System Info, Read Only except Administrator |
| PO Status values | field (standard picklist) | `Status` (Purchase_Orders) | Draft · Pending Approval · Approved · Cancelled - Edited. Zoho default values replaced. Read Only except Administrator |
| PO Related Sales Order | field (custom Lookup → Sales_Orders) | `Related_Sales_Order` | System Info, Read Only except Administrator. Shows as related list "Purchase Order" on the SO |
| PO Books ID / Books Sync Status | fields (custom) | `Books_ID` · `Books_Sync_Status` | System Info, Read Only except Administrator |
| PO Payment Terms | field (custom Lookup → Cfg_Payment_Terms) | `Payment_Terms` | Purchase Order Information. Read and Write: Administrator + Procurement; Read Only: all other profiles (→ Q7) |
| Create SO | function (standalone, `String quote_id` → JSON text) | `ord_create_sales_order` | `src/deluge/ord_create_sales_order.dg`. Idempotent (search `Source_Quote`; existing SO → only missing POs created). Gates via `ord_check_so_gates` (block → Governance_Log `SO_Create_Blocked`). `shr_ensure_books_id("Accounts")` → Account_Type Customer (Governance_Log `Account_Became_Customer`) → SO (Status Waiting for POs, One-time lines, List Price = Selling_Unit_Price) → one PO per Vendor (Goods One-time lines, Quantity = Purchase_Qty, List Price = Vendor_Unit_Price, Status Draft) → Governance_Log `SO_Created`. No push to Books. `shr_integration_log` is used only inside `shr_ensure_books_id` (G-04 changes no other system) |
| Recurring → Agreement Draft | function call | `agr_create_draft` | **Not built** — Q1 |
| Create Sales Order button | button (Quotes, Detail Page) + button function | `Create Sales Order` (Description `BTN_Quotes_CreateSalesOrder`, In Record → Details, layout Standard) · `ord_create_sales_order_btn` (argument `quote_id` = Quotes - Quote Id) | Wrapper calls `ord_create_sales_order` and shows its message (`src/deluge/ord_create_sales_order_btn.dg`). Profiles = same as Marwan's Create Quote button (proposal → Q5) |

Test helpers (read / probe only, not part of the design): `test_g04_read_quote`, `test_g04_probe`.

## Observed (2026-11-09)
- `zoho.crm.getRecordById("Quotes")` returns the line items with old keys (`product`, `quantity`, `list_price`…) and **without** the custom line fields (`Item_Type`, `Billing_Type`, `Vendor`, `Purchase_Qty`, `Vendor_Unit_Price`) → read and write Quotes / SO / PO through **API v6** (`conn_crm`), as in `ord_check_so_gates` and `qte_create_from_boms`.
- v6 line subforms: Quotes `Quoted_Items`, Sales_Orders `Ordered_Items`, Purchase_Orders **`Purchase_Items`**. Line keys: `Product_Name`, `Quantity`, `List_Price`, `Discount`, `Tax`.
- `zoho.crm.updateRecord` sets `Account_Type` = Customer although the field is Read Only in the layout (`TEST G04 Account 1`).
- SO created through v6 with `Status` = Waiting for POs, `Source_Quote`, `Books_Sync_Status` = Pending; PO created with `Status` = Draft, `Related_Sales_Order`, `Vendor_Name` (`TEST G04 SO 1` 7668347000001242001, `TEST G04 PO 1` 7668347000001243001, Grand Total 300 = 3 × 100).
- `zoho.crm.searchRecords("Sales_Orders","(Source_Quote:equals:<quote id>)")` finds the SO by the lookup id.
- **Records created through `conn_crm` get Owner = the connection's user (Ahmed marwan)** — SO and PO above (→ Q8).

## Deviations from the task
- none yet (PART 3 not built — waits Q1 / Q5).

## Tests
| Test ID | Result | Note |
|---|---|---|
| Probe A — Account_Type by function | PASS | `TEST G04 Account 1` → Customer |
| Probe B — SO via v6 | PASS | `TEST G04 SO 1` (7668347000001242001) |
| Probe C — PO via v6 | PASS | `TEST G04 PO 1` (7668347000001243001) |
| PART 1 — existing SO | PASS | quote `TEST G03 Tax 2` (7668347000001140166) → `EXISTS`, so_id 7668347000001242001 |
| PART 1 — gates block | PASS | quote `QT-2026-0026-V5-Clone-V1` (7668347000001218001, Draft) → `BLOCKED` "Quote Status is not Accepted, Credit: quote has no Payment Terms" + Governance_Log row `SO_Create_Blocked` |
| PART 2 — unclassified lines | PASS | `TEST G03 Tax 2` (line without Item Type / Billing Type) → `BLOCKED` "Fix these quote lines first", nothing created (2026-11-09) |
| PART 2 — gates block | PASS | `QT-2026-0026-V5-Clone-V1` → `BLOCKED` (Draft, no Payment Terms), nothing created (2026-11-09) |
| PART 2 — Sent quote (not yet Accepted) | PASS | `QT-2026-0045-V1` (7668347000001251001, Sent, acceptance uploaded) → `BLOCKED` "Quote Status is not Accepted" only (credit_ok true), Governance_Log `SO_Create_Blocked`, nothing created (2026-11-09) |
| G04-T1 6 goods / 3 vendors + 1 service | PASS | `QT-2026-0045-V1` (7668347000001251001, Accepted; `TEST G04 Account 2`, `TEST G04 Deal 1`, BOM-0011) → `CREATED`: 1 SO (id 7668347000001241002) with 7 lines, List Price = Selling Unit Price, Sub Total 1,932 = quote, Status Waiting for POs, Source Quote set, Books Sync Status Pending. 3 POs Draft linked to the SO: `- A` (Goods 1 Qty **2.2** = Purchase Qty × 100, Goods 2 3 × 50 = 370), `- B` (300), `- TEST G04 Vendor C` (210). Service line only on the SO. Account Prospect → Customer, Books_ID 1557917000000151003 (shr_ensure_books_id import). Governance_Log `Account_Became_Customer` (before/after snapshot, Actor Mohamed Gad) + `SO_Created` (2026-11-09) |
| G04-T2 double click | PASS | second run on `QT-2026-0045-V1` → `EXISTS`, same so_id and the same 3 po_ids, `po_failed` empty; logs show only searches, no POST → no new SO / PO (2026-11-09) |
| Button — existing SO | PASS | `QT-2026-0045-V1` → message "Sales Order ready (EXISTS), Purchase Orders: 3", nothing new (2026-11-09) |
| Button — blocked quote | PASS | `QT-2026-0026-V5-Clone-V1` (Draft) → "Cannot create Sales Order: Quote Status is not Accepted, Credit: quote has no Payment Terms" (2026-11-09) |
| G04-T3 recurring line | NOT RUN | waits Q1 (`agr_create_draft`) |

## Questions / blockers (Eid)
1. **`agr_create_draft`**: build it now inside G-04, or a stub until G-10 Phase C? Service_Agreement mandatory fields (`Services_Provided`, `Start_Date` / `End_Date`, `Fee_Frequency`, `Visit_Frequency`) are not on the quote line. **G04-T3 waits for this.**
2. **Subject format** for the SO and the POs — not in the sources. Built as a proposal: SO Subject = quote Subject (e.g. `QT-2026-0007-V1`), PO Subject = `<quote Subject> - <Vendor name>`. OK?
3. **Discount / Tax** of the quote line: copy to the SO lines? FIELD_DICTIONARY §9 lists only List Price + Quantity → built without them (proposal).
4. **Quote with only Recurring lines**: no SO, only the Agreement (proposal, built as result `NO_SO`)?
5. **Create Sales Order button**: visible to which profiles? Always, or only when `Quote_Stage` = Accepted (the function blocks non-Accepted quotes anyway)?
6. **Line with empty `Item_Type` / `Billing_Type`, or Goods line without Vendor / Purchase Qty / Vendor Unit Price** → create nothing and list the lines (proposal, built). OK?
7. **PO `Payment_Terms`**: Read and Write = Administrator + Procurement (CRM_DESIGN_SPEC §8 "Procurement completes"), all other profiles Read Only (proposal, built). OK?
8. **Owner of SO / POs**: records created through `conn_crm` get the connection user (Ahmed marwan) as Owner (Observed). Should the SO / POs be owned by the Quote owner (function sets `Owner`), or should `conn_crm` be re-authorised by another user? Not set in code yet.
9. **`Quote_Name`** (standard SO lookup → Quotes) exists next to the new `Source_Quote` (FIELD_DICTIONARY §9). Left empty and kept. Make `Quote_Name` Unused?

## Placeholders still open
- none (`conn_crm` used as in the existing functions).
