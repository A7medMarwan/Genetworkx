# Report — G-02 — CRM–Books integration + Products/Vendors sync
Developer: Gad · Date: 2026-11-08 · Status: Done — all tests PASS, all questions answered (Eid 2026-11-08)

## Checked before start (org, 2026-11-08)
| Item | Result |
|---|---|
| Books org `944873589` (GNetworkx) | Present |
| CRM connection `conn_books` (Zoho Books) | Present, connected (green) |
| Books taxes | VAT 14 % present. **WHT: only one tax "WHT / TDS" 1 %** — 3 % and 5 % not present (DECISION_LOG 2026-11-05 says WHT 1/3/5 %) → Q3 |
| Products `Books_ID` (M-05) | Present, empty on test product `TEST_Productgad` (Item Type Goods) before the test |
| `shr_ensure_books_id` in the org | **Empty stub** (`string standalone.shr_ensure_books_id() { return ""; }`, no parameters) → Q1 |
| `shr_integration_log` in the org | Present, 9 arguments: target, operation, source_module, source_id, idempotency_key (string), payload (map), response (map), status (string), retry_function (string) |
| CRM–Books integration (Books → Settings → Integrations → Zoho CRM) | **Already enabled before G-02 started** (not by Gad). "Configure Module to be Synced": Accounts & their contacts and stand alone Contacts ↔ Customers & contact persons = Active (last sync 08 Nov 2026 12:49, last push 12:50); Vendors ↔ Vendors = Active; Products ↔ Item = Active. Auto-update every 2 hours. "Sync Transaction Modules" (Invoice, Estimate, Sales Order, Purchase Order) = not enabled. "Automate Based on Deal Stage" = Do not Automate → Q2 |
| Vendors layout (Standard) | No `Books_ID` field and no System Info section before G-02 |

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| Vendors → Books ID | field | `Books_ID` (checked in Setup → APIs and SDKs → API names, custom field ✓) | Single Line 30, not Required, new section **System Info** at the bottom (UX_LAYOUT_STANDARD: read-only system fields in System Info). Administrator Read/Write, all other profiles Read Only |
| `shr_ensure_books_id` | function (deployed) | `shr_ensure_books_id(string module, string record_id)` | Ammar's code from `src/deluge/shr_ensure_books_id.dg` deployed (Eid 2026-11-08): `conn_books` + `944873589` filled, then Accounts + Vendors branches fixed to `data.customer_id` (Q4) |
| Integration: Accounts ↔ Customers | config | — | **Paused** (Eid 2026-11-08). Screen now shows "Paused" + Resume Sync |
| Integration: Vendors ↔ Vendors, Products ↔ Item | config | — | Active (left as found) |
| Integration: Sync Transaction Modules / Deal-stage automation | config | — | Not enabled / Do not Automate (left as found — not in the task) |
| WHT/VAT | — | — | No tax values in CRM code. Taxes stay in Books settings per customer/vendor |

## Deviations from the task
Deletion in Books (HOW_WE_WORK delete rule = one record at a time by ID):
- **Vendors:** Gad deleted **all Vendors** in Books in one bulk action (toast: "The selected customers have been deleted.") — Vendors were not in Eid's approval. Reported to Eid (Q6).
- **Customers (Q5, approved):** 2 deleted one at a time by ID; the rest deleted in **one bulk action** to save time, IDs not recorded. Kept: `TEST G02 Account` (`1557917000000140003`).

## Tests (2026-11-08, run from the function editor ▶)
| Test ID | Result (PASS / FAIL / NOT RUN) | Note |
|---|---|---|
| A07-T2 — before fix (Accounts `7668347000001140234`, twice) | FAIL | POST `.../books/v3/crm/account/7668347000001140234/import` → 201, same id both times, function returned `""`: response `{"code":0,"message":"success","data":{"customer_id":"1557917000000140003"}}` (`data.customer_id`, code expected `contact.contact_id`) |
| **A07-T2 — after fix** (same Account) | **PASS** | Run 1 (02:05 PM): `Books_ID` = `1557917000000140003` on `TEST G02 Account`. Run 2 (02:15): returned `1557917000000140003`, log shows only `zoho.crm.getRecordById` — no POST. Integration_Log: **one row** (`6`, key `BOOKS_IMPORT_Accounts_7668347000001140234`, Operation `Import_account`, Status **Success**, Attempts 3 = the 2 failed runs before the fix + the successful one, created 01:35, modified 02:05). Books → Customers: `TEST G02 Account` = `1557917000000140003` |
| **G02-T1** (Products, `TEST_Productgad` `7668347000001084001`) | **PASS** | Run 1 (01:40 PM): POST `.../crm/item/7668347000001084001/import` → 201, `Books_ID` = `1557917000000128024`. Run 2 (02:18): returned the stored id, only `getRecordById`, no POST. Books → Items: `TEST_Productgad`, Item Type **Sales Items**, Created Source Zoho CRM, EGP 200.00 (→ Q7). PO-push part → G-05/G-06 |
| Vendors — before fix (vendor "B" `7668347000000934028`) | FAIL | response `{"code":0,"message":"success","data":{"customer_id":"1557917000000127027"}}` → `""`, `Books_ID` empty |
| **Vendors — after fix** (vendor "B") | **PASS** | `Books_ID` = `1557917000000147003` (02:03 PM). Books → Vendors: "B" = `1557917000000147003`, Source Zoho CRM. New id ≠ `127027`: the old Books vendor was deleted (Deviations), so the import created a new one |

## Questions / blockers
1. **`shr_ensure_books_id` had no code in the org** (empty stub, no parameters).
   - **Eid 2026-11-08:** Gad deploys Ammar's code as-is, only `conn_books` + `944873589`. **Done.**
2. **Accounts ↔ Customers sync was Active**, the task says OFF.
   - **Eid 2026-11-08:** stop it. **Done — Paused** (Pause Sync; no OFF switch on the screen).
3. **WHT 3 % and 5 % missing in Books** (only "WHT / TDS" 1 %).
   - **Eid 2026-11-08:** not needed now — keep WHT 1 % only.
4. **Import response for Accounts and Vendors is `data.customer_id`** (Observed), not `contact.contact_id`.
   - **Eid 2026-11-08:** Gad edits the function. **Done:** Accounts + Vendors branches → `response_key = "data"`, `id_key = "customer_id"` (org + `src/deluge/shr_ensure_books_id.dg`), Products unchanged. Header → TESTED.
5. **Customers pushed by the Accounts sync (08 Nov 12:49–12:50)** — Books → Customers holds CRM test accounts such as `Test M03 Account 1`, `TEST_A08_1`, `TEST_A08_10`, `TEST_A08_2`, `TEST_A08_3` … (Ammar's / Marwan's test accounts — the CRM records are not touched).
   - **Eid 2026-11-08:** delete them in Books. **Done** (2 by ID, rest in bulk — Deviations + table below). Keep `TEST G02 Account` (`1557917000000140003`, created by `shr_ensure_books_id`).
6. **Vendors deleted in Books without approval (bulk).** Do the other CRM Vendors need re-import (via `shr_ensure_books_id`, or the Vendors ↔ Vendors sync that is still Active)?
   - **Eid 2026-11-08:** OK, no problem — no re-import needed now.
7. **Books item type = "Sales Items"** for `TEST_Productgad` (CRM Item Type = Goods). Not Verified whether a sales-only item can be used on a Books Purchase Order (G-05 pushes POs for Goods lines). Check in G-05, or set the item type in the integration now?
   - **Eid 2026-11-08:** leave it — check in G-05.

## Next steps
1. Update the function header (line 3) in the org to match the repo.
2. Q6 + Q7 answered by Eid (OK; item type → G-05).
3. TASK_BOARD G-02 → Review.
4. PR — after PR #90 (G-03) is merged (one PR per task).

## Deleted in Books (2026-11-08)
| What | Books id | How | Approved by Eid? |
|---|---|---|---|
| All Vendors in Books | (not recorded) | one bulk delete from the list | **No** — Eid approved Customers only |
| Customer `Test M03 Account 1` | `1557917000000119003` | one at a time | Yes (Q5) |
| Customer `TEST_A08_1` | `1557917000000119027` | one at a time | Yes (Q5) |
| All other sync-pushed Customers (`TEST_A08_10`, `TEST_A08_2`, `TEST_A08_3`, …) | (not recorded) | **one bulk delete from the list** (time) | Yes (Q5) — but not one at a time |

## Placeholders still open
- none — `{{CONN_BOOKS}}` = `conn_books`, `{{BOOKS_ORG_ID}}` = `944873589` (PLACEHOLDERS.md, Ready 2026-11-05)
