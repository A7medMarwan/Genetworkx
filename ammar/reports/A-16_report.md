# Report — A-16 — shr_bp_transition (move a record through its Blueprint by API)
Developer: Ammar · Date: 2026-11-04 · Status: Done (A16-T1, T2, T3 PASS; Gad (G-07) and Marwan (M-16) can call it)

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| shr_bp_transition | Function (standalone, Deluge) | standalone.shr_bp_transition | Params: module, record_id, transition_name (String), data (Map). Returns `"OK"`, `"NOT_AVAILABLE: <name>"` or `"ERROR: <text>"`; never throws (try/catch around the 3 API calls). 1) `GET /crm/v6/{module}/{record_id}/actions/blueprint` through `conn_crm`, finds the transition by **name**. 2) `PUT` the same URL with `{"blueprint":[{"transition_id":"<id>","data":<data>}]}`. 3) **Verification GET** (see Deviations): the transition must be gone from the available ones. 4) On success `shr_gov_log_event(module, record_id, "BP_Transition", transition_name, {}, data)` and `"OK"`. No module, transition name or value is written in the code. Code in `src/deluge/shr_bp_transition.dg`. |

Test records (not deleted): Deals `TEST_A16_1` (id 7668347000000933009, Closed Lost), `TEST_A16_2` (id 7668347000000933021, still Discovery), `TEST_A16_3` (id 7668347000000933035, Closed Lost), `TEST_A16_4` (id 7668347000000933051, Closed Lost). Opportunity Type left empty on all (no Tender / Pre-Sales side effects).

## Deviations from the task
- **Extra verification step after the PUT** (not in the task). Observed in A16-T2: when a During-mandatory field is missing, the API does **not** reject the PUT. It answers `200 {"code":"SUCCESS","message":"transition updated successfully","status":"success"}` but the transition does not run (Deal stayed in Discovery, even the sent Reason_For_Loss__s was ignored, no After-action row). Without the check the function returned `OK` and wrote a wrong `BP_Transition` row. Now a second GET checks that the transition is no longer available (or that the record left the process); if it is still available the function returns `ERROR: transition did not run (still available): <name> - check the mandatory During fields in data` and logs nothing. **Not Verified:** a transition that leads to a state offering the same transition id (not met so far).
- **`NOT_AVAILABLE` also for a record outside any Blueprint process** (e.g. Deal in Closed Lost): Observed: `GET` answers 400 `RECORD_NOT_IN_PROCESS`; the function returns `NOT_AVAILABLE: <name>` (not an error), so callers can treat "already closed" as skip.

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| A16-T1 | PASS | `TEST_A16_4`: `shr_bp_transition("Deals", id, "Mark as Lost", {Reason_For_Loss__s:"Other", Loss_Competitor:"N/A – Tender"})` returned `OK`; Stage = Closed Lost, Reason_For_Loss__s = Other, Loss_Competitor = N/A – Tender; the After-action `dl_mark_as_lost` ran (1 row `Mark_as_Lost`, Actor Ahmed marwan, 16:07:31) and the function wrote 1 row `BP_Transition` (Actor Ammar Esmail, Reason = Mark as Lost, After_Snapshot = the data). Same result earlier on `TEST_A16_3` (before the verification step existed). |
| A16-T2 | PASS | `TEST_A16_2`: same call without Loss_Competitor (data = {Reason_For_Loss__s:"Other"}). Answer: **the API does not enforce During-mandatory fields** (see Deviations). With the verification step the function returned `ERROR: transition did not run (still available): Mark as Lost - ...`; Deal still in Discovery, no new Governance_Log row. Before the verification step the same call returned a wrong `OK` and wrote a wrong `BP_Transition` row (id 7668347000000958001, 15:54:36, Record_ID = TEST_A16_2); that row stays (no-delete rule). |
| A16-T3 | PASS | Two cases, nothing changed in either: (a) `TEST_A16_1` (Closed Lost) + "Mark as Lost" → `NOT_AVAILABLE: Mark as Lost` (GET 400 RECORD_NOT_IN_PROCESS); (b) `TEST_A16_2` (Discovery) + a name that does not exist → `NOT_AVAILABLE: No Such Transition` (GET 200). |

## Questions / blockers
1. **For callers (Gad G-07, Marwan M-16):** pass every During field of the transition in `data` (for "Mark as Lost": `Reason_For_Loss__s` and `Loss_Competitor`). The API does not tell you when one is missing; only the returned `ERROR: transition did not run...` does. Check the return for `"OK"` before assuming the record moved.
2. **`NOT_AVAILABLE` after Lost:** a Deal/Tender already in a closed state returns `NOT_AVAILABLE: <name>`, so `tnd_sync_from_deal` can skip it (no loop).
3. The `Mark_as_Lost` row written by the Blueprint After-action shows Actor = Ahmed marwan (not the caller): it comes from Marwan's `dl_mark_as_lost`, not from A-16. Mentioned only for G-07 testing.

## Placeholders still open
- None. (`conn_crm` already has the scopes, no change.)
