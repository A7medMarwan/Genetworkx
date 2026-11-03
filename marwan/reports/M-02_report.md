# Report — M-02 — Deal Blueprint + Mark as Lost
Developer: Marwan · Date: 2026-11-02 · Status: Done (rework 1 — PR #21)

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| BP_Deals_Stage | blueprint | `BP_Deals_Stage` | Deals, field Stage. |
| Move to Solution Design | blueprint transition | `Move_to_Solution_Design` | Discovery → Solution Design. Attachment (MOM) ≥ 1 required. Field update: Solution_Phase = BoM in Progress. After: `dl_on_solution_design`. |
| Mark as Lost | blueprint common transition | `Mark_as_Lost` | From Discovery and Solution Design → Closed Lost. Mandatory: `Reason_For_Loss__s`, `Loss_Competitor`. After: `dl_mark_as_lost`. |
| dl_on_solution_design | function (automation) | `dl_on_solution_design` | Logs `Stage_Transition` through `shr_gov_log_event`. Code: `src/deluge/dl_on_solution_design.dg`. |
| dl_mark_as_lost | function (automation) | `dl_mark_as_lost` | Closes open related Quotes, calls `tnd_sync_from_deal` when Opportunity_Type = Tender, logs `Mark_as_Lost` through `shr_gov_log_event`. Code: `src/deluge/dl_mark_as_lost.dg`. |
| tnd_sync_from_deal | function (standalone, stub) | `tnd_sync_from_deal` | STUB until G-07 (only writes an `info` line). Code: `src/deluge/tnd_sync_from_deal.dg`. |
| shr_gov_log_event | shared function (A-05, Ammar) | `shr_gov_log_event` | Ammar's real function (A-05 Ready) — used, not changed. |

## Deviations from the task
- Tender check (Tender_Phase must be Go Decision) not built — Tenders module comes in G-07. Accepted by Eid.
- Quote statuses that count as "closed" in `dl_mark_as_lost` are interim until M-12 defines Quote_Status. Accepted by Eid.

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| M02-T1 | PASS | Deal `TEST M02 Deal 1`: without file → blocked; with a file → Stage = Solution Design, Solution_Phase = BoM in Progress, 1 Governance_Log row `Stage_Transition`. |
| M02-T2 | NOT RUN | Tenders = G-07. |
| M02-T3 | PASS (quote closing NOT RUN) | Deal `TEST M02 Deal 2`: without Reason/Competitor → blocked; with both → Stage = Closed Lost + 1 Governance_Log row `Mark_as_Lost` (Actor = Ahmed marwan, Related_Deal = TEST M02 Deal 2, Reason = Competitor). Quote closing = NOT RUN (no Quotes until M-10). |

Other test record (not deleted): Deal `Test to move` — moved to Solution Design before `dl_on_solution_design` was linked to the transition, so it has no Governance_Log row.

## Questions / blockers
- Transition owners (who may run Move to Solution Design / Mark as Lost) are not in the task. DECISION_LOG C3 says "by Rep". Which setting do you want?
- Tests ran with my Administrator user. Not Verified: the Solution_Phase field update when a non-Admin user (Solution_Phase Read Only) runs the transition — test with a `TEST_<role>` user?

## Placeholders still open
- (none)
