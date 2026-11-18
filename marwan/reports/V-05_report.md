# Report — V-05 — Dispatch gate + completion → CRM
Developer: Marwan · Date: 2026-11-16 · Status: Done (Review) — T3 blocked (crm_conn not authorized → Eid)

## Built
| Item | Type | Actual link name | Notes |
|---|---|---|---|
| vst_call_crm_function(fn_name, query) | function | `vst_call_crm_function` | API-key URL `…/crm/v7/functions/<fn>/actions/execute?auth_type=apikey&<query>` through connection `crm_agr_check_dispatch`; returns `details.output` or `ERROR: …` |
| vst_dispatch_crm_check(visit_id, override_user_id) | function | `vst_dispatch_crm_check` | `agr_check_dispatch(CRM_Agreement_ID, override)` → Dispatch_Result; not ALLOWED… → changeStage **Scheduled** + Missing_Items + Remarks |
| Dispatch After | Blueprint After | (vst_after_dispatch.dg) | no override |
| Dispatch (Override) | Blueprint transition + After | (vst_after_dispatch_override.dg) | Scheduled → Dispatched, owners = Operations Managers; CRM user id by e-mail through `crm_conn` (scope Not Verified) |
| vst_consume(visit_id) | function | `vst_consume` | `agr_consume_visit` once; OK / NO_BALANCE → CRM_Consumed = true; ERROR → false + Remarks |
| Complete After / Customer_Sign_off After / schedule Auto_Close1 | consume calls | vst_after_complete.dg, vst_after_customer_sign_off.dg, vst_daily_schedule.dg | Complete_Pending_Sign_off After split out (vst_after_complete_pending.dg, no consume) |
| Report + button | report `Completed - CRM not consumed` + action **Retry consume** | (vst_retry_consume.dg) | stage Completed and CRM Consumed = false |

## Deviations from the task
(none yet)

## Tests
| Test ID | Result | Note |
|---|---|---|
| V05-T1 Active contract, prepaid > 0 → Dispatch → ALLOWED | PASS | SA-0012 (prepaid set for the test — Gad's test agreement): Dispatch → Dispatch_Result ALLOWED, stays Dispatched (Marwan 2026-11-16) |
| V05-T2 Expired contract → refused with the CRM text | PASS | SA-0011 (Terminated): Dispatch → back to Scheduled, Dispatch_Result = CRM BLOCKED text, Missing Items "Dispatch refused: …" (Marwan 2026-11-16) |
| V05-T3 Operations_Manager override → ALLOWED_OVERRIDE + billable | NOT RUN — blocked | visit No 53 (SA-0011) → Dispatch Override → "One or more connections used in this transition are unauthorized" → `crm_conn` (Eid's Creator → CRM connection, used for the CRM user lookup) is **not authorized** → Eid. Also: no CRM user has role Operations_Manager yet (G-11). |
| V05-T4 Complete an On-demand visit → Prepaid −1 once | PASS | SA-0012 Prepaid 2: On-demand visit → Complete → CRM_Consumed ✓, CRM Prepaid 2 → 1; `vst_consume` run again → `SKIP: already consumed`, Prepaid still 1 (Marwan 2026-11-16) |

## Questions / blockers (asked before building — task: "ask Eid / Claude for the exact call style")
1. **Call style Creator → CRM function.** (2026-11-16: probe `test_v05_call_crm` written — `creator/src/field-visits/test_v05_call_crm.dg` — but **Marwan has no access to the Creator connection `crm_conn`** (scopes cannot be checked / added) → sent to Eid.) Proposal: CRM function REST API —
   `invokeurl [ url: "https://www.zohoapis.com/crm/v7/functions/agr_check_dispatch/actions/execute?auth_type=oauth" type: POST parameters: {"arguments": {"agreement_id": "…", "override_user_id": "…"}.toString()} connection: "crm_conn" ]`,
   answer in `details.output` (Not Verified). Needs: **REST API (OAuth) enabled** on `agr_check_dispatch` and `agr_consume_visit` (Gad's functions — Setup → Developer Hub → Functions → ⋯ → REST API) and the `crm_conn` scope for function execution. Lesson M-07: `ZDK…Functions.execute` (Client Script) never passed the arguments — the REST call from Deluge was not tried yet. OK to enable REST API on the two functions and run a probe?
2. **Where the dispatch check runs.** The gate (V-02) shows Dispatch only when Missing Items = "Ready to dispatch"; calling CRM on every save would log a BLOCKED row on each edit. Proposal: call CRM in the **Dispatch After** script (same pattern as R1): `BLOCKED: …` → `changeStage` back to **Scheduled**, Dispatch_Result = the CRM text; ALLOWED / ALLOWED_OVERRIDE → stays Dispatched. OK?
3. **Override.** Who asks for it and how: a second transition **Dispatch (Override)** (owners = Operations Managers) that passes the current user's **CRM user id** (looked up by e-mail through `crm_conn`)? The CRM checks the role (`Dispatch_Override_Role`).
4. **Billable flag.** Design §2 has no "Billable" field. Use `Dispatch_Result = ALLOWED_OVERRIDE` as the flag, or add a checkbox `Billable`?
5. **Error log + retry button** (consume failure): design §2 has no error-log form in Creator. Proposal: a small form `CRM_Sync_Errors` (Visit, Operation, Response, Time) + a report action / button "Retry consume" on the visit when CRM_Consumed = false. OK?

## Probe `test_v05_call_crm` v2 (2026-11-16, call style of Eid 14:16 / 14:28)
| Step | Result |
|---|---|
| Save with `connection:"crm-agr_check_dispatch"` | "Connection crm-agr_check_dispatch does not exists" → the **link name** is `crm_agr_check_dispatch` ("-" → "_") — saved (Observed) |
| Execute | **"Connection 'crm-agr_check_dispatch' is not authorized. Unable to execute the workflow. Authorize the connection to execute the workflow." Line 13** (Observed) → the connection exists but is **not authorized** → Eid (owner of the connection; Marwan has no access to Connections) |
| Execute after Eid authorized the connection | `{"code":"success","details":{"output":"BLOCKED: agreement_id is empty","userMessage":["agr_check_dispatch: agreement_id is empty"],"output_type":"string",…},"message":"function executed successfully"}` → **the call works** (API-key URL `…/crm/v7/functions/agr_check_dispatch/actions/execute?auth_type=apikey` + connection; result in `details.output`), but the **form field `arguments` did not reach the function** (same family as M-07). Probe v3 tries 3 ways (query params, plain parameters map, `arguments` in the URL). |
| Probe v3 (3 ways, run with the **Creator** row ID 5015998000000028053 by mistake) | A (query params) → `BLOCKED: agreement not found` + userMessage "agreement not found 5015998000000028053"; B (parameters map) → `agreement_id is empty`; C (`arguments` JSON in the URL) → `agreement not found 5015998000000028053`. → **A and C deliver the arguments, B does not** (Observed). The ID must be the **CRM** agreement ID (Service_Contracts.CRM_Agreement_ID), not the Creator row ID. Chosen style: **A** (plain query parameters). |
| Probe v3 re-run with SA-0012's **CRM** agreement ID | A and C → `BLOCKED: Prepaid Visits = 0 and Allow On Credit is off` (Gad's real rule answered); B → `agreement_id is empty`. **Probe PASS — call style = API-key URL + query parameters (A), result in `details.output`** (Observed 2026-11-16). |

## Deviations / notes
- Complete and Complete_Pending_Sign_off now have **separate** After scripts (consume only when the visit is Completed: Complete, Customer_Sign_off, Auto_Close1). R1 logic unchanged.
- Report action **Retry consume** = "Run a function" `vst_retry_consume` with `visit_id` = ID (no Deluge script on the action).
- No error form (review answer 5): a failed consume leaves `CRM_Consumed` = false + a Remarks note; report **Completed - CRM not consumed** lists them.

## Questions / blockers (open)
6. **T3 / override:** `Dispatch (Override)` looks up the CRM user id through `crm_conn` → "connections … unauthorized" → Eid: authorize `crm_conn` with `ZohoCRM.users.READ`, or change `agr_check_dispatch` to accept the override user's e-mail (Gad's function). No CRM user has role Operations_Manager yet.

## Test records kept
SA-0012 Prepaid Visits changed for the tests (Gad's test agreement). Test visits on SA-0011 / SA-0012 (incl. No 53 and the T3 visit). Probe functions `test_v05_call_crm` and `test_v05_t3` deleted from Creator and the repo (2026-11-17).

## Rework 2026-11-16 (review `marwan/reviews/V-05_review-2026-11-16.md`)
| Test | Steps | Result |
|---|---|---|
| T5 Pending sign-off → no consume; Customer_Sign_off → consume once | SA-0012 Prepaid set to 3; On-demand visit → Complete_Pending_Sign_off → Prepaid 3, CRM_Consumed false → customer signs → Customer_Sign_off → Prepaid 2, CRM_Consumed true | PASS (Marwan 2026-11-16) |
| T6 Auto_Close1 → consume once, Remarks kept | Auto_Close_Days = 0; visit in Pending Sign-off → run vst_daily_schedule → Completed, Prepaid −1, CRM_Consumed true, Remarks has "Auto-closed…"; Auto_Close_Days back to 3 | PASS (Marwan 2026-11-16) |
| T7 failure → report → Retry consume | visit on TEST V02 Contract (CRM Agreement ID "TEST-V02-1", not a CRM id) → Complete → CRM_Consumed false + "CRM consume failed" note → listed in "Completed - CRM not consumed" → contract CRM Agreement ID set to SA-0012's id → Retry consume → consumed once | Step 1 (visit No 3, 5015998000000023152): `vst_consume` → `ERROR: {"code":"INVALID_DATA",…,"message":"Unable to cast the 'TEXT' value into a 'Long' value because the input is in an invalid format"}` (CRM agr_consume_visit on "TEST-V02-1") — failure path reached (Observed). Then: CRM_Consumed false + Remarks note, listed in "Completed - CRM not consumed"; contract fixed → **Retry consume** → consumed once, gone from the report; re-run → SKIP; contract restored to TEST-V02-1 — PASS (Marwan 2026-11-16). |
| T3 override | PASS (CRM override path) + FAIL (user lookup) | Method of Eid 18:01 — `test_v05_t3` on a new Scheduled visit on SA-0011 (Terminated): `vst_dispatch_crm_check(visit, Gad 7668347000000726009)` → **Dispatch_Result = ALLOWED_OVERRIDE, stage Dispatched** (Observed 2026-11-17); CRM Governance_Log `Dispatch_Override` row **7668347000001721001**. Part 1 — `users/search?email=` through crm_conn → **`OAUTH_SCOPE_MISMATCH` "invalid oauth scope to access this URL"** → in the real Dispatch (Override) the CRM user id is not found and the override is refused. Fix: Eid adds **`ZohoCRM.users.READ`** to crm_conn (the review fallback "list users" needs the same scope). Gad back to his role: told Eid. |

## Update 2026-11-18 — T3 real Dispatch (Override) (review V-05-V06-V08_review-2026-11-18, Eid 11:07)
- The org copy of the Dispatch (Override) After script used `connection:"crm_agr_check_dispatch"` (the API-key connection) — repo had `crm_conn`. Both replaced by **`zoho_oauth_connection`** (Eid's new Creator connection with the users scope). Org and repo now equal.
| Test | Result | Note |
|---|---|---|
| V05-T3b user lookup in the real Dispatch (Override) | PASS | `users/search` through zoho_oauth_connection found CRM user 7668347000000719001 (Marwan) and passed it to `agr_check_dispatch` (Observed 2026-11-18). |
| V05-T3c override by a user NOT in Operations_Manager on a Terminated contract (SA-0011) | PASS (refused as expected) | Dispatch_Result = `BLOCKED: Contract Status is 'Terminated' (not Active) \| override refused: user 7668347000000719001 (…) is not in role Operations_Manager`; CRM Governance_Log row **7668347000001755001**. Visit 5015998000000043006. |
| V05-T3d override by an Operations_Manager user, end to end from Creator | NOT RUN | needs a Creator login whose CRM user has role Operations_Manager (Eid). The CRM side of ALLOWED_OVERRIDE is already PASS (row 7668347000001721001, 2026-11-17). |
