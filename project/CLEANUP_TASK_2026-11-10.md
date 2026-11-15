# Cleanup task (Eid approved 2026-11-10 11:45)
IDs read via MCP 2026-11-10 (COQL). Each developer deletes **only his own items**, **one record at a time by ID**, no mass delete. Deleted records go to the Recycle Bin (recoverable for a period — Not Verified exact days).

## Why two waves
Records still used by an **open** task / follow-up / retest are needed as test fixtures. Deleting them now = rebuilding them later.
- **Wave 1 = now:** items of tasks that are Ready/Verified with no open follow-up.
- **Wave 2 = when that task becomes Ready:** the owner deletes his remaining test items as part of reaching Ready (Claude checks it in the Verified step). Anything still left → one final sweep before UAT.

## Order (always)
Integration_Log rows of the record → POs → SOs → Service Agreements / COR → Quotes → Tenders → BoMs → Deal → Account (only if no other Deal uses it). Then functions / buttons / configs. Read each record's related lists before deleting; if it links to a **Wave 2** record, skip it and write why in the PR.

## Ammar
**Wave 1 (now)**
- Functions: `acc_validate_cr`, `test_a08_probe_request`, `test_a08_set_customer`, `test_a07_probe`, `test_a06_nonadmin` + button `TEST_A06_Log` (read IDs in Setup → Functions; write them in the PR).
- ACR-0001 7668347000001068001 · ACR-0002 7668347000001068030 · ACR-0003 7668347000001068141 · ACR-0004 7668347000001068161 · ACR-0005 7668347000001068168 · ACR-0006 7668347000001108184
- Accounts TEST_A08_1 7668347000000889403 · _2 7668347000000933104 · _3 7668347000000933118 · _4 7668347000001043037 · _5 7668347000001043064 · _6 7668347000001043067 · _7 7668347000001043069 · _8 7668347000001043108 · _10 7668347000001043175 (after the ACRs)
- Workflow **Big Deal Rule** 7668347000000254001 (Zoho sample, never executed — Eid OK 2026-11-10; found in A-13 review)
- Deals TEST_A05_Deal 7668347000000747478 · TEST_A16_1 7668347000000933009 · _2 7668347000000933021 · _3 7668347000000933035 · _4 7668347000000933051 · TEST A15 Admin Deal 7668347000001355018 (name has hidden RLM characters — delete by ID)

**Wave 2 (A-11 / A-12 / A-13 Ready)** — A-11 + A-12 Ready 2026-11-11: their items are due now; A-13 items wait
- Function `ld_conversion_probe` (A-13 probe, PR #110). `ld_conversion_snapshot` = live A-13 function → **keep** (Claude 2026-11-15)
- Added 2026-11-15 (Claude, IDs via MCP): Lead TEST_A11_13 7668347000001237096, Lead TEST_A13_F1 7668347000001676168; Contacts TEST_A10_1..5, TEST_A11_ACC3, TEST_A11_C3, TEST_A11_C4, TEST_A13_5 (IDs in ammar/reviews/CRM-Closure_review-2026-11-15.md); functions `test_a12_set_due`, `ld_converted_status_probe`. Keep `test_retry_target` (called by shr_retry_dispatch) until the final sweep. `acc_validate_cr` item = template 933106, already gone — keep live `acc_validate_cr1`.
- Accounts TEST_A11_ACC 7668347000001108733 · ACC2 7668347000001237029 · ACC3 7668347000001237045 · ACC4 7668347000001237063 + A-11/A-12 test Leads
- **Test Leads of Ammar (list view 2026-11-12, names + Created Time only — IDs to be read by Claude via MCP/COQL, Ammar has no ID column in the list view; converted Leads are not visible in the list):**
  - A-14: Exhibition1 (11 Nov 11:47) · Web1 (14:47) · Web2 (14:49) · Mob1 (14:56) · Sample One / Two / Three (12 Nov 13:19, import example) · Imp1 + Imp2 (03:08 PM, 2 Non-Qualified) · Imp1 (03:10 PM, Non-Qualified) · Imp2 (03:10 PM, New)
  - A-13: TEST_A13_R7 (11 Nov 17:34) · TEST_A13_10 · _11 · _12 (10 Nov) — R1–R6, R8–R12 were converted (their Deals / Accounts / Contacts are in the Deals row below / to be added with IDs)
  - A-12: TEST_A12_1 … TEST_A12_8 (9–10 Nov)
  - A-11: TEST_A11_1 … _12, _14, I1–I3, J1–J3, K1–K3, L1–L3 (8–10 Nov)
  - **A-13 Accounts made by the conversion tests, not in the ID list below (Accounts list view 2026-11-12, name · Website · Created; IDs to be read by Claude via MCP):** TEST_A13_R9_Co (d13rco3.com, 12 Nov 08:18) · TEST_A13_R10_Co (a13rco10.com, 08:25) · TEST_A13_R11_Co (a13r11.com, 08:32) · TEST_A13_R3_Co (a13rco3.com, 11 Nov 16:46) · TEST_A13_R2_Co (a13rco2.com, 16:20) · TEST_A13_R_Co ×3 (a13rco.com 16:08, a14rco.com 17:00, c13rco.com 17:29) · TEST_A13__R_Co (b13rco.com, 17:13) · TEST A13 Co 15 (10 Nov 16:46) · TEST A13 Eighth Co (eighthtest.com, 14:10) · TEST A13 Seventh Co (seventhtest.com, 14:04). Their Deals: search `TEST_A13_R` in Deals.
  - **A-13 Deals (Deals list view 2026-11-12, names + Closing Date; IDs to be read by Claude via MCP; some may be among the 6 Deal IDs below):** TEST_A13_R9_Co - Managed IT Services & Outtasking (Dec 12) · TEST_A13_R9_Co - Cloud & Cyber-Physical Security (Nov 19) · TEST_A13_R11_Co - Managed IT… (Dec 12) · TEST_A13_R10_Co - Managed IT… (Nov 27) · TEST_A13_R3_Co - Telecom & Cabling Infrastructure (Dec 11) · TEST_A13_R2_Co - Managed IT… (Dec 11) · TEST_A13_R_Co ×3 (Dec 11, Nov 26, Nov 30) · TEST_A13__R_Co (Nov 26) · TEST A13 Co - Managed IT… (Nov 30) · TEST A13 Co 13 / 14 / 15 · TEST A13 Third / Fourth / Sixth Tender / Seventh / Eighth / Ninth Co - … · TEST A13 Tender Co (Jan 8 2027) · TEST A13 Manual (Account TEST G04 Account 2) · `TEST G04 Account 2 - Cloud & Cyber-Physical Security` (Nov 23; Account is Gad's, name looks like an A-13 conversion: Gad or Ammar?)
  - Question: `TEST A02 Lead` (company test, created by GNetworkx 2 Nov) is A-02's test record — Wave 1 or later?
- TEST A13 Deals 7668347000001237331, 7668347000001237362, 7668347000001237420, 7668347000001277011, 7668347000001277035, 7668347000001277091 + Accounts TEST A13 Co 7668347000001237329, Tender Co 7668347000001237360, Third Co 7668347000001237418, Fourth Co 7668347000001277009, Sixth Tender Co 7668347000001277089

## Marwan
**Wave 1 (now)**
- Functions `bom_import_csv_spike`, `qte_check_quote_stage_values`, `qte_check_picklist_values`, `test_m11_probe_quote_count` (M-11 Ready) + BoM BOM-0005 7668347000001042012
- Deals Test Marwan 7668347000000747408 · TEST M02 Deal 1 7668347000000760308 · TEST M02 Deal 2 7668347000000764110 · TEST M03 Deal 2 7668347000000803223 · TEST M03 Deal 3 7668347000000887029 · TEST M04 Deal 1 7668347000000887126 · TEST M09 Deal 2 7668347000001067074 + their Quotes/BoMs (incl. Quote "Test Quote M10" 7668347000001049279 if its Deal is Wave 1)
- BoMs: delete a BoM only if its Deal is in this Wave 1 list.

**Wave 2**
- M-05 / A-15 retest: TEST M03 Deal 1 7668347000000803100, Account Test M03 Account 1 7668347000000803221, BOM-0004 7668347000000934042, TEST M05 Deal 1 7668347000000914207
- M-12 F1–F3: TEST M12 Tender Deal 7668347000001109067, TEST M12 F ITSM 7668347000001109121, Quotes TEST M12 F Tender 7668347000001109082, TEST M12 F ITSM 7668347000001109133, their auto Tender; QT-2026-0026 / 0040 quotes (M-11)

## Gad
**Wave 1 (now)**
- Record Locking config `LockTendersFromEnvelopesSubmitted`
- Deals test1 7668347000000723035 · TEST G07 Deal 1 7668347000000847748 · 2 7668347000000847784 · 3 7668347000000882028 · 5 7668347000000882162 · 7 7668347000000882391 · 8 7668347000000926253 · 9 7668347000000926353 · 10 7668347000000926383 · 11 7668347000000926410 · 12 7668347000000926437 · 13 7668347000001051102 · 14 7668347000001051148 · 15 7668347000001069038 (+ Quote "Quotes TEST G07 Deal 15" 7668347000001069117, their Tenders)
- Account TEST G02 Account 7668347000001140234 · Quotes TEST G03 Tax 1 7668347000001084004, TEST G03 Tax 2 7668347000001140166 (+ COR rows on them)

**Wave 2**
- G-07 Sent-quote PR: TEST G07 Deal 6 7668347000000882236
- G-04 header: TEST G04 1 7668347000001238022, TEST G04 Deal 1 7668347000001238048, TEST G04 Account 2 Deal 7668347000001277056, Accounts TEST G04 Account 1 7668347000001238001 / 2 7668347000001238017
- G-05 (**Ready 2026-11-10 → delete now with Wave 1**): TEST G05 Deal 2 7668347000001289048, TEST G05 SO 2, PO 2, PO 3, `test_g05_*` functions, BOM-0012 7668347000001289078, QT-2026-0053-V1 7668347000001346001 + SO 7668347000001323004
- G-06: SO 7668347000001242047 (QT-2026-0045-V1, Books push test) + its Books SO **SO-00002 1557917000000170001** (kept for the re-test after Q1b, review 2026-11-10 Q14) + Integration_Log rows 10–22 of 2026-11-10 11:36
- G-06 round 2: functions `test_g06_list_goods_items`, `test_g06_update_books_so` (read IDs in Setup → Functions)
- G-06: `test_g06_*` functions + Books SO-00001 1557917000000146090, PO-00001 1557917000000146115, PO-00002 1557917000000135004, item TEST_G06_PROBE_ITEM 1557917000000146097
- G-10/G-11 (Gad, when Ready): SA-0002 7668347000001289285, SA-0003 7668347000001289295 (stop Books recurring 1557917000000179001 first if running), Renewal Deals 7668347000001522001 + 7668347000001582002, function `test_g11_probe_coql`
- G-10: SA-0001

## Integration_Log (22 rows today)
Each row is deleted with its record (first in the order). Rows of Wave 2 records stay.

## Evidence (one PR per developer: "Cleanup Wave 1")
Table: item · ID · deleted (Y / skipped + reason). Claude checks every ID via MCP (must return no record) → Verified.
- Session 2 test data (owner of the cleanup: Ammar for Leads, Gad for SA): Leads `TEST_S2_CALL` 7668347000001620001, `TEST_S2_NOCALL` 7668347000001620036 (+ the Call 7668347000001583271); SA-0011 7668347000001620061 (hand-made, Contract Status set by hand)
- Marwan (M-13 follow-up): Quote `QT-2026-0045-V1-Edit-V1` 7668347000001629001 (made by mistake), function `test_m13_edit_copy`; M-05 DEBUG copies + `bom_debug_save_probe`
