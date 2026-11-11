# Cleanup Wave 1 — Marwan
Task: `project/CLEANUP_TASK_2026-11-10.md` (Eid approved 2026-11-10 11:45) · Developer: Marwan · Status: Review (Wave 1 done)

Rules followed:
- Only my own items, deleted one record at a time by ID. No mass delete.
- Order: Integration_Log → SOs → Quotes → BoMs → Deal → Account → functions.
- The related lists of each record were read first. A record linked to a Wave 2 record is skipped, with the reason.

## Evidence
| Item | ID | Deleted (Y / skipped + reason) |
|---|---|---|
| Deal Test Marwan | 7668347000000747408 | Y (2026-11-11) |
| Deal TEST M02 Deal 1 | 7668347000000760308 | Y (2026-11-11) |
| Deal TEST M02 Deal 2 | 7668347000000764110 | Y (2026-11-11) |
| Deal TEST M03 Deal 2 | 7668347000000803223 | Y (2026-11-11) |
| Deal TEST M03 Deal 3 | 7668347000000887029 | Y (2026-11-11) |
| Deal TEST M04 Deal 1 | 7668347000000887126 | Skipped — holds BOM-0004 (Wave 2, M-05 retest) and QT-2026-0026 quotes (Wave 2) |
| Deal TEST M09 Deal 2 | 7668347000001067074 | Skipped — holds QT-2026-0040 quotes (Wave 2) |
| Quote Test Quote M10 | 7668347000001049279 | Skipped — its Deal is TEST M05 Deal 1 (Wave 2, M-05 retest); task: delete only if its Deal is Wave 1 |
| BoM BOM-0005 (Cancelled, on TEST M04 Deal 1, with its CSV attachment) | 7668347000001042012 | Y (2026-11-11) |
| Function bom_import_csv_spike | (no ID in the UI: name only) | Y (2026-11-11) |
| Function qte_check_quote_stage_values | (no ID in the UI: name only) | Y (2026-11-11) |
| Function qte_check_picklist_values | (no ID in the UI: name only) | Y (2026-11-11) |
| Function test_m11_probe_quote_count | (no ID in the UI: name only) | Y (2026-11-11) |

Check after the deletes (2026-11-11): Quotes and BoMs filtered on Deal Name = empty → none left over from the deleted Deals.

Not deleted in Wave 1:
- **Integration_Log:** none for these records. They are BoMs, Quotes and Deals with no Books push.
- **Wave 2 (later, when M-05 is Ready):**
  - TEST M03 Deal 1, Test M03 Account 1, BOM-0004, TEST M05 Deal 1 (with Test Quote M10).
  - TEST M04 Deal 1 (with its QT-2026-0026 quotes).
  - TEST M09 Deal 2 (with its QT-2026-0040 quotes).
  - The M-12 F1–F3 records.
  - The Client Script `bom_debug_save_probe` (Inactive). It is deleted after the M-05 retest.
