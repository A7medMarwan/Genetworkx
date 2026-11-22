# G1b — Cleanup final wave (Eid 2026-11-22 11:54)
Owner: Gad. Dev org only (CRM org944865691, Books org 944873589). One PR "CRM Closure G1b" with an evidence table (ID → deleted, date).
Source: gad/reviews/G1_review-2026-11-22.md + Eid's decision in project/DECISION_LOG.md.

## Part 1 — now
| # | What | Where | Done when |
|---|---|---|---|
| 1 | Delete PO-00003 (1557917000000188001), PO-00004 (…189001), PO-00005 (…190001) — Draft, ref SO-00002 (already deleted) | Books | Books PO list empty |
| 2 | Delete CRM function api_name `test` (last modified by GNetworkx 2026-11-03). First open it and paste the code in the PR body — if it is called from any workflow / button / schedule, STOP and report | CRM → Functions | not in the function list |

## Part 2 — as soon as Marwan says his tests are done (Eid 2026-11-22 11:57: UAT starts with zero test data)
| # | What | Where |
|---|---|---|
| 3 | Stop Books recurring 1557917000000205001 (SA-0012), then delete SA-0011 and SA-0012 | Books, then CRM |
| 4 | Delete G-11 upgrade test data (IDs from your G1 report) | CRM |
| 5 | Delete stopped recurring invoices 1557917000000165004 / 1557917000000169005 / 1557917000000185005 and INV-000001 | Books |

| 6 | Delete TEST G04 Account 1 (and anything still linked to it) | CRM |

After Part 2: COQL on Accounts / Deals / Quotes / Sales_Orders / Purchase_Orders / Service_Agreements for names starting `TEST` → must return 204; paste the result in the PR.
