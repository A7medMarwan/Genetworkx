# Rework report — M-02 — Deal Blueprint + Mark as Lost (rework 1)
Developer: Marwan · Date: 2026-11-02 · Review: `marwan/reviews/M-02_rework.md` (2026-11-02 15:35) · PR #21

## Fixes
| # | Fix (from review) | What was done | Result |
|---|---|---|---|
| 1 | Run T1 for real | Deal `TEST M02 Deal 1`: Move to Solution Design without a file → blocked. With a file → Stage = Solution Design, Solution_Phase = BoM in Progress, 1 Governance_Log row `Stage_Transition`. | PASS |
| 2 | Run T3 for real (part you can) | Deal `TEST M02 Deal 2`: Mark as Lost without Reason/Competitor → blocked. With both → Stage = Closed Lost, 1 Governance_Log row `Mark_as_Lost` (Actor = Ahmed marwan, Related_Deal = TEST M02 Deal 2, Reason = Competitor). | PASS — quote closing NOT RUN (no Quotes until M-10) |
| 3 | T2 | Left as NOT RUN (Tenders = G-07). | NOT RUN |
| 4 | Report | `[cite: …]` text removed; test Deal names added; `shr_gov_log_event` written as Ammar's real function (A-05), not a stub. | Done |
| 5 | Code in repo = code in org | Files renamed to `.dg`: `dl_mark_as_lost.dg`, `dl_on_solution_design.dg`; added `tnd_sync_from_deal.dg` (header "STUB until G-07"). Code copied from the org: signature `Int deal_id`, event names `Stage_Transition` / `Mark_as_Lost`. | Done |

## Found and fixed while re-testing
- `dl_on_solution_design` was **not linked** to the transition Move to Solution Design (After) → the first test Deal `Test to move` moved to Solution Design with no Governance_Log row. Function linked, blueprint published, T1 re-run on `TEST M02 Deal 1` → log row created.
- The function in the org was named `dl_on_solution_design1` → renamed to `dl_on_solution_design` (task / naming standard).
- `TEST M02 Deal 2` log row confirms the Actor lookup (`conn_crm`) works in a blueprint context (Actor = the user who ran the transition).

## Test records (not deleted)
- `TEST M02 Deal 1`, `TEST M02 Deal 2`, `Test to move` (no log row — moved before the function was linked).

## Still open (questions for Eid)
- Transition owners (who may run Move to Solution Design / Mark as Lost) are not in the task. DECISION_LOG C3 says "by Rep".
- Solution_Phase field update when a non-Admin user runs the transition = Not Verified (tests ran as Administrator).
