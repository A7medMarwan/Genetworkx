# CRM Closure — G1 Cleanup Wave 1 + Wave 2 (Gad) — evidence

Source: `project/CRM_CLOSURE_PLAN.md` G1, `project/CLEANUP_TASK_2026-11-10.md` (Gad + Session 2), cleanup lists in `gad/reports/G-04…G-11_report.md`, `gad/reviews/G-09_review-2026-11-13.md`. Steps: `gad/reports/G1_Cleanup_steps.md`.
Done in the UI by Gad 2026-11-16 → 2026-11-19, one record at a time by ID (no list-view mass delete). Deleted CRM records are in the Recycle Bin (not emptied).
**Not yet checked via MCP** — the CRM connector in Gad's session points to another org (IDs `6171212…`). Claude: please check every ID below returns no record.

## Books (org 944873589)
| # | Item | Books id | Result |
|---|---|---|---|
| 1 | Recurring invoice (SA-0003 probe) | 1557917000000179001 | already Stopped |
| 2 | SO-00003 (CRM SO 7668347000001665001) | 1557917000000213002 | Draft — Books shows no Void on a Draft SO (menu: Convert to Invoice / Convert to PO / Clone / Delete / Lock) → **Deleted** |
| 3 | PO-00006 (CRM PO 7668347000001666001) | 1557917000000213009 | Draft — no Cancel / Void on a Draft PO (menu: Mark as Issued / Convert to Bill / Clone / Delete / Mark as Received / Lock) → **Deleted** |
| 4 | PO-00001 | 1557917000000146115 | Deleted |
| 5 | PO-00002 | 1557917000000135004 | Deleted |
| 6 | SO-00001 | 1557917000000146090 | Deleted |
| 7 | SO-00002 | 1557917000000170001 | Deleted |
| 8 | Item TEST_G06_PROBE_ITEM | 1557917000000146097 | Deleted |

## CRM — Wave 1 (G-07 / G-03)
| # | Item | ID | Result |
|---|---|---|---|
| 9 | Record Locking Configuration — Tenders (`LockTendersFromEnvelopesSubmitted`; Manually Enabled, All Profiles, Edit) | — | Deleted |
| 10 | Deal test1 | 7668347000000723035 | Deleted |
| 10a | Tender (test1) | 7668347000000882080 | Deleted |
| 10b | Tender (test1) | 7668347000000847738 | Deleted |
| 10c | Quote TEST G03 Tax 2 | 7668347000001140166 | Deleted |
| 10d | Quote TEST G03 Tax 1 | 7668347000001084004 | Deleted |
| 10e | COR-0003 | 7668347000001140147 | Deleted |
| 11 | TEST G07 Deal 1 + Tender | 7668347000000847748 / 7668347000000859001 | Deleted |
| 12 | TEST G07 Deal 2 + Tender | 7668347000000847784 / 7668347000000869002 | Deleted |
| 13 | TEST G07 Deal 3 + Tender | 7668347000000882028 / 7668347000000817003 | Deleted (Deal URL checked: not found) |
| 14 | TEST G07 Deal 5 + Tender | 7668347000000882162 / 7668347000000884004 | Deleted |
| 15 | TEST G07 Deal 6 + Tender (Sent-quote PR #88 merged) | 7668347000000882236 / 7668347000000865002 | Deleted |
| 16 | TEST G07 Deal 7 + Tender | 7668347000000882391 / 7668347000000905001 | Deleted |
| 17 | TEST G07 Deal 8 + Tender | 7668347000000926253 / 7668347000001008001 | Deleted (Deal URL checked: not found) |
| 18 | TEST G07 Deal 9 + Tender | 7668347000000926353 / 7668347000001022001 | Deleted |
| 19 | TEST G07 Deal 10 + Tender | 7668347000000926383 / 7668347000001013005 | Deleted |
| 20 | TEST G07 Deal 11 + Tender | 7668347000000926410 / 7668347000001030001 | Deleted |
| 21 | TEST G07 Deal 12 + Tender | 7668347000000926437 / 7668347000001033001 | Deleted |
| 22 | TEST G07 Deal 13 + Tender | 7668347000001051102 / 7668347000001024004 | Deleted |
| 23 | TEST G07 Deal 14 + Tender + SA-0004 | 7668347000001051148 / 7668347000001052002 / 7668347000001289305 | Deleted |
| 24 | TEST G07 Deal 15 + Quote + Tender | 7668347000001069038 / 7668347000001069117 / 7668347000000958007 | Deleted |

## CRM — Wave 2 (G-04 / G-05 / G-06)
| # | Item | ID | Result |
|---|---|---|---|
| 27 | Integration_Log rows 10–22, 23, 34–37 | — | Deleted |
| 28 | SO QT-2026-0045-V1 (Confirmed, 1,909.60, Books SO-00002) + POs - A (370) / - B (300) / - TEST G04 Vendor C (210) | 7668347000001242047 | Deleted |
| 29 | SO QT-2026-0045-V1 (G04-T1) + POs - A / - B / - TEST G04 Vendor C | 7668347000001241002 | Deleted |
| 29b | SO QT-2026-0045-V1 (Waiting for POs, 1,380, owner Ahmed marwan) | — | Deleted |
| 30 | SA-0009 (Expired) | 7668347000001436003 | Deleted |
| 31 | TEST G04 PO 1 | 7668347000001243001 | Deleted |
| 32 | TEST G04 SO 1 | 7668347000001242001 | Deleted |
| 33 | Quote QT-2026-0045-V1 (1,909.60) | 7668347000001242028 | Deleted |
| 34 | Quote QT-2026-0045-V1 (1,932; Negotiation Clones empty) | 7668347000001251001 | Deleted |
| 35 | BOM-0011 + TEST G04 Deal 1 | 7668347000001238079 / 7668347000001238048 | Deleted |
| 36 | TEST G04 1 (no PO / SO / Quote) | 7668347000001238022 | Deleted |
| 37 | TEST G04 Account 2 Deal | 7668347000001277056 | Deleted |
| 38 | SO QT-2026-0053-V1 | 7668347000001323004 | Deleted |
| 39 | TEST G05 PO 3 | 7668347000001238584 | Deleted |
| 40 | TEST G05 PO 2 | 7668347000001238563 | Deleted |
| 41 | TEST G05 SO 2 | 7668347000001238552 | Deleted |
| 42 | Quote QT-2026-0053-V1 | 7668347000001346001 | Deleted |
| 43 | BOM-0012 | 7668347000001289078 | Deleted |
| 44 | TEST G05 Deal 2 | 7668347000001289048 | Deleted |

## CRM — Wave 2 (G-09)
| # | Item | ID | Result |
|---|---|---|---|
| 45 | PO QT-2026-0079-V1 - A | 7668347000001666001 | Deleted |
| 46 | SO QT-2026-0079-V1 | 7668347000001665001 | Deleted |
| 47 | Quote QT-2026-0079-V1-Edit-V1 | — | Deleted |
| 48 | Quote QT-2026-0079-V1 | 7668347000001625015 | Deleted |
| 49 | TEST G09 Deal 4 (+ its BoM) | 7668347000001654030 | Deleted |
| 50–51 | New POs | 7668347000001576041 / 7668347000001649016 | Deleted |
| 52 | New SO | 7668347000001660001 | Deleted |
| 53 | SA-0014 | 7668347000001571010 | Deleted |
| 54–55 | Old POs | 7668347000001576032 / 7668347000001650001 | Deleted |
| 56 | Old SO | 7668347000001640014 | Deleted |
| 57 | SA-0013 | 7668347000001619005 | Deleted |
| 58 | QT-2026-0078-V1-Edit-V1 | 7668347000001656001 | Deleted |
| 59 | QT-2026-0078-V1 | 7668347000001649001 | Deleted |
| 60–62 | BOM-0016 + TEST G09 Deal 3 | 7668347000001583436 / 7668347000001583408 | Deleted |
| 63–68 | PO 7668347000001617001, SO 7668347000001616001, SA-0010 7668347000001571003, QT-2026-0075-V1 7668347000001610001, BOM-0014 7668347000001583136, TEST G09 Deal 2 7668347000001583108 | — | Deleted |
| 69–74 | POs 7668347000001483001 / 7668347000001484001, SO 7668347000001482001, QT-2026-0062-V1 7668347000001430010, BOM-0013 7668347000001420087, TEST G09 Deal 1 7668347000001420059 | — | Deleted |

## CRM — Wave 2 (G-10 / G-11 / Session 2)
| # | Item | ID | Result |
|---|---|---|---|
| 75 | SA-0001 (Account Test M03 Account 1, no Deal) | 7668347000001062651 | Deleted (Account is Marwan's → kept) |
| 76 | SA-0002 | 7668347000001289285 | Deleted |
| 77 | SA-0003 | 7668347000001289295 | Deleted |
| 78 | SA-0005 | — | Deleted |
| 79 | SA-0006 | 7668347000001420173 | Deleted |
| 80 | SA-0007 | 7668347000001420186 | Deleted |
| 81 | SA-0008 | 7668347000001476002 | Deleted |
| 82 | SA-0011 | 7668347000001620061 | **skipped** – used by Marwan's Visits tests (V-03 Creator row 5015998000000022006, Integration_Log 43 / 44, V-05 / V-07 / V-08 visits; V-05 T3d open) |
| 83 | Renewal Deal 0069 | 7668347000001522001 | Deleted |
| 84 | Renewal Deal 0074 | 7668347000001582002 | Deleted |

## Functions (Setup → Developer Hub → Functions)
| # | Function | Result |
|---|---|---|
| 85–98 | `test_g04_read_quote`, `test_g04_probe`, `test_g05_probe_release`, `test_g05_after_probe`, `test_g05_check_release`, `test_g05_read_log`, `test_g06_probe_books`, `test_g06_probe_po_link`, `test_g06_so_update`, `test_g06_list_goods_items`, `test_g06_update_books_so`, `test_g10_probe_recurring`, `test_g10_probe_create`, `test_g11_probe_coql` | Deleted |

Repo: the matching probe files `src/deluge/test_g05_*.dg`, `test_g06_*.dg`, `test_g10_*.dg`, `test_g11_probe_coql.dg` removed in this PR.

## Accounts
| # | Item | ID | Result |
|---|---|---|---|
| 99 | TEST G02 Account | 7668347000001140234 | Deleted |
| 100 | TEST G04 Account 1 | 7668347000001238001 | **skipped** – holds TEST G11 Upgrade / Renewal Deals, QT-2026-0077-V1, SA-0012 (kept) |
| 101 | TEST G04 Account 2 | 7668347000001238017 | Deleted (related lists empty) |

## Left in the org on purpose (Gad's test data)
- SA-0011 7668347000001620061, SA-0012 7668347000001609020 (Active, Books recurring 1557917000000205001 running) — Marwan's Visits tests.
- G-11 upgrade data: TEST G11 Upgrade Deal 7668347000001583299, TEST G11 Renewal Deal 7668347000001583286, BOM-0015, QT-2026-0077-V1 7668347000001640001, Account TEST G04 Account 1.
- Integration_Log rows 1–9, 24–33, 38–46 (not on the cleanup list).

## Questions to Eid
1. SA-0011 / SA-0012 + G-11 upgrade data: delete after Marwan's Visits tests or after UAT? (SA-0012 recurring 1557917000000205001 must be stopped first.)
2. Books PO-00003 / PO-00004 / PO-00005 (Draft, pushed from the deleted CRM SO 7668347000001242047) — delete?
3. Books recurring profiles 1557917000000165004 / 169005 / 185005 (Stopped) + INV-000001 (Draft) — delete or keep?
4. Test Products / Vendors (`TEST G04 Goods 1…6`, `TEST G04 Service 1`, `TEST_Productgad`, `TEST G04 Vendor C`), Books customers of the deleted Accounts, G-12 ST-0001…0004 — not on any list.
5. Integration_Log rows 24–33 / 38–42 point to records now deleted — delete in the final sweep?
