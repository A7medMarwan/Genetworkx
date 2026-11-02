# M-02 — Rework (review 2026-11-02 15:35, Eid + Claude)
Status: **Rework**. Fix all points, push to your branch, update the same PR.

## What the org shows (MCP)
- 0 Quotes in the org; no Deal has ever reached Closed Lost or Solution Design (`test1`, `Test Marwan` = Discovery).
- 0 Governance_Log rows from `dl_on_solution_design` / `dl_mark_as_lost` → neither transition has run.
- So **M02-T3 = PASS is not possible**. A test is PASS only if you ran it and saw the result in the org.

## Fixes
| # | Fix | Detail |
|---|---|---|
| 1 | Run T1 for real | Deal `TEST M02 Deal 1`: try Discovery → Solution Design without a file (must be blocked), then with a MOM file (must pass, Solution_Phase = BoM in Progress, 1 Governance_Log row "Stage_Transition"). |
| 2 | Run T3 for real (part you can) | Deal `TEST M02 Deal 2`: Mark as Lost without Reason/Competitor (blocked), then with both (Closed Lost + 1 Governance_Log row "Mark_as_Lost"). **Quote closing = NOT RUN** (no Quotes until M-10) — write it like that. |
| 3 | T2 | NOT RUN (Tenders = G-07) — already correct. |
| 4 | Report | Remove the "[cite: …]" text. Write the test Deal names so Claude can check them. "Built": shr_gov_log_event is **Ammar's real function**, not a stub — correct the line. |
| 5 | Code in repo = code in org | Same signature (`deal_id` type), same event names. File names `src/deluge/dl_mark_as_lost.dg`, `dl_on_solution_design.dg`, `tnd_sync_from_deal.dg` (stub, header "STUB until G-07"). |

Accepted as is: Tender Go check deferred to G-07; quote statuses list in dl_mark_as_lost is interim until M-12 defines Quote_Status.

---
# Review of rework 1 (2026-11-02 17:22) — accepted
T1 + T3 verified in the org (TEST M02 Deal 1 / 2 + log rows, Actor = marwan). Report accurate.

## Last small change (Eid)
| # | Change |
|---|---|
| 1 | Transition owners for **Move to Solution Design** and **Mark as Lost** = **Record Owner** (until the client answers CQ-37). Write it in the report. |
| 2 | Make `src/deluge/tnd_sync_from_deal.dg` identical to the org (it returns a string there). |
Then M-02 → Ready.
