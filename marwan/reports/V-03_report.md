# Report — V-03 — CRM → Creator contract sync
Developer: Marwan · Date: 2026-11-16 · Status: Done (Review) — T1 blocked (engineers, Question 3 for Eid)

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| agr_sync_to_creator + agr_sync_to_creator_run | CRM standalone functions | `agr_sync_to_creator` (wrapper, called by the G-10 / G-11 lines), `agr_sync_to_creator_run(agreement_id, log_key)` (body) | `src/deluge/agr_sync_to_creator*.dg`. Upsert by `CRM_Agreement_ID` through `conn_creator` (`zoho.creator.getRecords` on report `All_Service_Contracts` → `updateRecord` or `createRecord` on form `Service_Contracts`). Engineers + Visit Template only on create. |
| agr_sync_to_creator_retry | CRM standalone function | `agr_sync_to_creator_retry` | same pattern as `agr_activate_retry`. |
| shr_retry_dispatch | branch added | `agr_sync_to_creator_retry` | one `else if` branch (Eid 2026-11-10: each developer adds his own branch). |
| Call lines (one each) | G-10 / G-11 functions | `agr_activate`, `agr_end` (covers `agr_end_on_upgrade`), `agr_set_expired`, `agr_start_renewal` | `info "...: creator sync -> " + standalone.agr_sync_to_creator(...)` — nothing else changed. |
| Cfg_Settings | config rows | `Creator_Owner` = gnetworkx · `Creator_Visits_App` = field-visits | owner / app link names (Decision log 2026-11-15 12:00, Observed). |

## Field mapping (CRM Service_Agreements → Creator Service_Contracts)
| Creator field | From CRM | When |
|---|---|---|
| CRM_Agreement_ID | record id | key |
| Agreement_No | Name | always |
| Contract_Status / Services_Provided / Visit_Frequency | same names | always |
| Start_Date / End_Date | same names (yyyy-MM-dd → dd-MMM-yyyy) | always |
| Prepaid_Visits / Allow_On_Credit | same names | always |
| Account_Name / CRM_Account_ID | Account (name / id) | always |
| Site_Address | Account Billing Street, City, State, Country | always |
| Contact_Name / Contact_Mobile / Contact_Email | Deal → Contact_Name → Full_Name / Mobile / Email | always (when the Deal has a contact) |
| Primary_Engineer / Secondary_Engineer | Technician_1 / Technician_2 → user e-mail | **create only** |
| Visit_Template | template named "Default (client)" (read by name) | **create only** |

## Probe runs (2026-11-16, Save & Execute on an Active TEST agreement)
| Run | Result | Observed |
|---|---|---|
| 1 (agreement with empty Contract Status) | `SKIP: Contract Status empty (not active yet)` | as designed |
| 2 (Cfg_Settings rows not added yet) | `FAILED: Cfg_Settings Creator_Owner / Creator_Visits_App missing` | no default used; 2 Missing_Setting rows in Governance_Log (shr_get_setting) |
| 3 (Active agreement, no Account, no Technicians) | `FAILED: {"code":3002,"error":{"Primary_Engineer":"Select a value…","Account_Name":"Enter a value…","Secondary_Engineer":"Select a value…"}}` | conn_creator + owner + app + report `All_Service_Contracts` (404 = no row) + `All_Checklist_Templates` OK; Integration_Log row **Failed** created + `shr_schedule_retry` set the retry |
| 4 (agreement SA-0011 7668347000001620061 — Gad’s Session 2 test record — Account + Technician 1 / 2 added) | `OK: created 5015998000000022006` | **but Primary / Secondary Engineer stored EMPTY**: the API accepted the e-mail without error (so the mandatory check passed) and saved "" (read back with `test_v03_read_contract`). Dates `dd-MMM-yyyy` accepted; the **same** Integration_Log row (same key) updated to Success (PUT, no duplicate) |
| 5 probe `test_v03_users_format` | `Primary=[ahmed31011364_ics]` | updateRecord with the **Creator username** → stored and shown (Observed). **A Creator Users field takes the Creator username, not the e-mail.** The CRM users API gives no Creator username. |
| 6 probe after the Users fields were set to show **Email address** (field property, form saved) | `Primary=[] Secondary=[]` (run twice) | Engineers filled **by hand** in Creator are **read** by the API as e-mails (`test_v03_read_engineers`: ahmed31011364@ics.tanta.edu.eg / gnetworx@outlook.com) — the read follows the display property. But **writing** the same e-mails (both app users) → code 3000 and the fields are **cleared** to "" (Observed twice). **Write needs the Creator username; the display property changes only reads.** |

## Deviations from the task
- Engineers are **not** synced (Creator Users field needs the Creator username — Observed runs 4–6); the task said engineers are kept in Creator, but a new row cannot be created while the two fields are mandatory → Question 3 (Eid).
- Integration_Log key = agreement + Modified_Time (not per status), and the retry re-uses the key of the row it retries (`agr_sync_to_creator_run(id, log_key)`) — found by T4.
- One branch added in `shr_retry_dispatch` (Ammar's shared function) — Eid 2026-11-10 rule: each developer adds his own branch.

## Tests
| Test ID | Result | Note (record IDs) |
|---|---|---|
| V03-T1 activate a TEST agreement → Creator row with the same values | PASS (create path) | After Eid Q3 = (a): sync on an Active agreement with no Creator row → created, engineers empty, listed in "Active contracts without engineers" (Marwan 2026-11-16). Full activation (agr_activate → Books recurring) not run, to keep Books clean; the call line in agr_activate is code-reviewed (Claude). |
| V03-T2 End Agreement → Contract_Status updated, engineers unchanged | PASS | SA-0011: Effective End Date = today + End Reason "V-03 test" → End Agreement → CRM Terminated; Creator row 5015998000000022006 Contract Status Terminated, End Date 16-Nov-2026, engineers unchanged (Marwan 2026-11-16; sync called by the new line in `agr_end`) |
| V03-T3 sync twice → still one row | PASS | SA-0011 7668347000001620061, Save & Execute twice → both `OK: updated 5015998000000022006`; All Service Contracts still has one SA-0011 row (Marwan 2026-11-16) |
| V03-T4 connection broken (test copy) → Integration_Log Failed + retry row | PASS (run 2; run 1 FAIL, fixed) | Cfg_Settings Creator_Visits_App = field-visits-broken → `FAILED: {"code":2892,"message":"No application named field-visits-broken found…"}`. But log row 43 (key `CREATOR_SC_7668347000001620061_Active`, Success since run 4) stayed with the old success response, and `shr_schedule_retry` set it to **Retrying** (Attempts 2, Next Retry 12:17) — failure not recorded. Cause: key = agreement + status, and a Success row is never changed (shr_integration_log contract). Fix: key = agreement + Modified_Time, and no retry scheduled on a Success row. **Run 2 PASS:** SA-0011 edited (new Modified_Time) → `FAILED: … No application named field-visits-broken …` → **new** Integration_Log row 44, key `CREATOR_SC_7668347000001620061_202611161209030200`, Attempts 1, Status Retrying, Last Error + Response = the 2892 message, Next Retry At 12:24, Retry Function `agr_sync_to_creator_retry`. Setting restored after. **Retry finding:** 12:17 `WF_Integration_Log_DateRetry_Run` → `shr_run_retry_dispatch` ran for row 43, but the row stayed **Retrying** with the old response: v1 of `agr_sync_to_creator_retry` called the sync, which logged under a **new** key. Fix: body moved to `agr_sync_to_creator_run(agreement_id, log_key)`; the retry passes the row's own Idempotency_Key; `agr_sync_to_creator` = one-line wrapper (call lines unchanged). **Retry PASS:** row 44 — 12:24 `WF_Integration_Log_DateRetry_Run` → `shr_run_retry_dispatch` → Status Retrying → **Success**, Attempts 1 → 2, Last Error cleared (Observed in the row timeline). Row 43 re-run with retry v2 → done (Marwan 2026-11-16). |

## Questions / blockers
1. Site address = the Account **billing** address (the design says "site address"; no site field on the agreement). OK?
2. Customer contact = the **Deal's** contact only (Accounts have no "primary contact" field). Empty when the Deal has none. OK?
3. **For Eid (Marwan 2026-11-16: left to Eid).** **Engineers (run 4–6, Observed):** the Creator Users field needs the **Creator username**; an e-mail is accepted silently and stored empty (mandatory bypassed). CRM cannot give the username. Options: (a) **sync does not send engineers** — Ops picks them in Creator (design Q4 "engineers per contract in Creator"); the two fields stop being mandatory on the form (the real check stays at Dispatch, V-02 — Assigned Engineer required) → changes V-01 T3; (b) a mapping table CRM e-mail → Creator username read by the sync. Recommended (a). Without a decision the sync sends nothing for engineers (no silent empty values).
4. Test record: SA-0011 (Gad’s cleanup item) now has a Creator row 5015998000000022006 — delete it together with SA-0011.

## Placeholders still open
- none (`conn_creator` = Observed by Eid)

## Test records kept
- Creator Service_Contracts row 5015998000000022006 (SA-0011 7668347000001620061 — Gad's Session 2 test agreement, now Terminated) → delete together with SA-0011.
- Integration_Log rows 43 and 44 (SA-0011).
- Cfg_Settings rows `Creator_Owner`, `Creator_Visits_App` are **config** (keep).

## Probe functions (CRM) — delete before Verified
`test_v03_read_contract`, `test_v03_users_format`, `test_v03_read_engineers`.

## Follow-up 2026-11-16 (Eid 14:31 — Q3 = (a), Q1 / Q2 approved)
| Item | Change | Test | Result |
|---|---|---|---|
| Engineers optional | Service_Contracts: Primary / Secondary Engineer **not mandatory** (sync never sends them; Ops sets them in Creator; the hard check stays at Dispatch). V01-T3 note: no longer mandatory (Eid). | — | PASS (Marwan 2026-11-16) |
| Report for Ops | report **Active contracts without engineers**: Contract_Status in Active / Under Renewal and Primary Engineer empty | a synced contract appears there until Ops sets the engineers | PASS (Marwan 2026-11-16) |
| Config copies | delete Creator Settings rows `Creator_Owner` / `Creator_Visits_App` (source = CRM Cfg_Settings) | rows gone; sync still OK | PASS (Marwan 2026-11-16) |
| V03-T1 | create path on an Active agreement with no Creator row yet | Creator row created, engineers empty, listed in the new report | PASS (Marwan 2026-11-16) |
