# Cleanup Wave 2 — Marwan (CRM closure item M1)
Task: `project/CLEANUP_TASK_2026-11-10.md` (Wave 2) + `project/CRM_CLOSURE_PLAN.md` (M1) · Developer: Marwan · Status: Review (Wave 2 done 2026-11-15)

Rules followed:
- Only my own items, deleted one record at a time by ID. No mass delete.
- Order: Integration_Log → POs → SOs → Quotes (deepest clone first) → Tenders → BoMs → Deal → Account (only if no other Deal uses it) → functions / scripts.
- The related lists of each record were read first. Anything linked to another developer's record, a PO, Books, or a Service Agreement is skipped and written here with the reason.
- Child records with no ID in the task list (quotes / BoMs / SO / Tender of a listed Deal) are covered by "+ their Quotes / BoMs" / "their auto Tender" in the task; their IDs are written below from the record page.

## Evidence
Deleted = Y (date) / Skipped + reason.

### A. TEST M04 Deal 1 — 7668347000000887126
| Item | ID | Deleted |
|---|---|---|
| Quote QT-2026-0026-V5-Clone-V1-Clone-V1-Edit-V1 | not captured (name only) | Y (2026-11-15) |
| Quote QT-2026-0026-V5-Clone-V1-Clone-V1 | not captured (name only) | Y (2026-11-15) |
| Quote QT-2026-0026-V5-Clone-V1 | not captured (name only) | Y (2026-11-15) |
| Quote QT-2026-0026-V5 | not captured (name only) | Y (2026-11-15) |
| Quotes QT-2026-0026-V1 / V2 (Accepted, no Sales Order) / V3 / V4 / V6 / V7 | not captured (name only) | Y (2026-11-15) |
| BoM BOM-0004 | 7668347000000934042 | Y (2026-11-15) |
| BoMs BOM-0006, BOM-0007, BOM-0002 (+ any other on the Deal) | not captured (name only) | Y (2026-11-15) |
| Deal TEST M04 Deal 1 | 7668347000000887126 | Y (2026-11-15) |

### B. TEST M09 Deal 2 — 7668347000001067074
| Item | ID | Deleted |
|---|---|---|
| Quote QT-2026-0040-V4-Clone-V1-Clone-V1 | not captured (name only) | Y (2026-11-15) |
| Quote QT-2026-0040-V4-Clone-V1 | not captured (name only) | Y (2026-11-15) |
| Quotes QT-2026-0040-V4, V3 (+ any other on the Deal) | not captured (name only) | Y (2026-11-15) |
| BoM BOM-0009 (+ any other on the Deal) | not captured (name only) | Y (2026-11-15) |
| Deal TEST M09 Deal 2 | 7668347000001067074 | Y (2026-11-15) |

### C. TEST M12 Tender Deal — 7668347000001109067
| Item | ID | Deleted |
|---|---|---|
| Integration_Log rows of the SO | — | none (no related list rows, no Books ID) |
| Sales Order QT-2026-0042-V2-Clone-V1 (from the quote below) | 7668347000001244518 | Y (2026-11-15) |
| Quote QT-2026-0042-V2-Clone-V1 (Accepted; Sales Orders 1 = the SO above, other related lists empty; Account = Test M03 Account 1) | 7668347000001242006 | Y (2026-11-15) |
| Quotes QT-2026-0042-V2, V1 | not captured (name only) | Y (2026-11-15) |
| Quote TEST M12 F Tender | 7668347000001109082 | Y (2026-11-15) |
| Tender (auto, Go Decision) | not captured (name only) | Y (2026-11-15) |
| BoM(s) of the Deal | not captured (name only) | Y (2026-11-15) |
| Deal TEST M12 Tender Deal | 7668347000001109067 | Y (2026-11-15) |
| Governance_Log rows of these records | — | Kept: audit trail, not in the cleanup order |

### D. TEST M12 F ITSM — 7668347000001109121
| Item | ID | Deleted |
|---|---|---|
| Quote TEST M12 F ITSM | 7668347000001109133 | Y (2026-11-15) |
| Deal TEST M12 F ITSM | 7668347000001109121 | Y (2026-11-15) |

### E. TEST M05 Deal 1 — 7668347000000914207
| Item | ID | Deleted |
|---|---|---|
| Quote Test Quote M10 | 7668347000001049279 | Y (2026-11-15) |
| BoM(s) of the Deal | — | none on the Deal |
| Deal TEST M05 Deal 1 | 7668347000000914207 | Y (2026-11-15) |

### F. TEST M03 Deal 1 — 7668347000000803100
| Item | ID | Deleted |
|---|---|---|
| Quotes / BoMs of the Deal | — | none on the Deal |
| Deal TEST M03 Deal 1 | 7668347000000803100 | Y (2026-11-15) |
| Account Test M03 Account 1 (only if no Deal left — also the Account of TEST M12 Tender Deal → delete it last, after groups A–F) | 7668347000000803221 | Skipped — still has Deals of other developers (Gad / Ammar) |

### G. M-13 follow-up mistake (on Gad's record)
| Item | ID | Deleted |
|---|---|---|
| Quote QT-2026-0045-V1-Edit-V1 (only this quote, not its parent) | 7668347000001629001 | Y (2026-11-15) |

### H. Functions / scripts
| Item | ID | Deleted |
|---|---|---|
| Function test_m13_edit_copy | (name only in the UI) | Y (2026-11-15) |
| Client Script bom_debug_save_probe (Inactive) | (name only in the UI) | Y (2026-11-15) |
| M-05 DEBUG copies | — | none: the debug code was pasted into the live rule / script and removed (no separate copy found in Functions / Client Script) |

### I. Not in the task list — waiting for Eid's OK
| Item | ID | Status |
|---|---|---|
| Deal TEST M02 Deal 3 (Closed Won, M-02 follow-up) | 7668347000001404054 | Asked |
| Function test_m02_closed_won | (name only in the UI) | Asked |

## Check after the deletes
- Not run as a filter. IDs marked "not captured (name only)" were deleted from the Deal related lists without writing the id down; the Recycle Bin did not show the ids → Claude: please check these by name (COQL on Subject / Name).

## Questions
1. TEST M02 Deal 3 + `test_m02_closed_won` (M-02 report: "Wave 2 of M-02") are not in `CLEANUP_TASK_2026-11-10.md`. Delete them in this wave?
2. Repo: remove `src/deluge/test_m13_edit_copy.dg`, `test_m11_probe_quote_count.dg` (deleted in Wave 1) and `test_m02_closed_won.dg` (if Q1 = yes) so `src/` matches the org?
3. Account `Test M03 Account 1` 7668347000000803221 skipped: it still has Deals that look like Gad's / Ammar's (also the Account of TEST M12 Tender Deal and TEST M05 Deal 1). Who deletes it, and when — final sweep before UAT?

## Follow-up 2026-11-15 (review `marwan/reviews/M1-V00_review-2026-11-15.md`: items M1-1, M1-2, V00-2)
| Item | ID | Deleted |
|---|---|---|
| Deal TEST M02 Deal 3 (Closed Won; Account Test M03 Account 1 kept — final sweep) | 7668347000001404054 | Y (2026-11-15) |
| Function test_m02_closed_won | (name only in the UI) | Y (2026-11-15) |
| Repo: `src/deluge/test_m13_edit_copy.dg`, `test_m11_probe_quote_count.dg`, `bom_import_csv_spike.dg`, `test_m02_closed_won.dg` | — | Y (removed in this PR, functions gone from the org) |
| Creator Field Visits: records Test notes 5015998000000020004, Test 2 5015998000000020008, Test offline 5015998000000021004, T2 offline photos 5015998000000022004 | see IDs | Y (2026-11-15) |
| Creator Field Visits: workflow `v00_location_probe` | — | Y (2026-11-15) |
| Creator Field Visits: report `All_Spike_Visits` + form `Spike_Visit` | — | Y (2026-11-15) |
