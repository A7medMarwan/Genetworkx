# Report — G-06 — SO Confirmed → Books + Closed Won
Developer: Gad · Date: 2026-11-09 · Status: **In Progress — round 2 TESTED 2026-11-11: 7 Goods items, Q8 total, G06-T1 Books part PASS; waits Marwan M-02 Closed Won transition + Q15 (Ammar)** · earlier: Blocked by Q1b (built per Eid's answers; G06-T1 run 1: Books SO OK, POs refused 29032; fixes B1/B2 written, B2 PASS; open Q9, Q1b, Q8)

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| Push SO | function (standalone, `String so_id` → text) | `ord_books_push_so` | `src/deluge/ord_books_push_so.dg` — UNTESTED. SO Confirmed only. SO without Books_ID → `shr_ensure_books_id` (Account + each Product) → POST Books `salesorders` (customer_id, line_items item_id/quantity/rate) → `shr_integration_log` key `BOOKS_SO_<id>`, Retry_Function `ord_books_push_retry` → Books_ID. Failed → SO `Failed` + `shr_schedule_retry`, POs not sent. Then each **Approved** PO → `ord_books_push_po`. SO `Synced` / `Partial` (Q6 proposal) → Governance_Log `SO_Books_Push` → first time Synced: `shr_notify(Operations_Manager + Accountant)`. No Deal step, no SO link (Eid) |
| Push PO | function (standalone, `String po_id` → text) | `ord_books_push_po` | `src/deluge/ord_books_push_po.dg` — UNTESTED. Books_ID filled → SYNCED (no call). Vendor + Products via `shr_ensure_books_id` → POST Books `purchaseorders` (vendor_id, line_items) → log key `BOOKS_PO_<id>` → PO Books_ID + `Synced`, or `Failed` + `shr_schedule_retry` |
| Retry entry | function (standalone, `String log_id` → text) | `ord_books_push_retry` | `src/deluge/ord_books_push_retry.dg` — UNTESTED. Integration_Log row → SO id (PO row → Related_Sales_Order) → `ord_books_push_so` (idempotent). Branch in `shr_retry_dispatch` = Ammar (Eid) |
| SO After hook | change in G-05 function | `ord_so_after_transition` | UNTESTED. After the `SO_Confirmed` log → `ord_books_push_so` |

Test / probe items (not part of the design → cleanup list, Eid): functions `test_g06_probe_books` (`src/deluge/test_g06_probe_books.dg`, reads Books only) and `test_g06_probe_po_link` (`src/deluge/test_g06_probe_po_link.dg`, created 1 Draft PO in Books) and `test_g06_so_update` (`src/deluge/test_g06_so_update.dg`, diagnosis B1, wrote Books_ID on SO 7668347000001242047); Books SO **SO-00002** (id `1557917000000170001`, made by G06-T1 run 1 — real flow, Draft); Books PO **PO-00002** (id `1557917000000135004`, Vendor B, Draft, made by P1c); Books SO **SO-00001** (id `1557917000000146090`, Reference# `TEST_G06_PROBE_SO`, Customer `TEST G04 Account 2`, `TEST_Productgad` + `TEST_G06_PROBE_ITEM`, Draft); Books item `TEST_G06_PROBE_ITEM` (id `1557917000000146097`); Books PO **PO-00001** (id `1557917000000146115`, Vendor B, Draft).

## Observed (2026-11-09)
- Books SO form has no plain Save: only **Save as Draft** and **Save and Send** → SO-00001 saved as Draft (nothing sent to the customer).
- **P1a — Books UI "Convert to Purchase Order" on SO-00001 with `TEST_Productgad` (Item Type Sales Items):** Books asks "copy item descriptions?" → Yes → error *"No Purchase Item present in Sales Order, So cannot be converted to Purchase Order"*. No PO created.
  → Answer to G-02 Q7: a **sales-only Books item cannot be used for a PO** made from an SO. Products imported by `shr_ensure_books_id` (G-02) come in as Sales Items → POs for Goods lines would fail (→ Q1).
- **P1a-2 — Books-only test item** `TEST_G06_PROBE_ITEM` (id `1557917000000146097`, Goods, Item Type **Sales and Purchase Items**, Selling 100, Cost 50, Preferred Vendor `B`, Created Source User) added as a 2nd line on SO-00001 (Save as Draft).
- **P1a-3 — Convert to Purchase Order (UI) on SO-00001:** PO form opened with **only the purchase item** (`TEST_G06_PROBE_ITEM`, Qty 1, Rate **50 = item Cost Price**, not the SO rate); `TEST_Productgad` (Sales Items) left out. **Reference# auto-filled = `SO-00001`** (SO number). Vendor `B`, Delivery Address = Organization, Payment Terms default. Saved as Draft → **PO-00001** (id `1557917000000146115`, EGP 50.00). In the UI the only visible link to the SO is Reference#; whether the API has a real SO link field → P1b (API probe).
- **P1b run 2 (`test_g06_probe_books` v2, filtered keys, GET 200) — CONFIRMED:**
  - PO-00001 (1557917000000146115): `purchaseorder_number` = PO-00001 · `reference_number` = SO-00001 · `vendor_id` = 1557917000000147003 (B) · **`salesorders` = empty** · line `TEST_G06_PROBE_ITEM`: **`salesorder_item_id` = empty**, `item_type` = sales_and_purchases, `purchase_request_items` = empty.
  - SO-00001 (1557917000000146090): `reference_number` = TEST_G06_PROBE_SO · **`purchaseorders` = empty** · lines: `TEST_Productgad` `item_type` = sales, `TEST_G06_PROBE_ITEM` `item_type` = sales_and_purchases (both `product_type` = goods).
  - Item 1557917000000146097: `can_be_purchased` = true · **`track_inventory` = false** · `initial_stock` = empty · `purchase_rate` = 50.0 · preferred vendor B `item_stock` = 0.0.
  - **Result P1b:** a PO made with "Convert to Purchase Order" in the Books UI has **no API link** to the SO (both sides empty). The only link is the text `reference_number` = SO number. A real link may need `salesorder_item_id` on the PO line → **P1c** (create a PO through the API with that key, then read it back).
- **P1c (`test_g06_probe_po_link`, run once, so_line_item_id = 1557917000000146114):** POST `purchaseorders` → HTTP 201, code 0, "Purchase Order has been added." → **PO-00002** (id `1557917000000135004`, Draft, vendor B, `reference_number` SO-00001, line `TEST_G06_PROBE_ITEM` with `salesorder_item_id` sent). Read back: **PO `salesorders` = empty · line `salesorder_item_id` = empty · SO `purchaseorders` = empty.** → Books accepts the key on create and **drops it silently**; no link.
- **Conclusion P1 (task first step):** through the Books API we found **no way to link a PO to an SO** — neither UI "Convert to Purchase Order" (P1b) nor API create with `salesorder_item_id` (P1c). The only link that works = **`reference_number` = Books SO number** (what the UI convert itself does). → Q3.
- **P1b run 1 (`test_g06_probe_books` v1, full response, GET 200, code 0 for all three):** read from the console, text partly cut (superseded by run 2):
  - PO-00001: `reference_number` = `SO-00001`; line `salesorder_item_id` = `""` (empty); `salesorders` = `[]` (empty). → so far **no API link** from the UI-converted PO to the SO; only the Reference# text.
  - SO-00001 lines: `TEST_Productgad` `item_type` = `sales`; `TEST_G06_PROBE_ITEM` `item_type` = `sales_and_purchases`; both `product_type` = `goods`.
  - Item `TEST_G06_PROBE_ITEM`: `item_type` = `sales_and_purchases`, `product_type` = `goods`, `can_be_sold` = true, `can_be_purchased` = true, **`track_inventory` = false**, `initial_stock` = `""`; preferred vendor `B` (`vendor_id` 1557917000000147003) with `item_stock` = 0.0. → no stock figure while inventory tracking is off (→ Q2).

## Deviations from the task
- No PO ↔ SO link in Books (task: "each PO linked to the Books SO") — Eid 2026-11-09, no API link exists (P1b, P1c).
- No Deal → Closed Won step (task: "Deal Stage → Closed Won") — Eid 2026-11-09, the Deal closes by itself when the SO closes (Not Verified → G06-T1).

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| P1a — convert SO → PO in Books UI (Sales Items item) | FAIL (finding) | SO-00001: "No Purchase Item present in Sales Order" |
| P1a-3 — convert SO → PO in Books UI (Sales and Purchase item) | PASS | PO-00001 from SO-00001, purchase item only, Reference# = SO-00001 |
| P1b — PO ↔ SO link keys via API (UI-converted PO) | PASS (finding) | no link: PO `salesorders` empty, line `salesorder_item_id` empty, SO `purchaseorders` empty; only `reference_number` = SO-00001 |
| P1c — PO created via API with `salesorder_item_id` | PASS (finding) | PO-00002 created (201), key dropped: no link on PO or SO |
| P2 — item stock / item type via API | PASS (finding) | `track_inventory` = false, no stock figure → stock re-check removed (DECISION_LOG 2026-11-05) |
| Deploy check | FAIL → fixed | 2026-11-10: `ord_books_push_po` Save refused ("No. of arguments mismatch … ord_books_push_po (Line 136)") — the org function held the `ord_books_push_so` code; re-pasted from the repo |
| G06-T1 prep | PASS | SO `QT-2026-0045-V1` (7668347000001242047, SO Number 7668347000001242055): Draft → Submit → Sales Manager Approve → **Pending Accountant**; Books ID empty, Books Sync Status Pending, 3 POs; Deal `TEST G04 Deal 1` Stage **Solution Design** (before) |
| G06-T1 run 1 (2026-11-10 11:36) | **FAIL** | Accountant Approve on SO `QT-2026-0045-V1` (7668347000001242047) → Status **Confirmed**. Books: **SO-00002** created (id `1557917000000170001`, TEST G04 Account 2, 7 lines, Total **1,932.00** = Q8 gap vs CRM 1,909.60, Draft); Integration_Log row 17 `Push_SO` **Success**, key `BOOKS_SO_7668347000001242047`, Retry_Function `ord_books_push_retry`. **But the CRM SO kept Books ID empty + Books Sync Status `Pending`** (updateRecord on the SO did not save; result not checked by the code). POs `- A` (7668347000001267001), `- B` (7668347000001241013), `- TEST G04 Vendor C` (7668347000001253006): Books ID empty, Books Sync Status **Failed** (PO update works); no new PO in Books. Integration_Log rows 10–22 at 11:36. Deal `TEST G04 Deal 1` Stage still **Solution Design** (Eid's "closes by itself" not Observed → Q4/Q9) |
| G06-T1 run 2 (2026-11-10 13:51, `ord_books_push_so("7668347000001242047")` run by hand after fixes B1/B2) | FAIL (Q1b) — idempotency PASS | Return **`PARTIAL`** (12.85 s). Log: **no Books `salesorders` POST** (SO Books_ID filled → not sent again, no duplicate ✔). Each of the 3 POs (7668347000001267001, …1253006, …1241013): `ord_books_logged_id` check → vendor/product ids → **POST purchaseorders 400** (same Q1b refusal) → Integration_Log update → PO update 200 (Failed) → `shr_schedule_retry` (row update 200). SO update 200 (Partial) + Governance_Log `SO_Books_Push` 201 |
| G06-T2 | PARTIAL — Partial / Failed / Dead PASS · retry branch PASS (run 4, by hand) · alert email NOT RUN (Q15, Ammar) | Real Books rejection (review Q7). Cfg_Settings: `Retry_Max_Attempts` = **3**, `Admin_Alert_Emails` = gnetworx@outlook.com. Run 2 (13:51) → Attempts 2 Retrying; **run 3 (13:56, `ord_books_push_so` by hand, return `PARTIAL`, 12.90 s)** → Integration_Log rows **18** (PO `- B` 7668347000001241013) and **22** (PO `- A` 7668347000001267001): **Attempts 3, Status Dead, Next Retry At empty**, Last Error 29032. SO Partial, POs Failed. Attempts count = 1 Blueprint run (11:36) + 2 runs by hand (13:51, 13:56 — both in the function logs). PO `- TEST G04 Vendor C` (7668347000001253006, lines TEST G04 Goods 5 + 6, 210.00): Books ID empty, Books Sync Status Failed, last update 13:56. Alert email: **not received** — gnetworx@outlook.com Junk (only a Zoho multi-currency mail of 11/1), Inbox Focused list (nothing after 12:10 PM) and search "Integration failed" (no suggestions) → Q15. Not checked: automatic retry (no `shr_retry_dispatch` branch — Q11; retries were run by hand) |
| **G06-T1 run 4 — round 2 (2026-11-11 11:31, `shr_retry_dispatch("7668347000001369001")` = row 18)** | **PASS (Books part)** · Closed Won NOT RUN | Dispatch → new branch → `ord_books_push_retry` → `ord_books_push_so`: **no Books SO POST** (Books_ID filled) · GET Books SO-00002 for its number · 3 × POST purchaseorders **201**: **PO-00003** Vendor A EGP 370.00 (Books id 1557917000000188001, CRM PO 7668347000001267001) · **PO-00004** TEST G04 Vendor C EGP 210.00 (…189001, CRM …1253006) · **PO-00005** Vendor B EGP 300.00 (…190001, CRM …1241013) — all **Draft**, **Reference# SO-00002** (Eid Q3). CRM: 3 POs Books ID filled + **Synced**; SO 7668347000001242047 **Synced** (Books ID 1557917000000170001). Integration_Log rows 18 + 22 (+ Vendor C) **Success**, Attempts 4, Last Error / Next Retry At empty. Governance_Log `SO_Books_Push` 11:31. Notify: `shr_role_emails(Operations_Manager / Accountant)` returned no users → `shr_notify: empty email list, nothing sent` (Observed) → email delivery NOT RUN until users exist. Deal TEST G04 Deal 1 Closed Won → waits Marwan M-02 transition |

## Eid answers (2026-11-09, via Gad)
| Q | Eid's answer | What G-06 does |
|---|---|---|
| Q1 item type | POs carry **Goods** lines only; Services are not sent to POs | Same as G-04 (POs already hold Goods lines only). The Books item-type problem is **still open** → Q1b |
| Q3 PO ↔ SO link | **No link between PO and SO in Books** | POs pushed to Books on their own (vendor + lines), no SO link field, no `reference_number` rule. **Deviation from the task text** ("each PO linked to the Books SO") — by Eid's decision |
| Q4 Closed Won | **Not needed** — the Deal closes by itself when the SO closes | G-06 does **not** change the Deal Stage. **Deviation from the task text** — by Eid's decision. "Closes by itself" = Not Verified → checked in G06-T1 (Deal Stage after SO Confirmed, Observed) |
| Q5 retry branch | **Ammar adds** the branch in `shr_retry_dispatch` | G-06 passes its function name as `retry_function`; the retry part of G06-T2 waits for Ammar's branch |

## Review answers (`gad/reviews/G-06_answers-2026-11-09.md`, Claude — delegated) — taken where they agree with Eid
- **Q2 stock re-check:** removed per DECISION_LOG 2026-11-05 (Books items are non-inventory; stock check removed in G-04). Not built.
- **Q6 Books_Sync_Status:** accepted as built (Synced / Partial / Failed).
- **Q7 "Books down":** no connection change; G06-T2 uses a real Books rejection (a PO line whose Books item is Sales-only → Partial, Integration_Log row, retry scheduled, admin alert after the last attempt).

## Questions still open (Eid)
1. **Q9 — two different answers for Q1, Q3, Q4, Q5.** Eid's answers (via Gad, table above) and the review file `G-06_answers-2026-11-09.md` differ. **Built = Eid's answers.** Which one stands?

   | Q | Eid (built) | Review file |
   |---|---|---|
   | Q1 item type | POs carry Goods lines only (item-type problem not addressed → Q1b) | Before each PO push, make the Books item purchasable through the API (Sales and Purchase, purchase rate = Vendor_Unit_Price); first check the CRM↔Books sync does not undo it |
   | Q3 PO ↔ SO link | No link | PO `reference_number` = Books SO number |
   | Q4 Closed Won | Not needed — Deal closes by itself | Try a Stage update through the API on a TEST Deal; if refused, stop and report |
   | Q5 retry branch | Ammar adds it | Gad adds the one `if` branch |
2. **Q1b — BLOCKER, now Observed on the real flow (G06-T1 run 1):** all 3 POs of SO QT-2026-0045-V1 refused by Books, code 29032 "You cannot add items which have only Sales information in a Purchase Order". G06-T1 cannot PASS until this is decided. Earlier finding: `TEST_Productgad` (Goods in CRM) was imported to Books by G-02 as **"Sales Items"**; Books refused it on a PO: *"No Purchase Item present"* (P1a). Only "Sales and Purchase Items" work (P1a-3). Who fixes it: (a) Books / CRM–Books integration imports Goods as "Sales and Purchase Items", (b) items edited in Books, (c) the push does it (review file answer)?
3. **Q8 — what each Books line carries.** Built: item, quantity, rate only. **Not sent:** line discount and line tax (Books tax ids are not in the sources). Concrete case — test SO `QT-2026-0045-V1` (7668347000001242047): line 1 Discount 61.60, line 3 Tax 39.20 → CRM Grand Total **1,909.60**, Books SO expected **1,932.00** (Σ qty × list price). Send discount + tax (then give me the Books tax mapping) or keep as built?
4. **Q10 — Deal did NOT close by itself (Observed, G06-T1 run 1).** After SO `QT-2026-0045-V1` became Confirmed (11:36), Deal `TEST G04 Deal 1` (7668347000001238048) is still **Solution Design** (Blueprint shows only Mark as Lost). Eid's Q4 answer ("closes by itself when the SO closes") did not happen. Spec §5: "Closed Won set only by system at SO Confirmed". Choose: (a) G-06 sets Stage = Closed Won through the API (review file — test on this TEST Deal first), (b) Marwan adds a system transition in M-02, (c) the Deal closes at a later step (which one?).
5. **Q11 — retry rows wait forever until the branch exists.** Integration_Log rows 18 / 22 (+ PO `- TEST G04 Vendor C`) are **Retrying**, Next Retry At 11:51. `shr_retry_dispatch` has no branch for `ord_books_push_retry` → nothing runs and the rows stay Retrying (never Dead, no admin alert). G06-T2 (retry + admin alert) cannot PASS until the branch is added (Q5: Ammar or Gad?).
6. **Q12 — Books documents stay Draft.** The Books SO SO-00002 was created as **Draft** (Books shows "Mark as Confirmed"); POs would also be Draft. The CRM SO is Confirmed. Should the push also confirm the SO in Books (and issue the POs), or does the accountant do it in Books?
7. **Q13 — no CRM reference on the Books SO.** SO-00002 has no Reference# → the accountant cannot match it to the CRM SO. Proposal: Books SO `reference_number` = CRM SO Subject (`QT-2026-0045-V1`). OK? (Same field name Observed in P1b.)
8. **Q14 — test data left by G06-T1 run 1** (→ CLEANUP_LIST, nothing deleted by me): Books SO-00002 (1557917000000170001) · Integration_Log rows 10–22 of 2026-11-10 11:36 · CRM SO 7668347000001242047 Books_ID / Partial. Keep SO-00002 for the re-test after Q1b (the push reuses it, no duplicate — B2), or delete and re-test from zero?

9. **Q15 — Dead alert email not received (G06-T2).** Rows 18 + 22 became Dead at 13:56, so `shr_schedule_retry` called `shr_notify(Admin_Alert_Emails = gnetworx@outlook.com, "Integration failed after 3 attempts: Books / Push_PO", …)`. No such email in gnetworx@outlook.com (Junk, Inbox, search). `shr_notify` (A-06, Ammar) is UNTESTED in its header and sends `from: gnetworx@outlook.com` (Zoho needs a verified "from" address). The same inbox has an unread **"Organization Email Confirm…" from noreply@zohocrm.com at 9:40 AM today** — maybe the address is not confirmed yet in Zoho. Not Verified; I did not open it or change anything. Ammar / Eid: is gnetworx@outlook.com a confirmed Organization Email, and has `shr_notify` ever delivered a mail? G06-T2 alert part stays NOT RUN until then.

## Round 2 — Eid decisions 2026-11-10 16:48 (`gad/reviews/G-06_review-2026-11-10.md`) — built, UNTESTED, not yet in the org
| Decision | Built |
|---|---|
| Q1b Goods = Sales and Purchase at the source (G-02); existing items one by one; not in the push | New `ord_books_set_purchasable(books_item_id)` (PUT Books item: item_type sales_and_purchases, purchase_rate 0; Integration_Log `Item_Purchasable`). `shr_ensure_books_id`: after a NEW Products import with Item_Type Goods → calls it. Existing items: listed with `test_g06_list_goods_items`, updated one by one (table below) |
| Q9/Q3 PO reference = Books SO number | `ord_books_push_po(po_id, books_so_number)` → `reference_number`. `ord_books_push_so` takes the number from the create answer, or GET Books SO when it already exists |
| Q13 Books SO reference = CRM SO Subject | in `ord_books_so_payload` |
| Q8 line discount + line tax, Books tax ids in config | New `ord_books_so_payload(so_id)` builds the SO body: line `discount` = CRM line Discount (amount), line `tax_id` = Cfg_Settings `Books_Tax_ID_<CRM tax name>` via `shr_get_setting` (missing key → push stops, Governance_Log Missing_Setting). Test function `test_g06_update_books_so` sends the new body to SO-00002 (already in Books) and shows Books total vs CRM Grand Total |
| Q4/Q10 Deal Closed Won by the system at SO Confirmed | New `ord_close_deal_won(so_id)` → `shr_bp_transition("Deals", deal_id, "Closed Won", Map())`; not OK → Governance_Log `Deal_Closed_Won_Failed`. Called from `ord_so_after_transition` step Confirm (after the push). Waits for Marwan's M-02 transition |
| Q5/Q11 Gad adds the retry branch | `shr_retry_dispatch`: ONE `else if(retry_function == "ord_books_push_retry")` branch → `ord_books_push_retry(log_id)`. Nothing else changed in that function |
| Q12 Books SO / POs stay Draft | no change |
| Q13/Q14 cleanup | SO-00002 + rows added to `project/CLEANUP_TASK_2026-11-10.md` Wave 2 (G-06) |

**Probe P3 (2026-11-11 10:34) — PASS:** `ord_books_set_purchasable("1557917000000138072")` (TEST G04 Goods 1) → `OK` (PUT items 200, Integration_Log `Item_Purchasable` row created 201). Books item: Item Type **Sales and Purchase Items**, Cost Price EGP 0.00, Purchase Account تكلفة البضائع المباعة (set by Books itself — no account sent), Created Source Zoho CRM.
**Sync check (2026-11-11 10:36) — PASS:** CRM product TEST G04 Goods 1 (7668347000001238034) Description edited to "G06 sync check" → after 2 min the Books item is still **Sales and Purchase Items** (the CRM↔Books sync does not undo it).

**Existing Goods items made Sales and Purchase (one by one)** — list from `test_g06_list_goods_items` (2026-11-11 10:42, CRM Products Item_Type Goods with Books_ID: **7**):

| Product | CRM product id | Books item id | `ord_books_set_purchasable` |
|---|---|---|---|
| TEST G04 Goods 1 | 7668347000001238034 | 1557917000000138072 | **OK** (P3, 10:34) |
| TEST G04 Goods 2 | 7668347000001238036 | 1557917000000138082 | **OK** (2026-11-11 10:49:24) |
| TEST G04 Goods 3 | 7668347000001238038 | 1557917000000138092 | **OK** (10:49:37; run again by mistake 10:50:00 → OK, same log row updated) |
| TEST G04 Goods 4 | 7668347000001238040 | 1557917000000138102 | **OK** (10:58:39) |
| TEST G04 Goods 5 | 7668347000001238042 | 1557917000000138112 | **OK** (10:50:15) |
| TEST G04 Goods 6 | 7668347000001238044 | 1557917000000138122 | **OK** (10:50:27) |
| TEST_Productgad | 7668347000001084001 | 1557917000000128024 | **OK** (10:50:40) |

**All 7 existing Goods items = Sales and Purchase (2026-11-11).** CRM taxes (Products → Tax, Observed): ضريبة المبيعات 0 %, ضريبة القيمة المضافة 14 %.
Books items **not** in this list (not a CRM Goods product with Books_ID): Cable, Switch, TEST M05 Product 1, TEST G04 Service 1, TEST_G06_PROBE_ITEM (already Sales and Purchase, Books-only probe item).
**Deploy note 2026-11-11:** `ord_books_push_so` Save refused "No. of arguments mismatch … ord_books_push_po (Line 147)" → `ord_books_push_po` in the org still had 1 argument; it must be saved first with the 2nd argument `books_so_number`.

**Q8 tax data (Observed 2026-11-11):** CRM tax on SO line 3 (TEST G04 Goods 3) = **ضريبة القيمة المضافة 14 %** (39.20). Books active taxes: **VAT 14 %** id **1557917000000129001**, WHT / TDS 1 %. Cfg_Settings key therefore contains the Arabic CRM tax name with spaces (`Books_Tax_ID_ضريبة القيمة المضافة`); `shr_get_setting` searches `Name:equals:<key>` — Arabic + spaces in the search criteria = Not Verified (if not found → push stops with "Missing Cfg_Settings key …", nothing wrong is sent).

**Q8 config (2026-11-11):** Cfg_Settings row Key `Books_Tax_ID_ضريبة القيمة المضافة`, Value `1557917000000129001`, Description "G-06 Q8: Books tax id (VAT 14%) for CRM tax ضريبة القيمة المضافة (Eid 2026-11-10)" — found by `shr_get_setting` (Arabic + spaces in the search criteria work, Observed).
**Q8 test (2026-11-11 11:28) — PASS:** `test_g06_update_books_so("7668347000001242047")` → PUT salesorders/1557917000000170001 **200, code 0** "Sales Order has been updated". Books SO-00002: Ref# **QT-2026-0045-V1** · line 1 TEST G04 Goods 1 discount **61.60** (246.40) · line 3 TEST G04 Goods 3 tax_id 1557917000000129001 → **VAT (14 %) 39.20** · Sub Total 1,870.40 · **Total 1,909.60 = CRM Grand Total 1,909.60** · still Draft. Payload: line discount = CRM amount, tax only on the line whose CRM tax % > 0.

**Q16 (proposal, Gad):** Cfg_Settings key format for Q8 = `Books_Tax_ID_<CRM tax name>` (e.g. `Books_Tax_ID_VAT`), Value = Books tax_id. OK?

## Bugs found in G06-T1 run 1
- **B1 — SO Books_ID not saved, answer not checked.** Diagnosis 12:16 (`test_g06_so_update`, outside the Blueprint): `zoho.crm.updateRecord` Books_ID = 1557917000000170001 → **OK** (Modified_Time 12:16:31, Modified_By GNetworkx). SO now: Books ID **1557917000000170001**, Books Sync Status **Partial** (the Partial update of run 1 did save; the first screenshot showed Pending — Not Verified whether the page was not yet refreshed or only the Books_ID update was refused inside the Blueprint After → check the SO Timeline at 11:36). **Fix (UNTESTED):** every CRM update after a Books create now checks the answer; a refused SO update → Governance_Log `SO_Books_ID_Not_Saved`.
- **B2 — duplicate risk** when Books_ID stays empty after a Books create (a re-run would create a 2nd Books record). **Fix (UNTESTED):** new `ord_books_logged_id(key, id_key)` (`src/deluge/ord_books_logged_id.dg`) — before a Books create, `ord_books_push_so` / `ord_books_push_po` read the Success Integration_Log row of the same key and reuse the Books id found in its Response. SO 7668347000001242047 is no longer at risk (Books_ID set 12:16).
- **Fix B2 check (2026-11-10 13:44):** `ord_books_logged_id("BOOKS_SO_7668347000001242047","salesorder_id")` → **`1557917000000170001`** = the Books SO id → **PASS** (reads row 17's Response text). Fix B1 (answer check) NOT RUN — needs the next real push.
- **Governance_Log for SO 7668347000001242047 (Observed):** BP_Transition 10:22 · SO_Submit 10:24 · SO_SM_Approve 11:31 · **SO_Confirmed 11:36 · SO_Books_Push 11:36** ✔.
- **PO failure = Q1b, Observed:** Integration_Log rows 18 (PO `- B` 7668347000001241013, vendor 1557917000000147003) and 22 (PO `- A` 7668347000001267001, vendor 1557917000000161006): Books **code 29032 "You cannot add items which have only Sales information in a Purchase Order."**, Status **Retrying**, Attempts 1, Next Retry At 11:51 (retry branch not in `shr_retry_dispatch` → nothing runs). Payload rates = Vendor_Unit_Price (e.g. 2.2 × 100, 3 × 50) ✔.

## Placeholders still open
- none
