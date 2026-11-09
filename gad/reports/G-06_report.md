# Report — G-06 — SO Confirmed → Books + Closed Won
Developer: Gad · Date: 2026-11-09 · Status: **In Progress — waits Eid Q1–Q7** (first step done: probes P1a–P1c; nothing built)

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| — | — | — | nothing built yet (probes first) |

Test / probe items (not part of the design → cleanup list, Eid): functions `test_g06_probe_books` (`src/deluge/test_g06_probe_books.dg`, reads Books only) and `test_g06_probe_po_link` (`src/deluge/test_g06_probe_po_link.dg`, created 1 Draft PO in Books); Books PO **PO-00002** (id `1557917000000135004`, Vendor B, Draft, made by P1c); Books SO **SO-00001** (id `1557917000000146090`, Reference# `TEST_G06_PROBE_SO`, Customer `TEST G04 Account 2`, `TEST_Productgad` + `TEST_G06_PROBE_ITEM`, Draft); Books item `TEST_G06_PROBE_ITEM` (id `1557917000000146097`); Books PO **PO-00001** (id `1557917000000146115`, Vendor B, Draft).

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
- none

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| P1a — convert SO → PO in Books UI (Sales Items item) | FAIL (finding) | SO-00001: "No Purchase Item present in Sales Order" |
| P1a-3 — convert SO → PO in Books UI (Sales and Purchase item) | PASS | PO-00001 from SO-00001, purchase item only, Reference# = SO-00001 |
| P1b — PO ↔ SO link keys via API (UI-converted PO) | PASS (finding) | no link: PO `salesorders` empty, line `salesorder_item_id` empty, SO `purchaseorders` empty; only `reference_number` = SO-00001 |
| P1c — PO created via API with `salesorder_item_id` | PASS (finding) | PO-00002 created (201), key dropped: no link on PO or SO |
| P2 — item stock / item type via API | NOT RUN | |
| G06-T1 | NOT RUN | |
| G06-T2 | NOT RUN | |

## Questions / blockers (Eid)
1. **Q1 — Books item type (from G-02 Q7):** Products imported to Books as **Sales Items** cannot go on a Books PO made from an SO (P1a). Which fix: (a) the CRM–Books integration sets Goods products as Sales + Purchase items, (b) the push sets the purchase information on the Books item, (c) other? Until then the PO push cannot work for any product.

2. **Q2 — stock re-check (CRM_DESIGN_SPEC §8 "re-check stock", Not Verified):** Books items come with `track_inventory` = false and no stock figure (P1b). What should "re-check stock" read, and what happens when stock is short (stop the push / alert / push anyway)? Until answered the re-check is skipped and written as NOT RUN.
3. **Q3 — Books PO ↔ SO link (task first step, P1b + P1c):** no API link exists (UI convert and API create both leave `salesorders` / `purchaseorders` / `salesorder_item_id` empty). Proposal: each pushed PO gets **`reference_number` = the Books SO number** (same as Books' own convert), and the CRM PO keeps its `Related_Sales_Order` lookup + its own `Books_ID`. OK, or another way?
4. **Q4 — Deal → Closed Won:** the Deal Blueprint (M-02, Marwan) has no transition to Closed Won (only Move to Solution Design + Mark as Lost); spec: "Closed Won set only by system at SO Confirmed". (a) Marwan adds a system transition (e.g. "Mark as Won", owner nobody can click) and G-06 runs it with `shr_bp_transition`, or (b) G-06 updates Stage directly through the API (Not Verified on a Deal inside a Blueprint)? I do not touch M-02.
5. **Q5 — retry branch:** `shr_retry_dispatch` (Ammar, A-06) needs one branch for the G-06 push function ("each real integration adds ONE branch"). Do I add it, or Ammar?
6. **Q6 — Books_Sync_Status meaning (proposal):** SO + all POs pushed → Synced · SO pushed, ≥ 1 PO failed → Partial · SO failed → Failed (POs not tried). OK?
7. **Q7 — G06-T2 "Books down":** how should I simulate it without inventing values (e.g. you pause `conn_books` for a few minutes)?

## Placeholders still open
- none
