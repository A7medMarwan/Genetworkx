# Report — M-11 — Create Quote from BoMs + naming
Developer: Marwan · Date: 2026-11-05 · Status: Review

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| Deal No | field (Auto-Number, Deals, System Info) | `Deal_No` | No prefix, 4 digits (0001). Existing Deals numbered by Zoho. |
| qte_create_from_boms | function (Standalone, `string deal_id, string bom_ids`) | `qte_create_from_boms` | Deal must be in Quotation; each BoM must belong to the Deal and be Completed + Standard. Line: Product, Quantity = BoM Qty, **List Price = Line Cost ÷ Qty** (cost incl. waste), Markup % from **Cfg_Markup_Rules** (Business Line + Opportunity Type; no rule → error, no default in code), Waste %, Purchase Qty = Qty incl. Waste, Vendor = Selected Vendor, Vendor Unit Price, Item Type + Billing Type (= Default Billing Type) from the Product, Source BoM. Naming: `Quote_Base_No` = existing one of the Deal, else `QT-<current year>-<Deal_No>`; `Version_No` = Deal quotes without Parent Quote + 1; Subject `<base>-V<n>`. Payment Terms copied from the Account when set. Quote_Stage Draft. Governance_Log `Quote_Created`. Quote created through **API v6** (`POST /crm/v6/Quotes`, conn_crm). BoM ids accepted as `id1,id2` or a JSON list; a repeated id is used once. Code: `src/deluge/qte_create_from_boms.dg`. |
| qte_create_from_boms_kiosk | function (automation, `int deal_id, String bom_ids`) | `qte_create_from_boms_kiosk` | Kiosk wrapper → standalone; result written with `info`. Code: `src/deluge/qte_create_from_boms_kiosk.dg`. |
| Kiosk "Create Quote" | Kiosk (Deals) | `Create Quote` | GetRecords 1: Child module BoMs of the current Deal, BoM Status = Completed AND BoM Type = Standard, multiple records, mandatory selection, selection limit 100 (Zoho UI limit, not a business value), fields BoM No / Total Cost / BoM Owner. Screen 1 → function `qte_create_from_boms_kiosk` (deal_id = Deals - Deal Id, bom_ids = Multi GetRecords 1). |
| Create Quote button | Custom button (Deals, In Record, Details) → Kiosk | Button `Create Quote` — Description `BTN_Deals_CreateQuote` | Profiles: Administrator, Sales Representative, Sales Manager, Pre-Sales Engineer, Commercial Manager, Managing Director/GM. |

## Deviations from the task
- **Quote created with API v6 (invokeurl), not `zoho.crm.createRecord`:** createRecord uses the old line key `Product_Details` and does not support custom Quoted Items fields ("MANDATORY_NOT_FOUND Product_Details" — Observed).
- **Markup rule read from the whole Cfg_Markup_Rules table and matched in code:** Business Line values contain "&", which is unsafe in a search criteria.
- **Kiosk errors are not shown to the user:** Zoho made the Kiosk function `void` → an "ERROR: …" result only goes to the function log; the Kiosk closes without a quote. See Question 1.

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| M11-T1 | PASS | `TEST M04 Deal 1` (Quotation, Business Line set, ITSM): Execute with 2 Completed BoMs → "OK: … created with 2 lines". Line check on `QT-2026-0026-V1` (BOM-0006, Cable Qty 10, Waste 10 %, Vendor B 100): List Price 110 (1,100 ÷ 10), Markup 40 % (config), Selling 154, Amount 1,540, Purchase Qty 11, Item Type Goods, Billing One-time, Source BoM BOM-0006; Quote Base No QT-2026-0026, Version 1. (That first run had the same BoM id twice → 2 Cable lines; the function now ignores a repeated id.) |
| M11-T2 | PASS | Second quote → `QT-2026-0026-V2`, lines from BOM-0006 + BOM-0007. |
| M11-T3 | PASS | Kiosk list on the Deal shows only BOM-0006 / BOM-0007 (Completed, Standard); BOM-0002 / BOM-0005 (Cancelled) and BOM-0003 / BOM-0004 (Supplementary) not listed. |
| Kiosk end to end | PASS | Button Create Quote → select BOM-0006 + BOM-0007 → Done → `QT-2026-0026-V3` (Draft). First try failed: the Kiosk sends `["id1","id2"]` (Observed) → now read with `toJSONList()`. |
| Missing markup rule | PASS (guard) | Deal without Business Line → "ERROR: no default markup in Cfg Markup Rules for  / ITSM." |
| Supplementary BoM | PASS (guard) | BOM-0003 (Completed, Supplementary) → "ERROR: BOM-0003 is not a Completed Standard BoM." |
| M11-T2 + Kiosk v2 end to end (rework) | PASS | 2026-11-05: button Create Quote → Kiosk v2 → BOM-0006 + BOM-0007 → `QT-2026-0026-V4` (Draft, **kept unedited**). Line 1 Cable: Qty 10, Waste 10 %, Purchase Qty 11, Vendor B 100, List Price 110, Markup 40 %, Selling 154, Discount 0, Amount 1,540, One-time, Goods, Source BOM-0006. Line 2 Switch: Qty 2, Waste 0, Purchase Qty 2, Vendor A 2,650, List Price 2,650, Markup 40 %, Selling 3,710, Amount 7,420, One-time, Goods, Source BOM-0007. |

## Follow-up 2026-11-09 (duplicate version number) — done 2026-11-10
Observed in the 19:00 check-in: `TEST G04 Deal 1` had two quotes from BoMs named `QT-2026-0045-V1` (Version_No 1 twice).
- **Cause (Observed):** the read-only probe `test_m11_probe_quote_count` was run on `TEST G04 Deal 1`.
  - `zoho.crm.searchRecords("Quotes","(Deal_Name:equals:…)")` returns **1** quote: 7668347000001242028.
  - The Deals → Quotes related list returns **2** quotes: 7668347000001251001 (created 2026-11-09 12:05) and 7668347000001242028 (created 17:57).
  - The search still misses the first quote a day later, so this is not only a short index delay. The second create counted 0 quotes and was named V1 again.
- **Fix:** `qte_create_from_boms` now reads the quotes with `zoho.crm.getRelatedRecords("Quotes","Deals",deal_id)`, the same read that `dl_close_open_quotes` uses. Version_No = the highest Version_No of the quotes without Parent_Quote + 1 (before: the count + 1). No business change. The org code matches the repo.

| Test ID | Result | Note |
|---|---|---|
| Follow-up retest | PASS | 2026-11-10, `TEST M04 Deal 1` (V1–V5 and `V5-Clone-V1` already there). Create Quote (Kiosk) with BOM-0006, then again right after → **`QT-2026-0026-V6`** and **`QT-2026-0026-V7`** (Draft). The clone is not counted. |
| Probe | PASS (Observed) | `test_m11_probe_quote_count` output above (read-only). |

The existing test quotes were not renamed: the two `QT-2026-0045-V1` stay as they are. New test records: `QT-2026-0026-V6`, `QT-2026-0026-V7`.

## Questions / blockers
1. **Kiosk error message (review item 3): checked 2026-11-05 and skipped.** The Kiosk cannot show what the function returns (Observed): the Function element has only Argument Mapping and no output, and a Screen merge field (`#`) after the function lists only Kiosk / Users / Organization, nothing from the function. A refused create therefore still shows nothing to the user and is only written to the function log. Possible options: Kiosk Decision + message Screen before the function for the checks the Kiosk can read itself (Solution Phase = Quotation, Business Line set), or a notification. Not built; Eid or Claude to decide.
2. **Event type name** `Quote_Created` is not in any spec — OK?
3. **Quote_Base_No year** = current year when the Deal has no quote yet (= year of the first quote).

## Test records (not deleted)
`QT-2026-0026-V1` (2 Cable lines — duplicate-id test), `QT-2026-0026-V2`, `QT-2026-0026-V3`, `QT-2026-0026-V4` (rework T2, unedited); BoMs `BOM-0006`, `BOM-0007` (Completed).

## Placeholders still open
- (none)
