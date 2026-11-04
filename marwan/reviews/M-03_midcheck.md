# M-03 — Mid-check (Eid approved 2026-11-03 17:17)
Org checked via MCP 17:05–17:15. Good report: honest status, real test evidence, good questions. Keep going.

## Already OK (keep)
- `Meeting_Type` (Discovery/Demo/Follow-up/Other), Call Purpose `Follow-up`, `Is_Stagnant` (FIELD_DICTIONARY §6).
- `WF_Deals_StageChange_Progress` (fires on Blueprint transitions — your Observed test), `WF_Meetings_Create_Progress`, `WF_Emails_Outgoing_Progress`.

## Fix now (no dependency on A-06)
| # | Fix |
|---|---|
| F1 | Create `Stagnation_Alert_At` and `Stagnant_At` (Date/Time, System Info, Read Only for non-Admin) — FIELD_DICTIONARY §6. |
| F2 | Move `WF_Deals_DateNoActivity_Alert` to field **Stagnation_Alert_At** and `WF_Deals_DateStagnant_Flag` to **Stagnant_At**, both **on the date (0 offset)**. No day numbers inside any rule. Rename the email subject/name so it has no number (e.g. "Deal with no recent activity: {Deal Name}"). |
| F3 | Alert recipients: Record Owner + **owner's Reporting To**. If the native Email Notification has no such option, write it in the report and stop that part (do not use the Sales Manager role). |
| F4 | `WF_Calls_Create_Progress`: trigger = **Create** only (now "any action" — an edit of an old call would look like progress). |
| F5 | New workflow `WF_Deals_Create_Progress` (Deals, Create) → `dl_update_last_progress` (your Q7 — a new Deal must get dates too). |
| F6 | Make sure every workflow calls `dl_update_last_progress` (id 7668347000000803047). Then delete, **one by one by ID**: `dl_update_last_progress1` (7668347000000803052), `dl_update_last_progress2` (7668347000000803068), `dl_update_last_progress3` (7668347000000803084), and `dl_on_solution_design1` (7668347000000760330) only if no workflow/blueprint uses it. |

## After A-06 is Ready (shr_get_setting)
| # | Fix |
|---|---|
| F7 | `dl_update_last_progress`: also set `Stagnation_Alert_At` = now + `shr_get_setting("Stagnation_No_Activity_Days")` days and `Stagnant_At` = now + `shr_get_setting("Stagnation_Days")` days. If a value comes back `""` → do not update those 2 fields (shr_get_setting already logs it). Keep `{"trigger":["workflow"]}` so the date rules reschedule. Update the comments in the .dg (no "7/30"). |
| F8 | Re-run T1 + T2 with the new fields and report. |

## Answers to your 10 questions
1. Hardcoded 7/30 → replaced by computed fields (F1, F2, F7).
2. `Is_Stagnant` → OK as built (it is in FIELD_DICTIONARY §6).
3. Tasks → no change (FIELD_DICTIONARY §15).
4. Sales Manager role → not used; recipient = owner's Reporting To (F3).
5. `shr_get_setting` → Ammar builds it in A-06 (in progress). Wait for it only for F7.
6. Open Deals only (Discovery / Solution Design) → OK.
7. New Deals → yes, F5.
8. Email → **Outgoing only**. Incoming not counted.
9. Scheduled Calls/Meetings count on create → OK.
10. `Big Deal Rule` → org sample, not yours; goes to the cleanup task. Do not touch.

## Round 2 decisions (Eid, 2026-11-03 18:50)
| # | Decision |
|---|---|
| F4 | **Keep** `WF_Calls_Create_Progress` on Any Action. Delete is OFF for every profile, so a deleted call cannot count. |
| F6 | Approved to test: **one Standalone** `dl_update_last_progress(deal_id)` holds the logic; the 3 automation copies (`_deals`, `_calls`, `_Meetings`) only call it (one line). Not Verified that an automation function can call a Standalone one — test first. If it fails, keep the 3 copies and report. |
| Meetings | `dl_update_last_progress_Meetings` is not visible via MCP. Create a Meeting on a TEST Deal, check Last_Progress_At, and write the function ID in the report. |
| Delete | Next deletion: write the ID first, delete one at a time (HOW_WE_WORK). |
| Report | Before Review: remove the stale first-build rows (7/30, Sales Manager) and the answered questions 1–10. |

## Round 3 (Eid, 2026-11-04 14:38) — manager recipient
The org used **Role Hierarchy**, so "owner's manager / Reporting To" did not exist (Claude's mistake in the Clarification). Eid switched Hierarchy Preference to **Reporting Hierarchy**.
| # | Do |
|---|---|
| F9 | After Eid sets Reporting To on the test users: re-select the recipient **Record owner's manager** in `WF_Deals_DateNoActivity_Alert` (if Zoho dropped it), then run M03-T1 again with Stagnation_Alert_At = now + 5 min on a TEST Deal whose owner has a Reporting To → both owner and manager get the email. Report. No code change. |
