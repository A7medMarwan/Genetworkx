# Report — V-05 — Dispatch gate + completion → CRM
Developer: Marwan · Date: 2026-11-16 · Status: Blocked (questions before building, as the task asks)

## Built
(nothing yet)

## Deviations from the task
(none yet)

## Tests
| Test ID | Result | Note |
|---|---|---|
| V05-T1 Active contract, prepaid > 0 → Dispatch → ALLOWED | NOT RUN | |
| V05-T2 Expired contract → refused with the CRM text | NOT RUN | |
| V05-T3 Operations_Manager override → ALLOWED_OVERRIDE + billable | NOT RUN | |
| V05-T4 Complete an On-demand visit → Prepaid −1 once | NOT RUN | |

## Questions / blockers (asked before building — task: "ask Eid / Claude for the exact call style")
1. **Call style Creator → CRM function.** (2026-11-16: probe `test_v05_call_crm` written — `creator/src/field-visits/test_v05_call_crm.dg` — but **Marwan has no access to the Creator connection `crm_conn`** (scopes cannot be checked / added) → sent to Eid.) Proposal: CRM function REST API —
   `invokeurl [ url: "https://www.zohoapis.com/crm/v7/functions/agr_check_dispatch/actions/execute?auth_type=oauth" type: POST parameters: {"arguments": {"agreement_id": "…", "override_user_id": "…"}.toString()} connection: "crm_conn" ]`,
   answer in `details.output` (Not Verified). Needs: **REST API (OAuth) enabled** on `agr_check_dispatch` and `agr_consume_visit` (Gad's functions — Setup → Developer Hub → Functions → ⋯ → REST API) and the `crm_conn` scope for function execution. Lesson M-07: `ZDK…Functions.execute` (Client Script) never passed the arguments — the REST call from Deluge was not tried yet. OK to enable REST API on the two functions and run a probe?
2. **Where the dispatch check runs.** The gate (V-02) shows Dispatch only when Missing Items = "Ready to dispatch"; calling CRM on every save would log a BLOCKED row on each edit. Proposal: call CRM in the **Dispatch After** script (same pattern as R1): `BLOCKED: …` → `changeStage` back to **Scheduled**, Dispatch_Result = the CRM text; ALLOWED / ALLOWED_OVERRIDE → stays Dispatched. OK?
3. **Override.** Who asks for it and how: a second transition **Dispatch (Override)** (owners = Operations Managers) that passes the current user's **CRM user id** (looked up by e-mail through `crm_conn`)? The CRM checks the role (`Dispatch_Override_Role`).
4. **Billable flag.** Design §2 has no "Billable" field. Use `Dispatch_Result = ALLOWED_OVERRIDE` as the flag, or add a checkbox `Billable`?
5. **Error log + retry button** (consume failure): design §2 has no error-log form in Creator. Proposal: a small form `CRM_Sync_Errors` (Visit, Operation, Response, Time) + a report action / button "Retry consume" on the visit when CRM_Consumed = false. OK?
