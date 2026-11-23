# CRM closure plan (Eid 2026-11-15) — close the CRM before the Creator phase
Rule: no new features. Each developer closes **his own** items, one PR per developer ("CRM Closure"), evidence table with IDs. Claude checks via MCP → Verified; Eid signs the CRM off.

## 1. Developers
| # | Who | Item | Source | Done when |
|---|---|---|---|---|
| A1 | Ammar | Cleanup **Wave 1** (functions, ACR-0001..0006, TEST_A08_* Accounts, TEST_A05 / A16 / A15 Deals, Big Deal Rule) | project/CLEANUP_TASK_2026-11-10.md | every ID returns no record (MCP) |
| A2 | Ammar | Cleanup **Wave 2** (A-11..A-14 test data + TEST_S2 Leads) | same | same — **Ready** 2026-11-22 (rating 4, set by Claude on Eid's instruction; Verified via MCP, PR #204, ammar/reviews/A2_rework_review-2026-11-22.md) |
| A3 | Ammar | A-13: paste the `Lead_Convert_Failed` notify code in the org + run the failure path once | ammar/reviews/A-followups_check-2026-11-12.md | Governance_Log row (mail = Pending) |
| A4 | Ammar | A-11 / A-12 Thursday → Sunday SLA + Due_Date test (next Thursday) | A-12 review | PASS with record names |
| A5 | Ammar | PR body filled (process) | HOW_WE_WORK | — |
| M1 | Marwan | Cleanup **Wave 2** (M-05 / M-12 / M-13 test data, DEBUG copies, `bom_debug_save_probe`, QT-2026-0045-V1-Edit-V1) | CLEANUP_TASK | IDs gone — **Ready** 2026-11-15 (rating 4, set by Claude on Eid's instruction; Verified via MCP, PR #169) |
| G1 | Gad | Cleanup **Wave 2** (G-04..G-11, G-09 test data; stop / void Books test docs first: recurring 1557917000000179001, SO-00003, PO-00006) | CLEANUP_TASK + G-09 review | IDs gone + Books docs void — **Ready** 2026-11-22 (rating 5, set by Claude on Eid's instruction; Verified via MCP, PR #233, gad/reviews/G1_review-2026-11-22.md); POs 3/4/5 + stopped recurring invoices wait for Eid |
| G1b | Gad | Cleanup final wave: Books PO-00003/4/5 + CRM function `test` now; SA-0011/12, G-11 data, stopped recurring invoices + INV-000001, TEST G04 Account 1 once Marwan finishes (before UAT) | gad/tasks/G1b.md | IDs gone |
| G2 | Gad | G-11 QB-1 layout rule (Renewal section when Is_Renewal or Opportunity_Type = ITSM) | G-batch_review-2026-11-12b | screenshot / MCP layout rule |
| G3 | Gad | G-10: Governance_Log + notify on every `agr_activate` FAILED | G-batch_review-2026-11-12 | test with a hand-made agreement |
| G4 | Gad | G-09: Accountant role from Cfg_Settings (not hardcoded) | G-09 review 2026-11-15 | org code shows shr_get_setting |
| G5 | Gad | G-07 Sent-quote gate PR (if still open) | gad/reviews/G-07_followup-2026-11-05.md | merged + test |

## 2. Eid / client (not developer work)
| # | Item | Status |
|---|---|---|
| E1 | shr_notify mail delivery | Pending (Eid 2026-11-12) |
| E2 | Client questions (CQ-27, 29, 34, 36, 39 + Drafts) | in Review (Eid) |
| E3 | Real users + roles (Commercial Manager, Accountant, Operations Manager, Sales…) for the final UAT | Eid / client |
| E4 | Data migration (customers / contacts, BRD US-1.3) — needs client files | plan when files arrive |
| E5 | G-08 bank guarantees ↔ Tender | **Verified** 2026-11-23 (Marwan, PR #248) — Create-SO Performance Bond gate now live |

## 3. Final UAT (after 1 + E3)
Non-Admin Session 3 = full regression with real roles: Lead → Deal → BoM → Quote (approval matrix) → SO / POs → Books → Agreement → renewal; plus the tests still NOT RUN for missing users (A-09 T6, M-12 Approve CM, G-03 COR approve, G-06 Ops/Accountant notify). Claude writes the session file when E3 is ready.
