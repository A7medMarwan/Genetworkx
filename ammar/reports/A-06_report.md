# Report — A-06 — Integration_Log + retry helpers
Developer: Ammar · Date: 2026-11-03 · Status: Partial (nothing built yet, preparation only)

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| (nothing built yet) | – | – | Dependency A-04 is Ready (TASK_BOARD). No module, field, function or workflow has been created in the org. No `.dg` file has been written. |

Checked in the org through the MCP (read only):
- Org is GNetworkx (org944865691).
- `Cfg_Settings` has `Retry_Interval_Minutes` = 15 and `Retry_Max_Attempts` = 3 (key is in the `Name` field, value in `Value`).
- `Integration_Log`, `shr_get_setting`, `shr_integration_log` and `shr_schedule_retry` do not exist yet (no module and no `.dg` file in `src/deluge/`).

## Deviations from the task
(none, because nothing was built)

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| A06-T1 | NOT RUN | Needs `Integration_Log` and `shr_integration_log` |
| A06-T2 | NOT RUN | Needs `shr_schedule_retry` and `shr_notify` (see Questions) |
| A06-T3 | NOT RUN | Needs `shr_get_setting` |

## Questions / blockers
Why the task is not built yet: the build in Zoho has not been done, and the points below are not written in the task or in `shared/`. They are listed here, not decided.
1. **Field types and properties are not in the task.** A-06 gives only the field names and the Status values. Type, size, mandatory, unique and default are not given. Type and size cannot be changed after creation. Which types should be used? (Reference only: Governance_Log uses Single Line, Multi-line 2000 chars, Date/Time.)
2. **`shr_notify` does not exist.** The task says `shr_schedule_retry` notifies the System Admin through `shr_notify`, but `shr_notify` is built in A-07, and A-07 depends on A-06. A06-T2 ("admin notified") cannot be fully tested until it exists. How should this be handled in A-06?
3. **Upsert rule is worded differently.** The task says "upsert by Idempotency_Key". `shared/SHARED_FUNCTIONS.md` says "if an **open** row with the same idempotency_key exists → update it". What should happen when a row with the same key exists but is Success or Dead?
4. **Who updates Attempts and Status?** The task does not say whether `shr_integration_log` or `shr_schedule_retry` increments `Attempts` and sets `Retrying`, `Failed` and `Dead`.
5. **How the workflow calls `Retry_Function` is not defined.** The task says the workflow "calls the function named in Retry_Function". Which arguments are passed, and how a function name stored as text is run from a workflow, is Not Verified. It needs a small test.
6. **Possible Zoho naming limits (not yet checked):** the label `Record ID` is a system keyword in Zoho (A-05). This may also affect `Source_Record_ID`; if so, the API name Zoho generates will be reported.

## Placeholders still open
- None for this task. (`{{CONN_CRM}}` = `conn_crm`, Ready. `{{CONN_BOOKS}}` is not used by A-06.)
