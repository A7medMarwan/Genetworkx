# Report — A-12 — Lead round-robin + 4h SLA reclaim
Developer: Ammar · Date: 2026-11-09 · Status: Partial (everything built; the official tests T1–T3 need Sales Representative users that do not exist yet)

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| Set Assigned_At / SLA_Due_At | Function (Deluge, automation) | `automation.ld_set_sla` (`src/deluge/ld_set_sla.dg`) | TESTED (Create and owner change). Hours from `shr_get_setting("Lead_SLA_Working_Hours")`, due time from `shr_bh_add_hours`. Writes only the 2 date fields (no workflow loop). |
| SLA check / reclaim | Function (Deluge, automation) | `automation.ld_sla_check` (`src/deluge/ld_sla_check.dg`) | TESTED (reclaim by the Date workflow; Task only still reclaimed). Target = owner's Reporting To, else first active Sales_Manager (fallback NOT RUN). Notify with `shr_notify` (email NOT verified), log with `shr_gov_log_event`. Emails are NOT counted as activity yet (see Question 2). |
| Outcome-status validation | Validation rule function (Leads) | `validation_rule.ld_validate_outcome` (`src/deluge/ld_validate_outcome.dg`) | TESTED (refused without a Call, accepted with a Call). |
| Assignment Rule (round-robin, Sales_Representative) | Assignment rule (Leads) | `AR_Leads_RoundRobin_SalesReps` | One rule entry: All Records → Category Roles → Sales Representative ("users in the role are assigned in a round robin pattern"). "Check availability" (Online status, Shift timing) both OFF, no Followup Task. Zoho default "When none of the above criteria is met" = Logged in User (not changed). NOT tested: the role has no user. Name chosen by me (NAMING_STANDARD has no pattern for assignment rules). |
| Set SLA on Create | Workflow (Leads, Create) | `WF_Leads_CreateEdit_SetSLA` | All Leads → Function `ld_set_sla`. Name says CreateEdit but it runs on Create only (see Deviations). |
| Set SLA on owner change | Workflow (Leads, Edit, Specific field(s) gets modified: Lead Owner, any value, "Repeat whenever a lead is edited" ON) | `WF_Leads_Edit_SetSLA` | All Leads → Function `ld_set_sla`. |
| SLA check at due time | Workflow (Leads, Date/Time field SLA Due At, On the date, Immediate, Recur Once) | `WF_Leads_DateSLA_Check` | All Leads → Function `ld_sla_check`. |
| Outcome validation | Validation rule (Leads) | Validation Rule for "Lead Status" (Save Only) | Validate using function `ld_validate_outcome`. |

## Deviations from the task
1. **Two workflows instead of one for the owner change.** Zoho's "Create or Edit" has no "Specific field(s) gets modified" option (Observed in the UI 2026-11-09; the Lead Owner condition list offers only is / isn't / is empty / is not empty). So: Create → `WF_Leads_CreateEdit_SetSLA` (kept its first name, runs on Create only) and Edit with Lead Owner modified → `WF_Leads_Edit_SetSLA`. Both call the same function.
2. **Emails are not counted as contact activity yet** (only Calls and Meetings are read). The "Emails" related list answers a Map `{"email_related_list":[]}`, not a list of records, and the item fields are unknown (Question 2). The function logs the raw answer instead of failing.

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note |
|---|---|---|
| A12-T1 | NOT RUN | Thu 15:00 → Sun 11:00 needs a Thursday; today's checks give the same arithmetic on Monday (below) |
| A12-T2 | NOT RUN | Call logged before the due time, no reclaim: needs a lead with an open SLA and a Call by the owner |
| A12-T3 | NOT RUN | Needs 2 Sales Representative users (Question 1) |
| A12-T4 | PASS | `TEST_A12_3`: owner Ahmed marwan, Assigned_At 02:23 PM, SLA_Due_At set by hand to 02:29 PM, only an open Task (owner Ammar Esmail), no Call / Meeting / Email. At 02:36 PM: Last Update 02:29 PM, Lead Owner GNetworkx, Lead_Status SLA Breached - Pending Reallocation. Run with Administrator users, not Sales Representatives. |
| Create check | PASS (Observed) | `TEST_A12_1`, created Mon 2026-11-09 01:08 PM Cairo (no Email / Mobile): Assigned_At 13:08:30 Cairo, SLA_Due_At Tue 09:08:30 Cairo. Check: 13:08:30 + 4 working hours with hours 09:00–17:00 → 3h51m30s today, 8m30s left → Tue 09:08:30. Answers Question 4 (time zone). |
| Owner-change check | PASS (Observed) | `TEST_A12_1`, owner Ammar → Mohamed Gad at about 13:15: Assigned_At 13:15:51, SLA_Due_At Tue 09:15:51. Company edited only: both fields unchanged → `WF_Leads_Edit_SetSLA` does not fire on other edits. Both fields are Date/Time; after a Refresh they show formatted. |
| Reclaim by the Date workflow | PASS (Observed) | `TEST_A12_1`: owner Ahmed marwan 01:56 PM, SLA_Due_At set by hand to 02:03 PM, no Call / Meeting / Email. At 02:05 PM: Last Update 02:03 PM, Lead Owner GNetworkx (Ahmed's Reporting Manager), Lead_Status SLA Breached - Pending Reallocation. The workflow fired by itself at the due time. (A first run at 01:35 PM did nothing: `ld_sla_check` died on the Emails answer; fixed, see Deviation 2.) |
| Reclaim row in Governance_Log | PASS (Observed) | Event Type `Lead_SLA_Breach`, Module Leads, Record_ID 7668347000001237209, Actor Ammar Esmail, Before {Owner Ahmed marwan, Lead_Status New, Assigned_At 13:18:27+02:00}, After {Owner GNetworkx, Lead_Status SLA Breached - Pending Reallocation}, Reason with SLA_Due_At. |
| Outcome validation, no Call | PASS (Observed) | `TEST_A12_2` (owner Ammar Esmail): Lead Status New → Busy refused with "Log a Call as the lead owner before setting this status." (inline edit, and an "Errors Found" popup with the same message). |
| Outcome validation, with a Call | PASS (Observed) | `TEST_A12_2`: one Call logged by the owner, then New → Busy saved. The Calls related list read works when a record exists (list, `Owner` and `Created_Time` as coded). |
| Email to rep + manager | NOT RUN | Mailboxes in Zoho Mail not reachable on 2026-11-09. |
| Assignment Rule on a new lead | NOT RUN | The role Sales_Representative has no user. |
| Manager fallback (no Reporting To → first active Sales_Manager) | NOT RUN | No user without Reporting To and no Sales_Manager. |

## Questions / blockers
1. **No users to test with (blocker for T1–T3, the Assignment Rule and the fallback).** Observed 2026-11-09 (Setup › Users): the 4 active users are Ahmed marwan, Ammar Esmail, GNetworkx (CEO, Super Admin) and Mohamed Gad, all Administrator; nobody in the role Sales_Representative or Sales_Manager. Ahmed marwan's Reporting Manager is GNetworkx (it was Ammar Esmail on 2026-11-04, M-03). Eid: please create/assign `TEST_Sales_Representative` A and B and `TEST_Sales_Manager`, with Reporting To on the managers (one rep without Reporting To for the fallback). Or may I create them (which profile, which emails)?
2. **Emails as contact activity (Not Verified).** The "Emails" related list of a Lead answers `{"email_related_list":[]}` (a Map). The shape of the items (owner, time keys) is unknown: I need a Lead that has an Email to read it. Until then an Email by the owner does not stop the reclaim. Calls (list, 204 when empty) and Meetings (`Events`, 204 when empty) are read as lists; a Meeting with data was not tested. COQL answers 401 on `conn_crm` (A-11 Question 1), so it is not used.
3. **Notification email not verified.** `shr_notify` is called for the rep and the manager; the mailboxes (`ahmed31011364@ics.tanta.edu.eg`, `gnetworx@outlook.com`) could not be opened. Please check "Lead SLA breached: TEST_A12_1" / "…TEST_A12_3" (also Spam).
4. **Reclaimed lead does NOT restart the SLA (Observed 2026-11-09).** After `ld_sla_check` changed the owner with updateRecord, `WF_Leads_Edit_SetSLA` did not run (Zoho does not fire workflows for updates made by a function): Assigned_At and SLA_Due_At keep the old, past values. CRM_DESIGN_SPEC says "every reassignment restarts the SLA", the task says "on owner change". Should the manager get a new SLA? If yes, `ld_sla_check` must write Assigned_At / SLA_Due_At itself. Waiting for Eid.
5. **Validation is skipped on Create.** The rule does nothing when the record has no id (Create): Assigned_At does not exist yet. `TEST_A12_3` showed Lead Status Not Interested with no Call at 02:23 PM (set at Create, to be confirmed). Is it accepted that a Lead can be created with an outcome status without a Call? Also skipped: `Non-Qualified` + reason `Duplicate` (set by `ld_dedup`).
6. **Role name `Sales_Manager` is written in the function** (the task Clarification names it; same as `shr_role_emails` callers). Move to a `Cfg_Settings` key if Eid prefers.
7. **Link in the notification email** is empty: the CRM record URL needs the org id, which is not in the sources.
8. **How the Assignment Rule is applied (Not Verified).** The Assignment Rules list shows only Rule Name, Module, Created By, Modified By: there is no Active/Inactive switch. Nothing shows that new Leads (manual, web form, import, API) use it. To be checked with the first rep users; if a channel does not use it, which one must (A-14 channels)?
9. **Date workflow honours business hours** (open item in the task, "Observed by Eid"): the Date workflow fired exactly at the due time in all runs; the business-hours arithmetic itself is `shr_bh_add_hours` (A-07). A12-T1 (Thursday → Sunday) is still NOT RUN.

## Placeholders still open
- none new (`conn_crm` is used as in A-06 / A-11)

## Notes
- Test records left in the org (no-delete rule): Leads `TEST_A12_1`, `TEST_A12_2`, `TEST_A12_3`, related Governance_Log rows, one Call (`TEST_A12_2`), one Task (`TEST_A12_3`).
- `TEST_A12_1` was used for several runs; its Lead Owner went Ammar → Mohamed Gad → Ahmed marwan → GNetworkx → Ahmed marwan → GNetworkx.
