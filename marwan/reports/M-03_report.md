# Report — M-03 — Stagnation + meetings/calls fields
Developer: Marwan · Date: 2026-11-03 · Status: Partial (stagnation alerts wait for Eid's answers) · Started before A-04 Ready — Eid OK 2026-11-03

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| Meeting Type | field (picklist) on Meetings | `Meeting_Type` | Values: Discovery, Demo, Follow-up, Other. Placed after Title. |
| Call Purpose | standard field on Calls | Call Purpose (standard) | Value `Follow-up` added; existing values not changed. Existing values show in Arabic in my UI (likely the user language translation of standard values — Not Verified). |
| Meetings Participants | standard field | Participants | Nothing built. Checked: users + contacts in one meeting (see Tests). |
| Is Stagnant | field (checkbox) on Deals | `Is_Stagnant` | System Info, under Last Progress At. Default off. Read Only for non-Admin. Not in spec / UX standard → see Question 2. |
| dl_update_last_progress | function (automation) | `dl_update_last_progress` | Sets `Last_Progress_At` = now and `Is_Stagnant` = false on the Deal; returns quietly if the id is not a Deal. `updateRecord` without trigger → no workflow loop. Code: `src/deluge/dl_update_last_progress.dg`. |
| WF_Deals_StageChange_Progress | workflow (Deals, Edit, Stage modified) | `WF_Deals_StageChange_Progress` | Function `dl_update_last_progress`, deal_id = Deals - Deal Id. Fires also when Stage changes through the Blueprint (observed). |
| WF_Calls_Create_Progress | workflow (Calls, Create) | `WF_Calls_Create_Progress` | Function `dl_update_last_progress`, deal_id = Calls - Related To. |
| WF_Meetings_Create_Progress | workflow (Meetings, Create) | `WF_Meetings_Create_Progress` | Function `dl_update_last_progress`, deal_id = Meetings - Related To. |
| WF_Emails_Outgoing_Progress | workflow (Emails, Outgoing email, applied to Deals) | `WF_Emails_Outgoing_Progress` | Function `dl_update_last_progress`, deal_id = Deals - Deal Id. The update does not show in the Deal Timeline; checked on the field value + rule counter (1 Success). |

## Deviations from the task
- Not built yet (waiting for Eid): stagnation alert / Is_Stagnant workflows, Tasks Purpose, Incoming email update — see Questions.

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| M03-T1 | NOT RUN | Stagnation alert not built yet (Questions 1, 2, 4, 5, 6). |
| M03-T2 | NOT RUN (partial) | `TEST M03 Deal 1`: Call → Last_Progress_At updated (12:10). Also Stage change via Blueprint (12:13), Meeting (12:15), Outgoing email (12:22) → updated. "Flag cleared" not testable (Is_Stagnant not built). |
| Participants (task line) | PASS | `TEST M03 Meeting`: TEST Contact 1 + users Mohamed Gad + Ammar Esmail. No users exist yet with Sales / engineer roles, so roles were not part of the test. |
| Engineer availability (open item) | Observed | Adding users as participants showed no busy / availability warning. Not Verified further. |

## Questions / blockers
1. **Alert after Stagnation_No_Activity_Days / flag after Stagnation_Days:** a Zoho date-field workflow has a fixed offset typed in the rule, it cannot read Cfg_Settings. Proposal: a computed date field (e.g. `Stagnation_Alert_At` = Last_Progress_At + value from config) and the date workflow on it. Or a daily scheduled function? Which one?
2. **`Is_Stagnant`** is in the task but not in the spec or UX_LAYOUT_STANDARD. Build it as checkbox in System Info, Read Only for non-Admin?
3. **Tasks have no Purpose field** in Zoho (checked). New field? Name and values besides Follow-up?
4. **Notify Sales Manager:** where does the role come from without hardcoding it?
5. **`shr_get_setting`** is not in any task (A-04 says no automation reading config). Who builds it, or do I use a stub?
6. Alerts only for open Deals (Discovery / Solution Design)?
7. **New Deals start with Last_Progress_At empty** → a Deal nobody touches never gets an alert. Also set it on Deal create (WF_Deals_StageChange_Progress on Create or Edit)?
8. **Incoming email:** an Incoming-email workflow can apply only to Lead / Contact / Vendor, not Deal (Observed). Outgoing works. Should an incoming email from a Contact update all open Deals of that Contact, or Outgoing only?

## Placeholders still open
- (none)
