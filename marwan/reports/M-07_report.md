# Report — M-07 — BoM Blueprint (GM approval)
Developer: Marwan · Date: 2026-11-04 · Status: Review

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| BP_BoMs_Status | blueprint (BoMs, Standard layout, field BoM Status) | `BP_BoMs_Status` | States Draft · Pending Approval · Completed · Cancelled. |
| Submit | transition Draft → Pending Approval | `Submit` | Owner: Record Owner. Blocking checks in Client Script `bom_submit_gate`; After: `bom_after_transition` (runs `bom_calculate` submit + log). |
| Approve | transition Pending Approval → Completed | `Approve` | Owner: role Managing_Director_GM. After: `bom_after_transition` (notify owner + log; Supplementary → `qte_add_lines_from_bom`). |
| Reject | transition Pending Approval → Draft | `Reject` | Owner: role Managing_Director_GM. During: Status Reason mandatory. After: `bom_after_transition` (notify owner with reason + log). |
| Cancel | transition Draft → Cancelled | `Cancel` | Owner: Record Owner. During: Status Reason mandatory. After: `bom_after_transition` (log). |
| bom_after_transition | function (automation, `Int bom_id`) | `bom_after_transition` | One After function for all transitions; acts on the new BoM_Status. Logs `BoM_Submit` / `BoM_Approve` / `BoM_Reject` / `BoM_Cancel` via `shr_gov_log_event`; notify via `shr_notify` (owner email). Code: `src/deluge/bom_after_transition.dg`. |
| qte_add_lines_from_bom | function (standalone) | `qte_add_lines_from_bom` | **STUB until M-13** (returns a text, does nothing). Code: `src/deluge/qte_add_lines_from_bom.dg`. |
| bom_submit_gate | Client Script (BoMs, Detail Page (Standard), Blueprint Event beforeTransition) | `bom_submit_gate` | Runs for every transition → filters `transition.name == "Submit"`. Reads the saved BoM (`fetchById`) and stops Submit when a line has Qty ≤ 0 or no vendor price (same messages as `bom_calculate`). try/catch → never blocks silently. UI only. Code: `marwan/client_scripts/bom_submit_gate.js`. |
| Record Locking Configuration | module setting (BoMs) | rule `Lock Recs` | BoM Status is Pending Approval / Completed / Cancelled → lock **Edit** for all profiles except Administrator. Fields allowed to be modified: BoM Status, Status Reason (so the GM can run Approve / Reject on a locked record). |

## Deviations from the task
- **Submit = `bom_calculate` submit, split in two:** Zoho Blueprint has no Deluge "before" step (Kaizen #198 / #204). The blocking checks (Qty, missing price) run in the Client Script before the transition; the calculation (`bom_calculate(id, "submit")`) runs in the After. Same messages, one calculation function.
- `ZDK.Apps.CRM.Functions.execute` was tried first: it needs REST API (OAuth) on the function, and **the arguments never reached the function** — 4 forms + a `crmAPIRequest` wrapper (`bom_submit_check`) showed empty params / body (Observed). That path was dropped; `bom_submit_check` is removed from the repo.
- Lock excludes **Administrator** (task does not say; admin can fix data).

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| M07-T1 | PASS | `BOM-0003`: Submit → Pending Approval, `bom_calculate` in After: vendor B, Line Cost / Total 2650, Governance_Log `BoM_Submit` ("OK. Total Cost: 2650.00"). Approve → Completed, "Exited a Blueprint … Completed", "BoM was locked through rule Lock Recs", Governance_Log `BoM_Approve`. Lock seen as "Record is locked for other profile users"; **edit try by a non-Admin user NOT RUN**. Approve run by the Admin (no GM user yet). |
| M07-T2 | PASS | `BOM-0004` (Pending Approval) → Reject with reason "test" → Draft, Governance_Log `BoM_Reject` (Reason "test"). |
| Submit blocked | PASS | `BOM-0004` (Line 2 Switch without vendor quote) → Submit refused: "ERROR: Line 2 (Switch): no vendor price.", stays Draft. |
| Cancel | PASS | `BOM-0001` → Cancel with reason "test cancel" → Cancelled, locked, Governance_Log `BoM_Cancel`. |
| Notify owner (approve / reject) | FAIL / Not Verified | No email received for "BoM approved: BOM-0003" / "BoM rejected: BOM-0004" (inbox + spam). `shr_notify` is still a stub until Eid verifies the sender `gnetworx@outlook.com` (A-06) — likely cause, Not Verified. |

## Questions / blockers
1. **Emails not received** — is it the `shr_notify` sender (A-06 follow-up)? To check in Functions → Failures once the sender is verified.
2. **Event type names** `BoM_Submit`, `BoM_Approve`, `BoM_Reject`, `BoM_Cancel` are not in any spec — OK?
3. **Lock test with a non-Admin user** and **Approve / Reject by a real GM user** still to run (no such users yet).
4. Lock excludes Administrator — OK, or lock for all profiles?
5. `bom_submit_check` (test wrapper, created and unused) and REST API on `bom_calculate`: disable REST API; delete the function by ID?
6. `WF_BoMs_CollaboratorsChange_Share` (M-05) runs on every BoM edit (also on each transition) — will be limited to Collaborators changes together with the M-05 revoke change.

## Test records (not deleted)
`BOM-0001` (Cancelled), `BOM-0003` (Completed), `BOM-0004` (Draft, Supplementary — type left from an M-05 debug test).

## Placeholders still open
- `qte_add_lines_from_bom` = STUB until M-13.
