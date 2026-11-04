# Report — M-03 — Stagnation + meetings/calls fields
Developer: Marwan · Date: 2026-11-04 · Status: Review · Mid-check: `marwan/reviews/M-03_midcheck.md` (F1–F8 + Round 2)

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| Meeting Type | field (picklist) on Meetings | `Meeting_Type` | Discovery, Demo, Follow-up, Other. After Title. |
| Call Purpose | standard field on Calls | Call Purpose (standard) | Value `Follow-up` added; existing values not changed. |
| Meetings Participants | standard field | Participants | Nothing built (standard). |
| Is Stagnant | field (checkbox) on Deals | `Is_Stagnant` | System Info, default off, RO non-Admin. |
| Stagnation Alert At | field (Date/Time) on Deals | `Stagnation_Alert_At` | System Info, RO non-Admin. = Last_Progress_At + `Stagnation_No_Activity_Days`. |
| Stagnant At | field (Date/Time) on Deals | `Stagnant_At` | System Info, RO non-Admin. = Last_Progress_At + `Stagnation_Days`. |
| dl_update_last_progress | function (Standalone, `string deal_id`) | `dl_update_last_progress` | The logic (one copy): Last_Progress_At = now, Is_Stagnant = false, Stagnation_Alert_At / Stagnant_At = now + days from `shr_get_setting`. Missing / non-number setting → that date not changed (shr_get_setting logs it). Update with `{"trigger":{"workflow"}}` so the date workflows re-schedule. Code: `src/deluge/dl_update_last_progress.dg`. |
| dl_update_last_progress_deals | function (automation, wrapper) | `dl_update_last_progress_deals` | One line → standalone. Used by WF_Deals_StageChange_Progress, WF_Deals_Create_Progress, WF_Emails_Outgoing_Progress. |
| dl_update_last_progress_calls | function (automation, wrapper) | `dl_update_last_progress_calls` | One line → standalone. Used by WF_Calls_Create_Progress. |
| dl_update_last_progress_Meetings | function (automation, wrapper) | `dl_update_last_progress_Meetings` | One line → standalone. Used by WF_Meetings_Create_Progress. ID not shown in the Zoho UI (URL has no ID) — please read it via MCP. |
| WF_Deals_Create_Progress | workflow (Deals, Create) | `WF_Deals_Create_Progress` | deal_id = Deals - Deal Id. |
| WF_Deals_StageChange_Progress | workflow (Deals, Edit, Stage modified) | `WF_Deals_StageChange_Progress` | Also fires on Blueprint transitions (Observed). |
| WF_Calls_Create_Progress | workflow (Calls, Any Action) | `WF_Calls_Create_Progress` | deal_id = Calls - Related To. Calls has no "Create" trigger; Any Action kept (Eid Round 2 — Delete is OFF everywhere). |
| WF_Meetings_Create_Progress | workflow (Meetings, Create) | `WF_Meetings_Create_Progress` | deal_id = Meetings - Related To. |
| WF_Emails_Outgoing_Progress | workflow (Emails, Outgoing, applied to Deals) | `WF_Emails_Outgoing_Progress` | deal_id = Deals - Deal Id. Incoming email not counted. |
| WF_Deals_DateNoActivity_Alert | workflow (Deals, Date/Time on Stagnation_Alert_At, on the date, Once) | `WF_Deals_DateNoActivity_Alert` | Stage is Discovery / Solution Design. Email Notification → Record Owner + owner's manager (Reporting To). Subject "Deal with no recent activity: {Deal Name}". No day number in the rule. |
| WF_Deals_DateStagnant_Flag | workflow (Deals, Date/Time on Stagnant_At, on the date, Once) | `WF_Deals_DateStagnant_Flag` | Same condition. Field Update `FU_Deals_Set_Is_Stagnant` (Timeline cuts the name to …Stagnan; full name checked in Field Update Details) → Is_Stagnant = true. |

## Deviations from the task
- **3 automation wrappers + 1 Standalone** instead of one function: Zoho links a function to workflows of one module only (Observed). Logic is in one place (Eid Round 2 F6).
- Uses `shr_get_setting` (built and tested by Ammar, `src/deluge/shr_get_setting.dg`) while **A-06 is still In Progress** — Eid away today, continued as agreed.

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| M03-T1 | PASS (owner) | `TEST M03 Deal 1`: Stagnation_Alert_At set by hand to Nov 4 11:30 → `WF_Deals_DateNoActivity_Alert` scheduled 11:30, email received. **Owner's manager: NOT RUN** — no other users yet, owner has no Reporting To. |
| M03-T1 re-run (F9, Round 3) | PASS | 2026-11-04 after Eid switched to Reporting Hierarchy. Recipients in `WF_Deals_DateNoActivity_Alert` = Owner + Owner's Manager (checked). Owner Ahmed marwan → Reporting Manager Ammar Esmail. `TEST M03 Deal 1`: Stagnation_Alert_At = Nov 4 03:27 PM → email "Deal with no recent activity: TEST M03 Deal 1" scheduled 03:27, received by the owner (03:28) and by Ammar Esmail (seen). |
| M03-T2 | PASS | `TEST M03 Deal 2`: Stagnant_At set by hand to Nov 4 11:30 → Is_Stagnant = true. Call 11:31 → via `dl_update_last_progress_calls`: Last_Progress_At 11:31, Is_Stagnant true → false, Stagnation_Alert_At Nov 11 11:31, Stagnant_At Dec 4 11:31. |
| Standalone Execute | PASS | `dl_update_last_progress` run on `TEST M03 Deal 2` → "OK", Stagnation_Alert_At Nov 11 10:53, Stagnant_At Dec 4 10:53 (7 / 30 read from Cfg_Settings). |
| Wrapper — Calls | PASS | `TEST M03 Deal 1` Call 11:05 → 3 dates set. |
| Wrapper — Meetings | PASS (after fix) | First Meeting (11:07): function called but Deal not updated — argument mapping was wrong. Re-mapped to Meetings - Related To → new Meeting updated the dates. |
| Wrapper — Deal create (F5) | PASS | `TEST M03 Deal 3` created → Last_Progress_At 09:11:58Z, Stagnation_Alert_At +7, Stagnant_At +30. |
| Wrapper — Outgoing email | PASS | `TEST M03 Deal 3`: email sent 11:40 → `WF_Emails_Outgoing_Progress` → `dl_update_last_progress_deals` → 3 dates set to 11:40 (+7 / +30). |
| Wrapper — Stage change (Blueprint) | PASS | `TEST M03 Deal 3`: Move to Solution Design 11:41 (`dl_on_solution_design` ran) → `dl_update_last_progress_deals` → 3 dates set to 11:41. |
| Participants (task line) | PASS | `TEST M03 Meeting`: TEST Contact 1 + users Mohamed Gad + Ammar Esmail. |
| Engineer availability (open item) | Observed | No busy / availability warning when adding users. Not Verified further. |

## Questions / blockers
1. **Deleted function copy (F6):** the copy of `dl_update_last_progress` not linked to any workflow was deleted before I knew the delete-by-ID rule needed its ID (UI shows no IDs). Please confirm via MCP it was one of 7668347000000803052 / …803068 / …803084.
2. ~~Owner's manager~~ — closed by F9 (PASS above).
3. `Big Deal Rule` (org sample, inactive): if activated, it also runs on every progress update (function uses trigger workflow).

## Test records (not deleted)
`TEST M03 Deal 1`, `TEST M03 Deal 2`, `TEST M03 Deal 3`, `TEST M03 Meeting`.

## Placeholders still open
- (none)
