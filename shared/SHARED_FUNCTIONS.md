# Shared Functions Contract (built by Ammar — used by everyone)
Status: Planned. Until a function is marked **Ready** in TASK_BOARD, call it through a stub that logs the call, and report it.

| Function | Params | Returns | Does |
|---|---|---|---|
| `shr_bp_transition` | module, record_id, transition_name, data (map) | `"OK"` / `"NOT_AVAILABLE: …"` / error text | Runs a named Blueprint transition by API (`GET`/`PUT /crm/v6/{module}/{id}/actions/blueprint`, conn_crm) with During fields in `data`; logs `BP_Transition`. **Never update a Blueprint-controlled field (Stage, Tender_Phase, Quote_Stage, SO/PO status) with updateRecord — Zoho refuses (RECORD_IN_BLUEPRINT, Observed).** (A-16) |
| `shr_gov_log_event` | module (text), record_id (text), event_type (text), reason (text), before (map), after (map) | log record id | Creates a **Governance_Log** row. Actor = current user (user id looked up from `zoho.loginuserid` via `{{CONN_CRM}}`; on failure Actor empty + email in Reason), time = now, Related_Deal = record_id when module = Deals. Snapshots max 2000 chars (truncated). Never edits/deletes. |
| `shr_integration_log` | target (Books/Creator/Apollo/Web), operation, source_module, source_id, idempotency_key, payload (map), response (map), status, **retry_function** (text — the function `shr_retry_dispatch` calls on retry) | log record id (text, `""` if nothing written) | Creates/updates an **Integration_Log** row by idempotency_key: Success row → unchanged; other row → Attempts + 1; no row → create (Attempts 1). Never duplicates (key is Unique). |
| `shr_schedule_retry` | log_id | – | Sets Next_Retry_At = now + Retry_Interval_Minutes (Cfg_Settings); after Retry_Max_Attempts → Status = Dead + alert System Admin. Retry fires via a **date-field workflow** on Next_Retry_At (no frequent schedulers). |
| `shr_get_setting` | key (text) | value (text) | Reads `Cfg_Settings` by Key. Missing key → `info` + Governance_Log row (event `Missing_Setting`, key in Reason) + returns `""`; **never** falls back to a hardcoded default. **Every caller checks for `""`** and stops/handles it. |
| `shr_bh_add_hours` | start (**text** `yyyy-MM-dd HH:mm:ss`, Cairo time), hours (**float**) | **text** `yyyy-MM-dd HH:mm:ss` | Adds working hours using org business hours + holidays (read from the org via `conn_crm`). Outside working time → next working day at opening time. Zoho standalone functions take no datetime/decimal (Observed). |
| `shr_ensure_books_id` | module (Accounts/Products/Vendors), record_id | Books id (text) | If record.Books_ID filled → return it. Else call Books CRM-integration import endpoint `POST /crm/{account|item|vendor}/{crm_id}/import` via `{{CONN_BOOKS}}`, store returned id in Books_ID, log it (shr_integration_log), return it. **UNTESTED until Books exists — first step of G-02.** (Endpoint returns existing id if already imported — Observed by Eid.) |
| `shr_e164` | phone (text), default_country (text, caller passes `"+20"`) | text | Strips spaces/dashes; `01xxxxxxxxx` → `+201xxxxxxxxx`; `+…` unchanged; anything else → input unchanged + info. Egypt local format only. |
| `shr_notify` | emails (**comma-separated text** — Zoho standalone functions take no list), subject, body, record_link | `""` | Sends one email from the org address `gnetworx@outlook.com`; empty text → info, no failure (A-06). |
| `shr_role_emails` | role_api_name (case-sensitive) | **comma-separated text** of emails (`""` if none) | Active users in that role, via CRM Users API + `conn_crm` (A-06). Pass the result straight to `shr_notify`. |
| `shr_retry_dispatch` | log_id | – | Called by the Integration_Log date workflow; calls the function named in Retry_Function through an explicit if/else (no dynamic call in Deluge). |

Rules:
- Every function that changes data in another system goes through `shr_integration_log` + `shr_schedule_retry`.
- Every approval / reject / override / breach / conversion calls `shr_gov_log_event`.
- Deluge: always use **explicit parentheses** when mixing `&&` and `||` (Deluge precedence differs from other languages). Check empty text with `ifnull(x,"").trim() == ""`. Store record IDs as text.
