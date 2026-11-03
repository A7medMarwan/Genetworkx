# Shared Functions Contract (built by Ammar — used by everyone)
Status: Planned. Until a function is marked **Ready** in TASK_BOARD, call it through a stub that logs the call, and report it.

| Function | Params | Returns | Does |
|---|---|---|---|
| `shr_gov_log_event` | module (text), record_id (text), event_type (text), reason (text), before (map), after (map) | log record id | Creates a **Governance_Log** row. Actor = current user (user id looked up from `zoho.loginuserid` via `{{CONN_CRM}}`; on failure Actor empty + email in Reason), time = now, Related_Deal = record_id when module = Deals. Snapshots max 2000 chars (truncated). Never edits/deletes. |
| `shr_integration_log` | target (Books/Creator/Apollo/Web), operation, source_module, source_id, idempotency_key, payload (map), response (map), status | log record id | Creates/updates an **Integration_Log** row. If an open row with the same idempotency_key exists → update it, never duplicate. |
| `shr_schedule_retry` | log_id | – | Sets Next_Retry_At = now + Retry_Interval_Minutes (Cfg_Settings); after Retry_Max_Attempts → Status = Dead + alert System Admin. Retry fires via a **date-field workflow** on Next_Retry_At (no frequent schedulers). |
| `shr_get_setting` | key (text) | value (text) | Reads `Cfg_Settings` by Key. Missing key → `info` + Governance_Log row (event `Missing_Setting`, key in Reason) + returns `""`; **never** falls back to a hardcoded default. **Every caller checks for `""`** and stops/handles it. |
| `shr_bh_add_hours` | start (datetime), hours (decimal) | datetime | Adds working hours using org business hours + holidays. |
| `shr_ensure_books_id` | module (Accounts/Products/Vendors), record_id | Books id (text) | If record.Books_ID filled → return it. Else call Books CRM-integration import endpoint `POST /crm/{account|item|vendor}/{crm_id}/import` via `{{CONN_BOOKS}}`, store returned id in Books_ID, log it, return it. (Endpoint returns existing id if already imported — Observed by Eid.) |
| `shr_e164` | phone (text), default_country "+20" | text | Normalises phone to E.164. |
| `shr_notify` | emails (list), subject, body, record_link | – | Sends one email to the list; empty list → info, no failure (A-06). |
| `shr_role_emails` | role_api_name | list of emails | Active users in that role, via CRM Users API + `conn_crm` (A-06). |
| `shr_retry_dispatch` | log_id | – | Called by the Integration_Log date workflow; calls the function named in Retry_Function through an explicit if/else (no dynamic call in Deluge). |

Rules:
- Every function that changes data in another system goes through `shr_integration_log` + `shr_schedule_retry`.
- Every approval / reject / override / breach / conversion calls `shr_gov_log_event`.
- Deluge: always use **explicit parentheses** when mixing `&&` and `||` (Deluge precedence differs from other languages). Check empty text with `ifnull(x,"").trim() == ""`. Store record IDs as text.
