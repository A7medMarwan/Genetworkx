# Report — A-06 — Integration_Log + retry helpers
Developer: Ammar · Date: 2026-11-03 · Status: Partial (steps 1–3 done; functions and workflow not built yet)

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| Integration Log | Module (custom) | Integration_Log (id 7668347000000839137) | Label has a space (Zoho naming limit). Shared with Administrator + the 10 profiles (not Standard). Primary field = Auto-Number (`Name`, label "Integration Log Name", hidden on create/edit) per Eid's review. |
| Target System | Field (Pick List: Books, Creator, Apollo, Web) | Target_System | Local pick list. |
| Operation | Field (Single Line, 100) | Operation | |
| Source Module | Field (Single Line, 100) | Source_Module | |
| Source Record ID | Field (Single Line, 50) | Source_Record_ID | Zoho accepted the label. |
| Idempotency Key | Field (Single Line, 255, Unique) | Idempotency_Key | Zoho unique property reports `case_sensitive: false`. |
| Payload | Field (Multi-line Large, 32000) | Payload | |
| Response | Field (Multi-line Large, 32000) | Response | |
| Status | Field (Pick List: Pending, Success, Failed, Retrying, Dead) | Status | Zoho adds a `-None-` option to every pick list (not a value we added). Default shown as Pending in the field properties dialog. |
| Attempts | Field (Number, 9 digits) | Attempts | See Deviations (default 0). |
| Last Error | Field (Multi-line Small, 2000) | Last_Error | |
| Next Retry At | Field (Date/Time) | Next_Retry_At | |
| Retry Function | Field (Single Line, 100) | Retry_Function | |
| Layout | Layout cleanup | n/a | Connected To, Currency, Email, Email Opt Out, Exchange Rate, Secondary Email are in Unused Items (not deleted). Status placed after Response (task order). |
| Data sharing | Org setting | n/a | Integration Log = Public (Read Only). |
| Admin_Alert_Emails | Config row in Cfg_Settings (id 7668347000000854114) | Admin_Alert_Emails | Value `gnetworx@outlook.com`, Description `Draft — who gets Dead-integration alerts`. The 14 existing rows were not changed. |

Not built yet: `shr_get_setting`, `shr_role_emails`, `shr_notify`, `shr_integration_log`, `shr_schedule_retry`, `test_retry_target`, `shr_retry_dispatch`, workflow `WF_Integration_Log_DateRetry_Run`.

## Deviations from the task
- **Attempts default 0:** Eid's review asks for default 0, but the Number field properties dialog has no default-value option. No default was set.
- **Status default Pending:** set in the field properties dialog.
- **Profile permissions:** on the 10 non-Administrator profiles, Delete OFF on Integration_Log, Export OFF, Assignment Rules & Threshold OFF, Mass Delete OFF.
- Create / Edit on Integration_Log for the 10 profiles: the review only says Delete OFF. State to be confirmed by Ammar.

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| A06-T1 | NOT RUN | Needs `shr_integration_log` |
| A06-T2 | NOT RUN | Needs `shr_schedule_retry`, `shr_notify`, `shr_retry_dispatch`, `test_retry_target` and the workflow |
| A06-T3 | NOT RUN | Needs `shr_get_setting` |

## Questions / blockers
1. **`shr_get_setting` with a missing key: what exactly is "error returned + logged"?** The task and `shared/SHARED_FUNCTIONS.md` say "Missing key → throws/returns error and logs; never falls back to a default", but do not say how. Options: (a) log with `info` and return an empty text `""`; (b) log with `info` and also write a row in Governance_Log through `shr_gov_log_event`. Which one?
2. **Attempts default 0 is not available in the Number field dialog.** Is it acceptable to leave it without a default (the function sets Attempts itself on each write)?

## Placeholders still open
- None for this task. (`{{CONN_CRM}}` = `conn_crm`, Ready. `{{CONN_BOOKS}}` is not used by A-06.)
