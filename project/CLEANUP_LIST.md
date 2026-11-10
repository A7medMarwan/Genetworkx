# Cleanup list (Eid 2026-11-05) — deleted later in one cleanup task, one item at a time by ID
IDs are read via MCP when the cleanup task is written. **Approved by Eid 2026-11-10 → see project/CLEANUP_TASK_2026-11-10.md (Wave 1 now, Wave 2 when each task is Ready).**

| Item | Type | Owner | Why |
|---|---|---|---|
| acc_validate_cr | function | Ammar (A-08) | replaced |
| test_a08_probe_request | function | Ammar (A-08) | test probe |
| test_a08_set_customer | function | Ammar (A-08) | test helper |
| test_a07_probe | function | Ammar (A-07) | test probe |
| test_a06_nonadmin + button TEST_A06_Log | function + button | Ammar / Eid (A-06) | non-Admin test |
| LockTendersFromEnvelopesSubmitted | Record Locking config | Gad (G-07) | Manual config cannot be turned off |
| bom_import_csv_spike + BOM-0005 | function + record | Marwan (M-08) | spike (keep until M-08 option is built) |
| TEST_* / TEST … records (Deals, BoMs, Quotes, Tenders, Sales Targets, Integration_Log) | records | all | test data — list by ID at cleanup time |
| ACR-0001 … ACR-0005 (TEST_A08_1 / TEST_A08_2) | records | Ammar (A-09) | A-09 test data |
| QT-2026-0026-V1 (outside BP_Quotes_Status) + QT-2026-0026/0040 test quotes | records | Marwan (M-11 / M-12) | test data |
| qte_check_quote_stage_values | function | Marwan (M-10) | check helper (keep until M-10 Verified) |
| ACR-0006 (TEST_A08_1) | record | Ammar (A-09) | A-09 rework test data |
| qte_check_picklist_values | function | Marwan (M-10) | check helper (M-10 Verified) |
| Deals TEST M12 Tender Deal + TEST M12 F ITSM, its auto Tender, quotes TEST M12 F Tender / TEST M12 F ITSM | records | Marwan (M-12) | follow-up test data |
| test_g05_probe_release, test_g05_after_probe, test_g05_check_release, test_g05_read_log | functions | Gad (G-05) | probes |
| TEST G05 SO 2, TEST G05 PO 2, TEST G05 PO 3 | records | Gad (G-05) | test data |
| test_g06_probe_books, test_g06_probe_po_link | functions | Gad (G-06) | probes |
| Books SO-00001 (1557917000000146090), PO-00001 (1557917000000146115), PO-00002 (1557917000000135004), item TEST_G06_PROBE_ITEM (1557917000000146097) | Books records | Gad (G-06) | probe data (one by one, approved list) |
| Big Deal Rule (7668347000000254001) | Deals workflow (Zoho sample, never executed — Observed 2026-11-10) | — (not from a task) | candidate, Eid OK needed |
