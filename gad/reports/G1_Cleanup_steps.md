# G1 — Cleanup Wave 1 + Wave 2 (Gad) — step by step

Source: `project/CLEANUP_TASK_2026-11-10.md` (Gad section + Session 2 SA-0011), `project/CRM_CLOSURE_PLAN.md` G1, cleanup lists in `gad/reports/G-04…G-11_report.md`, `gad/reviews/G-09_review-2026-11-13.md`.
IDs come from the repo (read via MCP 2026-11-10 → 2026-11-13). **Not re-checked today** — if an ID opens "record not found", write `already gone` in the evidence table.

---

## 0. Rules (from the cleanup task — read once)
1. **One record at a time, by ID.** Never select many rows in a list view and delete.
2. **Order inside every chain:** Integration_Log rows → POs → SOs → Service Agreements / COR → Quotes → Tenders → BoMs → Deal → Account (Account only if no other Deal uses it). Functions / configs last.
3. **Before each delete open the record's related lists.** If a child belongs to another developer (Ammar / Marwan) or to a record that is NOT on this list → **do not delete it**, write `skipped – <reason>` in the evidence table.
4. Deleted records go to the Recycle Bin. **Do not empty the Recycle Bin.**
5. Governance_Log rows: **not deleted** (not in Eid's list — audit trail). Integration_Log rows: only the rows written below.
6. Write every ID you delete in the evidence table (section 9) as you go.

### How to open a record by ID
1. Open any record of that module (e.g. any Deal).
2. In the browser address bar the URL ends with `/<ID>` (19 digits).
3. Replace those 19 digits with the ID from this file → Enter.
4. Check the record name matches this file before deleting.

### How to delete one record (CRM)
1. On the record page, top right: click **⋯** (More actions) → **Delete**.
2. Confirm **Delete** in the popup.
3. Expected: the record closes and you go back to the list; opening the same URL again shows "record not found / deleted".
4. If Zoho refuses (locked / used elsewhere) → do not force it. Write `skipped – <exact Zoho message>`.

---

## 1. Zoho Books first (before the CRM records that point to them)
Books org: the one connected to CRM (Books IDs start with `1557917000000…`).

### 1.1 Recurring invoice probe `1557917000000179001` (SA-0003)
1. Books → **Sales → Recurring Invoices**.
2. Open the profile with id `1557917000000179001` (URL ends with this id; or open any profile and replace the id in the URL).
3. Look at the status:
   - **Stopped** → nothing to do (G-10 report says all probes are Stopped). Write `already Stopped`.
   - **Active** → click **Stop** → confirm. Expected status = Stopped.

### 1.2 Void Books SO-00003 + PO-00006 (G-09 F1 test data 4)
| Doc | Books id | CRM record |
|---|---|---|
| SO-00003 | 1557917000000213002 | SO 7668347000001665001 |
| PO-00006 | 1557917000000213009 | PO 7668347000001666001 |

Steps (each doc):
1. Books → **Sales → Sales Orders** → open **SO-00003**.
2. **⋯ / More** → **Void** (Books label may read *Mark as Void*) → confirm. Expected status = **Void**.
3. Books → **Purchases → Purchase Orders** → open **PO-00006**.
4. **⋯ / More** → **Cancel** / **Mark as Cancelled** (Books PO has no "Void" — label **Not Verified**, use the cancel/void option you see) → confirm. Expected status = **Cancelled**.
5. If an invoice / bill already exists on them, Books will refuse → write the message in the evidence table and stop (ask Eid).

### 1.3 G-06 Books test docs (all Draft) — delete
| Doc | Books id | What |
|---|---|---|
| SO-00001 | 1557917000000146090 | probe SO, Reference# TEST_G06_PROBE_SO |
| PO-00001 | 1557917000000146115 | probe PO, Vendor B (made from SO-00001) |
| PO-00002 | 1557917000000135004 | probe PO, Vendor B (P1c) |
| SO-00002 | 1557917000000170001 | real push of CRM SO 7668347000001242047 |
| Item TEST_G06_PROBE_ITEM | 1557917000000146097 | Books-only test item |

Order: **PO-00001 → PO-00002 → SO-00001 → SO-00002 → item** (item last: it is used on SO-00001 / PO-00001).
Steps (each): open the doc → **⋯ / More → Delete** → confirm. Expected: gone from the list.
- If Books says it is not Draft / cannot delete → use **Void** (SO) / **Cancel** (PO) instead and write which.
- Item: Books → **Items** → `TEST_G06_PROBE_ITEM` → **⋯ → Delete** (if refused because used in transactions → **Mark as Inactive**, write it).

> **Not in Eid's list (ask Eid, do nothing now):** Books POs **PO-00003 / PO-00004 / PO-00005** (pushed from CRM SO 7668347000001242047 in G-06), recurring profiles `1557917000000165004`, `1557917000000169005` (SA-0008), `1557917000000185005` (SA-0009) + child **INV-000001** (all Stopped), and the running recurring **`1557917000000205001`** (SA-0012, Active).

---

## 2. Wave 1 — G-07 Tenders (do first, oldest)

### 2.1 Record Locking config `LockTendersFromEnvelopesSubmitted`
1. CRM → **Setup** (gear) → in the Setup search box type **Record Locking** → open it.
2. Choose module **Tenders**.
3. Find the rule **`LockTendersFromEnvelopesSubmitted`** (Tender Phase IS Envelopes Submitted / Technically Qualified / Awarded).
4. Hover the rule → **⋯ / trash icon → Delete** → confirm.
5. Expected: the rule is no longer in the Tenders list. (Do **not** touch the Sales Orders rule `SO Waiting for POs` — it is the real G-05 rule.)

### 2.2 G-07 Deals (16 Deals) — for **each** Deal in this table:
1. Open the Deal by ID.
2. Scroll to related lists **Quotes**, **Tenders**, **BoMs**, **Sales Orders**, **Service Agreements**.
3. Delete children in this order: **Quotes → Tenders → BoMs** (one by one: open → ⋯ → Delete). Write each child ID (from its URL) in the evidence table.
4. Then delete the Deal.

| Deal | ID | Known children |
|---|---|---|
| test1 | 7668347000000723035 | read related lists |
| TEST G07 Deal 1 | 7668347000000847748 | its Tender |
| TEST G07 Deal 2 | 7668347000000847784 | its Tender |
| TEST G07 Deal 3 | 7668347000000882028 | its Tender |
| TEST G07 Deal 5 | 7668347000000882162 | its Tender |
| TEST G07 Deal 6 | 7668347000000882236 | its Tender (Wave 2 — Sent-quote PR #88 merged, so due now) + its Sent Quote |
| TEST G07 Deal 7 | 7668347000000882391 | its Tender |
| TEST G07 Deal 8 | 7668347000000926253 | its Tender |
| TEST G07 Deal 9 | 7668347000000926353 | its Tender |
| TEST G07 Deal 10 | 7668347000000926383 | its Tender |
| TEST G07 Deal 11 | 7668347000000926410 | its Tender |
| TEST G07 Deal 12 | 7668347000000926437 | its Tender |
| TEST G07 Deal 13 | 7668347000001051102 | its Tender |
| TEST G07 Deal 14 | 7668347000001051148 | its Tender + **SA-0004** (G-10 test: file on it) → delete SA-0004 before the Deal |
| TEST G07 Deal 15 | 7668347000001069038 | Quote "Quotes TEST G07 Deal 15" **7668347000001069117** → then its Tender |

Expected after each Deal: Deal URL = not found.

---

## 3. Wave 1 — G-02 / G-03

### 3.1 G-03 quotes + COR
1. Open Quote **TEST G03 Tax 1** `7668347000001084004` → related list **Credit Override Requests** → delete every COR row there (write ID).
2. Delete the quote.
3. Open Quote **TEST G03 Tax 2** `7668347000001140166` → same: COR rows first (G-03 report names **COR-0003**) → delete the quote.

### 3.2 Account TEST G02 Account `7668347000001140234`
**Do this in step 8** (Accounts are last). It has Books_ID — the Books customer stays (not in the list).

---

## 4. Wave 2 — G-04 / G-05 / G-06 (TEST G04 Deal 1 chain)

### 4.1 Integration_Log rows (before their records)
1. CRM → module **Integration_Log** (list view).
2. Delete these rows one by one (open → ⋯ → Delete): **rows 10 → 22** (2026-11-10 11:36, G-06 push of SO 7668347000001242047), **row 23**, **rows 34 → 37** (G-10).
3. Before deleting each row, check its record/key field points to one of the records in this file; if it points to something else → skip + reason.

### 4.2 SO `7668347000001242047` (QT-2026-0045-V1, SO Number 7668347000001242055 — G-06 Books push)
1. Open it → related list **Purchase Orders** → delete its 3 POs one by one (`- A`, `- B`, `- TEST G04 Vendor C`; write IDs).
2. Delete the SO.

### 4.3 SO `7668347000001241002` (the other QT-2026-0045-V1, G04-T1)
1. Open → related **Purchase Orders** → delete its 3 POs (`- A` 370, `- B` 300, `- TEST G04 Vendor C` 210).
2. Delete the SO.

### 4.4 SA-0009 `7668347000001436003` (from quote 7668347000001251001, Books recurring 1557917000000185005 = Stopped)
Open → check Contract Status = Expired → delete.

### 4.5 TEST G04 SO 1 / PO 1
1. PO **TEST G04 PO 1** `7668347000001243001` → delete.
2. SO **TEST G04 SO 1** `7668347000001242001` → delete.

### 4.6 Quotes on TEST G04 Deal 1
1. Quote `7668347000001242028` (QT-2026-0045-V1, G-04 rework) → related lists **Negotiation Clones** / **Sales Orders** must be empty → delete.
2. Quote `7668347000001251001` (QT-2026-0045-V1, G04-T1) → **check Negotiation Clones**: Marwan's copy `QT-2026-0045-V1-Edit-V1` `7668347000001629001` is **Marwan's** (M-13 cleanup). If still there → **skip this quote**, write `skipped – Marwan's Edit copy 7668347000001629001 still linked`.

### 4.7 BOM-0011 → TEST G04 Deal 1 `7668347000001238048`
1. Open the Deal → related **BoMs** → delete **BOM-0011** (write ID).
2. Check related lists are empty (or only skipped items) → delete the Deal. If a skipped quote is still there → skip the Deal too.

### 4.8 Other G-04 Deals
| Deal | ID |
|---|---|
| TEST G04 1 | 7668347000001238022 |
| TEST G04 Account 2 Deal | 7668347000001277056 |
For each: open → delete children in order (§0 rule 2) → delete the Deal.

### 4.9 G-05 chain (TEST G05 Deal 2 `7668347000001289048`)
1. SO `7668347000001323004` (QT-2026-0053-V1, SO Number 7668347000001323006, no POs) → delete.
2. **TEST G05 PO 3** `7668347000001238584` → delete. **TEST G05 PO 2** → open from SO 2's related POs → delete (write ID).
3. **TEST G05 SO 2** `7668347000001238552` → delete.
4. Quote **QT-2026-0053-V1** `7668347000001346001` → delete.
5. **BOM-0012** `7668347000001289078` → delete.
6. Deal **TEST G05 Deal 2** `7668347000001289048` → delete.

---

## 5. Wave 2 — G-09 test data (4 chains)

### 5.1 Test data 4 — TEST G09 Deal 4 (Books already voided in §1.2)
1. PO `7668347000001666001` (Cancelled - Edited) → delete.
2. SO `7668347000001665001` (Cancelled - Edited) → delete.
3. Quote **QT-2026-0079-V1-Edit-V1** (Draft — open from QT-2026-0079-V1 → Negotiation Clones; write ID) → delete.
4. Quote **QT-2026-0079-V1** `7668347000001625015` → delete.
5. Deal **TEST G09 Deal 4** → open from the quote's Deal field (write ID) → BoM in related list (if any) → delete → Deal → delete.

### 5.2 Test data 3 — TEST G09 Deal 3
1. New POs `7668347000001576041`, `7668347000001649016` → delete.
2. New SO `7668347000001660001` → delete.
3. **SA-0014** `7668347000001571010` → delete.
4. Old POs `7668347000001576032`, `7668347000001650001` → delete.
5. Old SO `7668347000001640014` → delete.
6. **SA-0013** `7668347000001619005` → delete.
7. Quote **QT-2026-0078-V1-Edit-V1** `7668347000001656001` → delete.
8. Quote **QT-2026-0078-V1** `7668347000001649001` → delete.
9. **BOM-0016** `7668347000001583436` → delete.
10. Deal **TEST G09 Deal 3** (ID not in repo — open from the BoM / quote Deal field, write ID) → delete.

### 5.3 Test data 2 — TEST G09 Deal 2 `7668347000001583108`
1. PO `7668347000001617001` → SO `7668347000001616001` → **SA-0010** `7668347000001571003` → Quote **QT-2026-0075-V1** `7668347000001610001` → **BOM-0014** `7668347000001583136` → Deal. Delete in that order.

### 5.4 Test data 1 — TEST G09 Deal 1 `7668347000001420059`
1. POs `7668347000001483001`, `7668347000001484001` → SO `7668347000001482001` → Quote **QT-2026-0062-V1** `7668347000001430010` → **BOM-0013** `7668347000001420087` → Deal. Delete in that order.

---

## 6. Wave 2 — G-10 / G-11 Service Agreements + Deals

| Record | ID | Note |
|---|---|---|
| SA-0001 | open from Service Agreements list (write ID) | G-10, edited |
| SA-0002 | 7668347000001289285 | Draft + Expired (Contract Status set by hand) |
| SA-0003 | 7668347000001289295 | Books recurring 1557917000000179001 — §1.1 first |
| SA-0005 | open from list (write ID) | G-10 |
| SA-0006 | 7668347000001420173 | G-11, TEST G04 Account 1 |
| SA-0007 | 7668347000001420186 | G-11, Terminated |
| SA-0008 | 7668347000001476002 | Terminated, Books recurring 1557917000000169005 Stopped |
| SA-0011 | 7668347000001620061 | Session 2, hand-made — **SKIP (2026-11-19):** now used by Marwan's Visits tests (V-03 Creator row 5015998000000022006, Integration_Log 43 / 44, V-05 / V-07 / V-08 visits; V-05 T3d still open) → ask Eid / Marwan |
| Renewal Deal (Deal No 0069) | 7668347000001522001 | Closed Lost |
| Renewal Deal (Deal No 0074) | 7668347000001582002 | Closed Lost (R2 v1 bug) |

Steps (each): open by ID → check related lists empty → ⋯ → Delete.
- SA-0004 is deleted in §2.2 (TEST G07 Deal 14). SA-0009 in §4.4. SA-0010 / 0013 / 0014 in §5.
- **Keep SA-0012** `7668347000001609020` (Active, Books recurring 1557917000000205001 running) and the G-11 upgrade data (TEST G11 Upgrade Deal 7668347000001583299, TEST G11 Renewal Deal 7668347000001583286, BOM-0015, QT-2026-0077-V1 7668347000001640001) — not in any cleanup list → question to Eid. Note: SA-0007 is the Previous Agreement of TEST G11 Upgrade Deal; if Zoho refuses because of the lookup → skip + reason.

---

## 7. Functions (CRM)
1. CRM → **Setup → Developer Hub → Functions**.
2. In the search box type the function name.
3. On the row → **⋯** (or hover) → **Delete** → confirm.
4. Expected: search shows **"No Matching Function Found"**.
5. If Zoho says it is associated with a workflow / button → **do not delete**, write `skipped – associated with <name>`.

| Function | Task |
|---|---|
| `test_g04_read_quote` | G-04 |
| `test_g04_probe` | G-04 |
| `test_g05_probe_release` | G-05 |
| `test_g05_after_probe` | G-05 |
| `test_g05_check_release` | G-05 |
| `test_g05_read_log` | G-05 |
| `test_g06_probe_books` | G-06 |
| `test_g06_probe_po_link` | G-06 |
| `test_g06_so_update` | G-06 |
| `test_g06_list_goods_items` | G-06 |
| `test_g06_update_books_so` | G-06 |
| `test_g10_probe_recurring` | G-10 |
| `test_g10_probe_create` | G-10 |
| `test_g11_probe_coql` | G-11 |

---

## 8. Accounts (last)
For each Account: open → related list **Deals** must be **empty** → delete. If any Deal is left (yours skipped, or Ammar's / Marwan's) → skip + reason.

| Account | ID | Watch |
|---|---|---|
| TEST G02 Account | 7668347000001140234 | — |
| TEST G04 Account 1 | 7668347000001238001 | SA-0006 / SA-0007 must be gone |
| TEST G04 Account 2 | 7668347000001238017 | Ammar's A-13 Deal `TEST G04 Account 2 - Cloud & Cyber-Physical Security` may still be there → then skip |

---

## 9. Repo + PR
1. Delete the probe files from the repo (same names as §7):
   `src/deluge/test_g05_after_probe.dg`, `test_g05_check_release.dg`, `test_g05_probe_release.dg`, `test_g05_read_log.dg`, `test_g06_list_goods_items.dg`, `test_g06_probe_books.dg`, `test_g06_probe_po_link.dg`, `test_g06_so_update.dg`, `test_g06_update_books_so.dg`, `test_g10_probe_create.dg`, `test_g10_probe_recurring.dg`, `test_g11_probe_coql.dg`.
2. Save the filled evidence table as `gad/reports/CRM_Closure_G1_report.md`.
3. One PR "CRM Closure (Gad)" from `gad` → `main`. Claude checks every ID via MCP → Verified.

### Evidence table (fill as you go)
| # | Item | ID | Result (Deleted / Void / Stopped / skipped – reason / already gone) |
|---|---|---|---|
| 1 | Books recurring | 1557917000000179001 | |
| 2 | Books SO-00003 | 1557917000000213002 | |
| 3 | Books PO-00006 | 1557917000000213009 | |
| … | | | |

---

## 10. Questions for Eid (not done in this cleanup)
1. Books PO-00003 / 00004 / 00005 (G-06 push) — void or keep?
2. Stopped Books recurring profiles 1557917000000165004 / 169005 / 185005 + INV-000001 — delete or keep?
3. G-11 upgrade data (SA-0012 Active + running Books recurring 1557917000000205001, TEST G11 Upgrade / Renewal Deals, BOM-0015, QT-2026-0077-V1) — stop + delete, or keep for UAT?
4. Test Products / Vendors (`TEST G04 Goods 1…6`, `TEST G04 Service 1`, `TEST_Productgad`, `TEST G04 Vendor C`) and G-12 Sales Targets ST-0001…0004 — not in any list.
