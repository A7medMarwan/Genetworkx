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

## Follow-up 2026-11-10: "Closed Won" system transition (`marwan/reviews/M-02_followup-2026-11-10.md`) — 2026-11-11
**Built**
| Item | Type | Name | Notes |
|---|---|---|---|
| Closed Won | blueprint transition (BP_Deals_Stage) | **`Closed Won`** | Solution Design → Closed Won. Owner: **Administrator profile only**. No Before criteria, no During fields, no After function. Run by functions with `shr_bp_transition("Deals", <deal_id>, "Closed Won", Map())` (conn_crm). |
| Closed Won | blueprint state | `Closed Won` (Stage value) | Added to the canvas. **Observed:** adding the state also added Closed Won to the From states of the common transition `Mark as Lost` → removed; From states = Discovery and Solution Design only. |
| test_m02_closed_won | function (standalone, temporary) | `test_m02_closed_won` | Runs the transition the way G-06 will and reads the Stage back. Code: `src/deluge/test_m02_closed_won.dg`. Goes to the cleanup list. |

**For Gad (G-06):** the transition name is exactly **`Closed Won`**. Call `standalone.shr_bp_transition("Deals", deal_id, "Closed Won", Map())` when the SO is Confirmed. It is available only while the Deal is in Solution Design.

**Tests**
| Test | Result | Note |
|---|---|---|
| Transition by function | PASS | 2026-11-11, `TEST M02 Deal 3` (7668347000001404054, Solution Design): `test_m02_closed_won` → "Stage before: Solution Design \| shr_bp_transition: OK \| Stage after: Closed Won". Log: GET blueprint 200, PUT 200, the check GET 400 (Deal no longer in the process after the end state, as A-16 Observed), Governance_Log row created (`BP_Transition`). |
| No other path to Closed Won for non-Admin users | PASS | The Stage is not editable in the UI (Client Script, M01-T1). Closed Won is reached only by this transition, which is owned by the Administrator profile. A non-Admin API update of Stage is refused with RECORD_IN_BLUEPRINT (A-16, Observed). Kanban (Deals by Stage): dragging a Solution Design Deal to Closed Won shows the "not allowed" sign and the Deal does not move (Observed 2026-11-11, Admin user). |

Kept for the check-in, then cleanup (Wave 2 of M-02): Deal `TEST M02 Deal 3` 7668347000001404054 (Closed Won) and function `test_m02_closed_won`.

## Questions / blockers
- Transition owners (who may run Move to Solution Design / Mark as Lost) are not in the task. DECISION_LOG C3 says "by Rep". Which setting do you want?
- Tests ran with my Administrator user. Not Verified: the Solution_Phase field update when a non-Admin user (Solution_Phase Read Only) runs the transition — test with a `TEST_<role>` user?

## Placeholders still open
- (none)
