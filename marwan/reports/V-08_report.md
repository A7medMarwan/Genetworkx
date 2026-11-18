# Report — V-08 — Dedicated IT daily log
Developer: Marwan · Date: 2026-11-17 (updated 2026-11-18) · Status: Verified + Eid answers built — T1–T5 PASS

## Built
| Item | Type | Actual link name | Notes |
|---|---|---|---|
| Daily Logs | form | `Daily_Logs` | Capture Location ON. Sections: Log Info (Engineer — Users, mandatory · Contract — Lookup → Service_Contracts, filter Services Provided is ITO: Dedicated, mandatory · Log Date — Date, mandatory) · Check-in / Check-out (Check In Time, Check In Location, Check Out Time, Check Out Location, Check Out — Decision box) · Tasks Done (subform: Task mandatory, Status Completed / Pending / Blocked, Minutes) · Purchase Requests (Multi Line). Link names to be confirmed after build. |
| Daily_Log_Service | Settings row | Key `Daily_Log_Service` | Value `ITO: Dedicated` (no hardcoded value in code) |
| dlg_validate | form workflow, On Validate, Created or Edited | | T1 one per engineer per day · T2 no check-out without tasks · T3 Dedicated contract only |
| dlg_on_success | form workflow, On Success, Created or Edited | | check-in time + location on create; check-out time + location when Check Out is ticked (once) |
| dlg_on_load | form workflow, On Load, Created or Edited | | disables the 4 time / location fields |

## Deviations from the task
(none)

## Tests
| Test ID | Result | Note |
|---|---|---|
| V08-T1 Second log same engineer same day | PASS | 2026-11-17 (Marwan): first log on SA-0011 saved, Check In Time / Location filled by dlg_on_success, fields locked; second log same engineer + 17-Nov-2026 refused with the dlg_validate message; Edit of the first log saved (no self-duplicate). Daily_Logs record 5015998000000040110. |
| V08-T2 Check-out with no tasks | PASS | 2026-11-17 (Marwan), record 5015998000000040110: Check Out ticked with Tasks Done empty → refused with the dlg_validate message, nothing saved; empty task row → refused; with a task row (test V-08, Completed, 30) → saved, Check Out Time / Location filled, Check In Time unchanged; later edit → Check Out Time unchanged (written once). |
| V08-T3 Contract not Dedicated | PASS | 2026-11-17 (Marwan): SA-0012 (not ITO: Dedicated) hidden by the Contract lookup filter; with the filter removed for the test, a log on SA-0012 (18-Nov-2026) was refused by dlg_validate: "Daily logs are only for ITO: Dedicated contracts. / …", nothing saved; filter restored after the test. |

## Questions / blockers
1. Engineer is picked by hand (mandatory). Should it default to the logged-in user and be locked for engineers? (not in the task)
2. Lookup filter shows Dedicated contracts of every status — also filter Contract Status = Active? (not in the task)

## Update 2026-11-18 — Eid 11:07 answers
- Q1: Engineer = logged-in user, locked → `dlg_on_load` v2: `input.Engineer = zoho.loginuser; disable Engineer;`. A guard `if(input.Engineer == null)` did not fill the field (Observed) → removed.
- Q2: Contract lookup filter = `((Services_Provided == "ITO: Dedicated") && ((Contract_Status == "Active") || (Contract_Status == "Under Renewal")))` — the filter builder kept the parentheses (Observed in the builder).
| Test | Result | Note |
|---|---|---|
| V08-T4 Engineer filled with the login user and locked | PASS | Marwan 2026-11-18: Add → Engineer = ahmed31011364_ics. |
| V08-T5 Contract filter hides Terminated / shows Active Dedicated | PASS | Marwan 2026-11-18 ("all done"). |

## Questions (new)
3. ~~Engineer overwritten on Edit~~ — solved 2026-11-18 (Marwan): guard `if(input.Engineer == null || input.Engineer == "")` fills it (Observed), so an existing log keeps its engineer. Edit by a second user: NOT RUN (one test user).
4. The Contract Status condition is in the lookup filter only (not checked server-side in dlg_validate). OK?

## Update 2026-11-18 — Q4 (review Visits_followups_review-2026-11-18b)
- `dlg_validate` v2: server-side contract status check — Contract_Status must be Active or Under Renewal (separate ifs, no mixed && / ||). The lookup filter stays (UI only).
- Note: the check runs on Create **and** Edit → an old log on a contract that later ended cannot be edited any more. Switch to Create only if Eid prefers.
| Test | Result | Note |
|---|---|---|
| V08-T6 edit a log on a Terminated contract → refused; on an Active contract → saved | PASS | Marwan 2026-11-18 ("done"): log 5015998000000040110 (SA-0011, Terminated) refused with the status message; a log on an Active Dedicated contract saved. |
