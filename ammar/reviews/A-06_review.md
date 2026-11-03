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
