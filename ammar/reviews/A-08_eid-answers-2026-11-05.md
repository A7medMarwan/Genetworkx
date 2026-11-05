# A-08 — Eid's answers (2026-11-05 14:07)
| Q | Decision |
|---|---|
| Q2 | No extra guard in A-08. Every task whose function writes Accounts (A-09, G-04, ord_create_sales_order) checks the data before writing (validation rules do not run on function/API writes — Observed by Ammar). |
| Q4 | Address dedup on **Billing Street only** (not City). |
| Q6 | Account stays unlocked for now; decide with A-09 (change requests). |
| Deletes | `acc_validate_cr`, `test_a08_probe_request` → **not now**; listed in `project/CLEANUP_LIST.md` for the cleanup task. |

Do the 6 follow-ups in `A-08_review-2026-11-05.md` + Q4 in one PR (A-08 only).
