# Report — M-03 — Stagnation + meetings/calls fields
Developer: Marwan · Date: 2026-11-03 · Status: In Progress — rebuilding per M-03 Clarifications (2026-11-03)

> **Note (2026-11-03):** This report describes the first build (7 / 30 days typed in the date workflows on Last_Progress_At). The new binding Clarifications replace it: fields `Stagnation_Alert_At` + `Stagnant_At` computed by `dl_update_last_progress` with days from `shr_get_setting`, notify owner + Reporting To, emails not counted, delete `dl_update_last_progress1/2/3`. **Blocker:** `shr_get_setting` and `shr_notify` are built in A-06 (Not Started) — asked Eid: wait for A-06 or use a stub. Report will be updated after the rebuild.

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| Meeting Type | field (picklist) on Meetings | `Meeting_Type` | Values: Discovery, Demo, Follow-up, Other. Placed after Title. |
| Call Purpose | standard field on Calls | Call Purpose (standard) | Value `Follow-up` added; existing values not changed. Existing values show in Arabic in my UI (likely the user language translation of standard values — Not Verified). |
| Meetings Participants | standard field | Participants | Nothing built. Checked: users + contacts in one meeting (see Tests). |
| Is Stagnant | field (checkbox) on Deals | `Is_Stagnant` | System Info, under Last Progress At. Default off. Read Only for non-Admin. Not in spec / UX standard → see Question 2. |
| dl_update_last_progress_deals / _calls / _Meetings | function (automation) ×3, same code | `dl_update_last_progress_deals`, `dl_update_last_progress_calls`, `dl_update_last_progress_Meetings` | One copy per module (F6). Sets `Last_Progress_At` = now and `Is_Stagnant` = false; returns quietly if the id is not a Deal. Updates with `{"trigger":{"workflow"}}` so the date workflows re-evaluate. No loop: the Deals workflows calling it fire on Create / Stage modified; the update changes neither. Code: `src/deluge/dl_update_last_progress_<deals|calls|Meetings>.dg`. |
| WF_Deals_StageChange_Progress | workflow (Deals, Edit, Stage modified) | `WF_Deals_StageChange_Progress` | Function `dl_update_last_progress`, deal_id = Deals - Deal Id. Fires also when Stage changes through the Blueprint (Observed). |
| WF_Calls_Create_Progress | workflow (Calls, Create) | `WF_Calls_Create_Progress` | Function `dl_update_last_progress`, deal_id = Calls - Related To. |
| WF_Meetings_Create_Progress | workflow (Meetings, Create) | `WF_Meetings_Create_Progress` | Function `dl_update_last_progress`, deal_id = Meetings - Related To. |
| WF_Emails_Outgoing_Progress | workflow (Emails, Outgoing email, applied to Deals) | `WF_Emails_Outgoing_Progress` | Function `dl_update_last_progress`, deal_id = Deals - Deal Id. The update does not show in the Deal Timeline; checked on the field value + rule counter (1 Success). |
| WF_Deals_DateNoActivity_Alert | workflow (Deals, Date/Time: Last Progress At + 7 day(s) after, Immediate, Once) | `WF_Deals_DateNoActivity_Alert` | Condition Stage is Discovery / Solution Design. Email Notification to Record Owner + Role Sales Manager, subject "Deal with no activity for 7 days: {Deal Name}". |
| WF_Deals_DateStagnant_Flag | workflow (Deals, Date/Time: Last Progress At + 30 day(s) after, Immediate, Once) | `WF_Deals_DateStagnant_Flag` | Same condition. Field Update `FU_Deals_Set_Is_Stagnan` (name as shown in Zoho) → Is_Stagnant = true. |

## Mid-check fixes (`marwan/reviews/M-03_midcheck.md`)
| # | Result |
|---|---|
| F1 | Done: `Stagnation_Alert_At` + `Stagnant_At` (Date/Time, System Info, RO non-Admin). |
| F2 | Done: `WF_Deals_DateNoActivity_Alert` on Stagnation_Alert_At, `WF_Deals_DateStagnant_Flag` on Stagnant_At, on the date (no offset). Subject "Deal with no recent activity: {Deal Name}". No day numbers in the rules. |
| F3 | Done: recipients = Record Owner + **owner's manager** (Zoho recipient option = the owner's Reporting To). Sales Manager role removed. Delivery to the manager NOT RUN yet (F8). |
| F4 | **Not possible as asked.** A Calls workflow has no "Create" trigger: Record action offers only Incoming call · Outgoing call · Missed call · Scheduled call · Deleted call · Any Action, and only one can be chosen (Observed). `WF_Calls_Create_Progress` kept on **Any Action**. Side effect: a **deleted** call also runs `dl_update_last_progress` (counts as progress) — Not Verified whether editing an old call fires it. See Question 11. |
| F6 | **Partly — deviation.** 4 functions all showed the name `dl_update_last_progress`, same code, no IDs in the UI. Linked: copy A → WF_Deals_StageChange_Progress, WF_Deals_Create_Progress, WF_Emails_Outgoing_Progress · copy B → WF_Meetings_Create_Progress · copy C → WF_Calls_Create_Progress · copy D → nothing. **Copy D (not linked) was deleted without checking its ID** — Claude please confirm via MCP it was one of 803052 / 803068 / 803084. **One function for all is not possible (Observed):** a function already linked to a workflow of one module cannot be picked in a workflow of another module. So 3 copies stay, renamed: `dl_update_last_progress_deals` (Deals: Stage, Create, Outgoing email), `dl_update_last_progress_Meetings`, `dl_update_last_progress_calls`. Same code in all 3 (org saved the trigger list as `{"workflow"}`). See Question 12. |
| F5 | Done: `WF_Deals_Create_Progress` (Deals, Create) → `dl_update_last_progress`, deal_id = Deals - Deal Id. |
| F7 / F8 | Waiting for A-06 (`shr_get_setting`). |

## Deviations from the task
- **Day counts typed in the rules (7 / 30), not read from Cfg_Settings.** A Zoho date workflow has a fixed offset and cannot read config. Values match `Stagnation_No_Activity_Days` = 7 and `Stagnation_Days` = 30 today; if config changes, the two rules must be edited by hand. Written in each rule's description. Alternative if not accepted: see Question 1.
- **Native Email Notification instead of `shr_notify`** (A-07 Not Started). Sales Manager = the role in the recipient list (no user name).
- **Not built (waiting for Eid):** Tasks Purpose (Question 3), Incoming email update (Question 8). `shr_get_setting` not used (Question 5).
- Business days not used: rule uses calendar days ("day(s) after") — the task says days.

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| M03-T1 | PASS (owner) | `TEST M03 Deal 1` (Solution Design): Last_Progress_At set by hand to Oct 27 → `WF_Deals_DateNoActivity_Alert` scheduled for Nov 3 04:25 PM, email "Deal with no activity for 7 days" received correctly. Recipient Role Sales Manager is set; no user in that role yet → Sales Manager delivery NOT RUN. A first try with a time already past scheduled nothing (Observed: date workflows do not run for past times). |
| M03-T2 | PASS | `TEST M03 Deal 2` (Discovery): Last_Progress_At set by hand to Oct 4 04:30 PM → `WF_Deals_DateStagnant_Flag` set Is_Stagnant = true at 04:31 PM. Call added 04:32 PM → `dl_update_last_progress`: Last_Progress_At = Nov 3 04:32 PM, Is_Stagnant true → false. Earlier on `TEST M03 Deal 1`: Call (12:10, again 04:04 after rename), Stage change via Blueprint (12:13), Meeting (12:15), Outgoing email (12:22) → Last_Progress_At updated. |
| Re-schedule after function update | NOT RUN (pending date) | "Upcoming Automated Actions" shows only actions due today, so the new +7 / +30 dates cannot be seen there. With the trigger version: Call on `TEST M03 Deal 2` at Nov 3 04:55 PM → function called once (no loop), Last_Progress_At = 04:55 PM. Deal left untouched → alert email expected **Nov 10 04:55 PM**, flag **Dec 3 04:55 PM** (Claude can check via MCP). |
| Participants (task line) | PASS | `TEST M03 Meeting`: TEST Contact 1 + users Mohamed Gad + Ammar Esmail. No users exist yet with Sales / engineer roles, so roles were not part of the test. |
| Engineer availability (open item) | Observed | Adding users as participants showed no busy / availability warning. Not Verified further. |

## Questions / blockers
1. **Hardcoded 7 / 30 in the date workflows** (Deviation 1): accept, or switch to a computed date field (e.g. `Stagnation_Alert_At` = Last_Progress_At + config) or a daily scheduled function?
2. **`Is_Stagnant`** is in the task but not in the spec or UX_LAYOUT_STANDARD. Built as checkbox in System Info, Read Only for non-Admin — OK?
3. **Tasks have no Purpose field** in Zoho (checked). New field? Name and values besides Follow-up?
4. **No user has the Sales Manager role yet** → that part of T1 cannot run until one exists.
5. **`shr_get_setting`** is not in any task (A-04 says no automation reading config). Who builds it?
6. Alerts only for open Deals (Stage Discovery / Solution Design) — as built. OK?
7. **New Deals start with Last_Progress_At empty** → a Deal nobody touches never gets an alert. Also set it on Deal create?
8. **Incoming email:** an Incoming-email workflow can apply only to Lead / Contact / Vendor, not Deal (Observed). Outgoing works. Should an incoming email from a Contact update all open Deals of that Contact, or Outgoing only?
9. **Scheduled (not yet held) Calls / Meetings** also count as progress (workflow on Create). OK, or only completed ones?
10. `Big Deal Rule` (Deals, Create or Edit, not from M-03) is **inactive**. If someone activates it, it will also run on every progress update (function uses trigger workflow).

11. **F4 (Calls trigger):** no "Create" option on Calls, single choice only. Keep Any Action (deleted call also counts), or pick one type only (e.g. Outgoing call — then Incoming / Scheduled calls are not counted)?

12. **F6 (one function):** Zoho needs one copy per module (Deals / Calls / Meetings). OK to keep 3 copies with the same code? Names as built: `dl_update_last_progress_deals` / `_calls` / `_Meetings` — OK? Every code change must then be made 3 times.

## Placeholders still open
- (none)
