# CRM Closure — G1b Cleanup final wave (Gad) — evidence

Task: `gad/tasks/G1b.md` (Eid 2026-11-22). Dev org only (CRM org944865691, Books org 944873589). One record at a time by ID. Part 2 started after Marwan said his Visits tests are done (2026-11-22).

## Part 1
| # | Item | ID | Result | Date |
|---|---|---|---|---|
| 1 | Books PO-00003 | 1557917000000188001 | Deleted | 2026-11-22 |
| 1 | Books PO-00004 | 1557917000000189001 | Deleted | 2026-11-22 |
| 1 | Books PO-00005 | 1557917000000190001 | Deleted (Books PO list empty) | 2026-11-22 |
| 2 | CRM function `test` (automation, not shown as Associated; no warning on delete) | api_name `test` | Deleted | 2026-11-22 |

Code of `test` before delete:
```
void automation.test(Int id)
{
test = zoho.crm.getRecordById("Leads",id);
}
```
Kept: `test_retry_target` (Ammar's, called by `shr_retry_dispatch` — kept on purpose per A2 review).

## Part 2
| # | Item | ID | Result | Date |
|---|---|---|---|---|
| 3 | Books recurring of SA-0012 | 1557917000000205001 | Deleted (task said Stop; profile deleted instead) | 2026-11-22 |
| 3 | SA-0012 | 7668347000001609020 | Deleted | 2026-11-22 |
| 3 | SA-0011 | 7668347000001620061 | Deleted (Creator row 5015998000000022006 = Marwan) | 2026-11-22 |
| 4 | Quote QT-2026-0077-V1 | 7668347000001640001 | Deleted | 2026-11-22 |
| 4 | BOM-0015 | 7668347000001583335 | Deleted | 2026-11-22 |
| 4 | TEST G11 Upgrade Deal | 7668347000001583299 | Deleted | 2026-11-22 |
| 4 | TEST G11 Renewal Deal | 7668347000001583286 | Deleted | 2026-11-22 |
| 5 | Books recurring (SA-0008) | 1557917000000169005 | gone (not in All Recurring Invoices) | 2026-11-22 |
| 5 | Books recurring (SA-0009) | 1557917000000185005 | gone (not in All Recurring Invoices) | 2026-11-22 |
| 5 | Books recurring probe "TEST G10 probe 20261110163852" (Stopped, TEST G02 Account, no child invoices) | 1557917000000179001 | Deleted (G-10 probe of SA-0003 — not in the task list, deleted for "UAT with zero test data"); probe 1557917000000165004 not in the list (gone) — Books Recurring Invoices list empty | 2026-11-22 |
| 5 | Books INV-000001 | — | Deleted | 2026-11-22 |
| 6 | TEST G04 Account 1 | 7668347000001238001 | Deleted | 2026-11-22 |

## Final check (names starting `TEST`)
| Module | Result |
|---|---|
| Accounts | only `Test M03 Account 1` (Marwan's, owner Ahmed marwan — not Gad's) |
| Deals | empty |
| Quotes | empty |
| Sales Orders | empty |
| Purchase Orders | empty |
| Service Agreements | empty ("No Service Agreements found", Total Records 0) |

Checked in the CRM UI by Gad (search "TEST" in each module list view, 2026-11-22). COQL not run: Gad's MCP connector points to another org → Claude to confirm via MCP.
