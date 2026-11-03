# A-06 — Answers to your 6 questions (Eid approved 2026-11-03)
Good call to stop and ask. Build with these decisions (task file updated too).

| # | Decision |
|---|---|
| 1 | **Field types** — Target_System: Pick List (Books, Creator, Apollo, Web) · Operation: Single Line (100) · Source_Module: Single Line (100) · Source_Record_ID: Single Line (50) · Idempotency_Key: Single Line (255), **Unique** · Payload: Multi-line **Large** · Response: Multi-line **Large** · Status: Pick List (Pending, Success, Failed, Retrying, Dead), default Pending · Attempts: Integer, default 0 · Last_Error: Multi-line Small · Next_Retry_At: Date/Time · Retry_Function: Single Line (100). Primary field = auto-number. If Zoho refuses a label (e.g. "Record ID" keyword) use the closest label and report the API name. |
| 2 | **Notification helpers move to A-06** (A-07 no longer builds them). (a) `shr_notify(list emails, string subject, string body, string record_link)` — one email to the given addresses (`sendmail`, from `zoho.adminuserid`); empty list → `info` + return, never fail. (b) `shr_role_emails(string role_api_name)` → list of emails of **active** users in that role (CRM Users API through `conn_crm`). (c) Admin alerts: emails from Cfg_Settings key **`Admin_Alert_Emails`** (comma-separated, Draft = `gnetworx@outlook.com`) via `shr_get_setting(...).toList(",")`. Other tasks notify the record owner (owner email from the record), a role (`shr_role_emails`) or the admin list. |
| 3 | **Upsert:** row with same Idempotency_Key exists → if Status = **Success**: change nothing, return its id. Otherwise update that row. No row → create. |
| 4 | **Status/Attempts:** `shr_integration_log` writes each attempt: Attempts + 1, Status = Success or Failed, Response, Last_Error. `shr_schedule_retry(log_id)`: if Attempts < `Retry_Max_Attempts` → Status = Retrying, Next_Retry_At = now + `Retry_Interval_Minutes`; else Status = Dead + `shr_notify(shr_get_setting("Admin_Alert_Emails").toList(","), …)`. |
| 5 | **No dynamic call by name in Deluge.** Build `shr_retry_dispatch(string log_id)`: reads Retry_Function and calls the matching function with an explicit if/else (for now one test branch `test_retry_target`, a `TEST_` function you create for A06-T2). Workflow `WF_Integration_Log_DateRetry_Run` (date field Next_Retry_At, only when Status = Retrying) calls `shr_retry_dispatch`. Later integrations add one branch each. |
| 6 | Report actual API names Zoho generates. |

Also: Delete OFF for non-Admin profiles + Public Read Only data sharing on Integration_Log (same as Governance_Log).

## Answers to your 2 questions + permissions (Eid approved 2026-11-03 17:00)
Part 1 verified via MCP: 12 fields match, Idempotency_Key Unique, Admin_Alert_Emails row OK. Good work.

| # | Decision |
|---|---|
| 1 | **`shr_get_setting` missing key:** `info` + **one Governance_Log row** (event `Missing_Setting`, the key name in Reason, via `shr_gov_log_event`) + return `""`. No default value. Every caller must check for `""`. Test A06-T3 updated. |
| 2 | **No default on Attempts — accepted. Same for Status** (no default Pending needed). `shr_integration_log` always sets both explicitly: create → Attempts = 1, Status = Success/Failed; update → Attempts + 1. |
| 3 | **Integration_Log permissions (10 non-Admin profiles):** View only — Create OFF, Edit OFF (Delete/Export already OFF). Records are written only by functions. **Not Verified** that functions still write when the triggering user's profile has Create OFF → add this check to A06-T1: trigger it as a non-Admin user and report whether the row was written. If it fails, stop and tell Eid (do not turn Create back on yourself). |

Next: build the functions + workflow in the order of the task, then report.

## Round 2 — answers to the report (Eid approved 2026-11-03 19:04)
Verified via MCP: code of shr_get_setting / shr_integration_log / shr_schedule_retry follows the contract; 3 test rows behave as reported. **Workflow retry PASSED (Observed 19:03:51):** `TEST_A06_KEY3` went Attempts 1 → 2, Retrying, Next_Retry_At 19:18:50 with no manual step — so a date workflow re-schedules after the field is changed by a function. Write the 19:18 result (expected Dead) in A06-T2.

| # | Decision |
|---|---|
| Q2 | **Accepted:** emails as comma-separated text in `shr_notify` and `shr_role_emails` (Zoho limit). SHARED_FUNCTIONS.md updated. |
| Q3a | Add a **9th parameter `retry_function` (string)** to `shr_integration_log`; write it to `Retry_Function` on create and update (empty → leave field empty). Update `test_retry_target` and the .dg files. |
| Q3b | Accepted: empty idempotency_key → nothing written, info, returns `""`. |
| Q1 | Sender = `gnetworx@outlook.com` (Eid will verify it later — treat as decided). **Keep `shr_notify` as the stub until Eid says it is verified**; then remove the comments and run the A06-T2 admin email. This alone does not block Ready. |
| Q5 | Non-Admin check (A06-T1): Eid changes your profile temporarily; you run the test and report. Same as before. |
| Note | Write in `shr_integration_log.dg`: two calls with the same new key at the same moment → the 2nd create is refused by the Unique key and returns `""` (no duplicate). Known behaviour, accepted. |
