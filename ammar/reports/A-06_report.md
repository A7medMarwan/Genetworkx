# Report — A-06 — Integration_Log + retry helpers
Developer: Ammar · Date: 2026-11-03 · Status: Partial (everything is built; the retry workflow test is still running; open items for Eid: shr_notify sender, non-Admin test user)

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
| shr_role_emails | Function (standalone, Deluge) | standalone.shr_role_emails | Param: role_api_name (String). Returns the emails of the active users in that role as comma-separated text (empty text if none or on failure; `info` written). The role API name is case-sensitive (`ceo` is not found, `CEO` is). Roles API and Users API are called through `conn_crm`. Code in `src/deluge/shr_role_emails.dg`. |
| shr_get_setting | Function (standalone, Deluge) | standalone.shr_get_setting | Param: key (String). Returns the `Value` of the Cfg_Settings row whose `Name` = key. Missing key: `info` + one Governance_Log row (event `Missing_Setting`, key in Reason, via `shr_gov_log_event`) + returns `""`. A row that exists with an empty Value returns `""` without a Governance_Log row. Code in `src/deluge/shr_get_setting.dg`. |
| shr_integration_log | Function (standalone, Deluge) | standalone.shr_integration_log | Params: target, operation, source_module, source_id, idempotency_key (String), payload, response (Map), status (String). Upsert by Idempotency_Key (Success row: unchanged; other row: Attempts + 1, Status, Response, Last_Error; no row: created with Attempts 1). Returns the row id, or `""` (info) when nothing is written. Code in `src/deluge/shr_integration_log.dg`. Test records in Integration_Log: `TEST_A06_KEY1` (id 7668347000000862002). |
| shr_schedule_retry | Function (standalone, Deluge) | standalone.shr_schedule_retry | Param: log_id (String). Attempts < `Retry_Max_Attempts` → Status Retrying, Next_Retry_At = now + `Retry_Interval_Minutes` (UTC). Otherwise Status Dead, Next_Retry_At cleared, `shr_notify` to `Admin_Alert_Emails`. A missing setting → row unchanged + info. Always returns `""`. Code in `src/deluge/shr_schedule_retry.dg`. |
| test_retry_target | Function (standalone, Deluge, TEST_ function) | standalone.test_retry_target | Param: log_id (String). Logs a Failed attempt for the row's Idempotency_Key (`shr_integration_log`) and calls `shr_schedule_retry`. Used by A06-T2. Code in `src/deluge/test_retry_target.dg`. |
| shr_retry_dispatch | Function (standalone, Deluge) | standalone.shr_retry_dispatch | Param: log_id (String). Reads Retry_Function and calls the matching function with if/else (only the `test_retry_target` branch now). Saved, not tested yet (needs the workflow). Code in `src/deluge/shr_retry_dispatch.dg`. |
| shr_notify | Function (standalone, Deluge) — STUB | standalone.shr_notify | Saved as a stub (body commented, `return "";`) per Eid, see Questions 1. Full code in `src/deluge/shr_notify.dg`. |
| shr_run_retry_dispatch | Function (Automation, Deluge, extra wrapper approved by Eid) | automation.shr_run_retry_dispatch | Param: log_id (Int), returns void. Only calls `standalone.shr_retry_dispatch(log_id.toString())`, because the workflow lists only Automation functions. Code in `src/deluge/shr_run_retry_dispatch.dg`. |
| WF_Integration_Log_DateRetry_Run | Workflow rule (date/time field) | WF_Integration_Log_DateRetry_Run (id 7668347000000854205) | Module Integration_Log, on Next_Retry_At, execution time Immediate, recur Once, condition Status = Retrying, action Function `shr_run_retry_dispatch` with `log_id` = Integration Log Id. Active. |

Test records in Integration_Log (not deleted): `TEST_A06_KEY1` (id 7668347000000862002, Success), `TEST_A06_KEY2` (id 7668347000000866001, Dead), `TEST_A06_KEY3` (id 7668347000000872001, used for the workflow test: Retry_Function typed by hand = `test_retry_target`, `shr_schedule_retry` run at 18:48 → Retrying, Next_Retry_At 19:03). Governance_Log test row: `Missing_Setting` (id 7668347000000852002).

Not built yet: nothing except the real `shr_notify` body (stub, see Questions 1).

## Deviations from the task
- **Attempts default 0:** Eid's review asks for default 0, but the Number field properties dialog has no default-value option. No default was set.
- **`shr_role_emails` return type:** Eid's review says "list of emails", but Zoho does not allow a standalone function to return a list ("Invalid return Type list. Category standalone returns string"). It returns comma-separated text instead; the caller uses `.toList(",")` (same pattern as `Admin_Alert_Emails`). Empty result = empty text.
- **Status default Pending:** set in the field properties dialog.
- **Profile permissions:** on the 10 non-Administrator profiles, Delete OFF on Integration_Log, Export OFF, Assignment Rules & Threshold OFF, Mass Delete OFF.
- Integration_Log permissions on the 10 non-Administrator profiles: View only (Create, Edit, Delete OFF), as in Eid's answer of 2026-11-03 17:00.
- Check as a non-Admin user (A06-T1, Eid): NOT RUN, there is no active user with a non-Administrator profile in the org (all active users are Administrator). A `TEST_<role>` user is needed; creating it is Eid's call.

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| A06-T1 | PARTIAL | Run with Execute in the function editor by Ammar, same Idempotency_Key `TEST_A06_KEY1` twice, status Failed: first run created the row (id 7668347000000862002, Attempts 1), second run returned the same id and updated it (Attempts 2); one row only in Integration_Log. A third run with status Success set the row to Success (Attempts 3, Last_Error cleared); a fourth run with status Failed returned the same id and changed nothing (Attempts 3, Status Success, Modified Time unchanged). NOT RUN yet: the check as a non-Admin user (Create OFF / Edit OFF) required by Eid. |
| A06-T2 | PARTIAL | Row `TEST_A06_KEY2` (id 7668347000000866001): created Failed (Attempts 1); `shr_schedule_retry` → Retrying, Next_Retry_At = +15 min; `test_retry_target` run twice → Attempts 2 Retrying, then Attempts 3 Dead with Next_Retry_At empty. PASS: Status Dead after 3 failures. NOT RUN: the admin email (`shr_notify` is a stub, no email sent; the call with `Admin_Alert_Emails` was made). Retry fired by the workflow (`WF_Integration_Log_DateRetry_Run` → `shr_run_retry_dispatch` → `shr_retry_dispatch` → `test_retry_target`): test running on row `TEST_A06_KEY3` (id 7668347000000872001, Retry_Function typed by hand = `test_retry_target`, Retrying at 18:48 with Attempts 1, Next_Retry_At 19:03). Expected without any manual step: about 19:03 Attempts 2 and Retrying (Next_Retry_At +15 min), about 19:18 Attempts 3 and Dead. Result: PENDING, to be written here. |
| A06-T3 | PASS | Run with Execute in the function editor by Ammar: `Missing_Key` returned `""`, one new Governance_Log row (Name `Missing_Setting`, Module_Name `Cfg_Settings`, Reason `Missing_Key`, Actor Ammar Esmail, id 7668347000000852002). Existing keys returned `15` (`Retry_Interval_Minutes`), `3` (`Retry_Max_Attempts`), `gnetworx@outlook.com` (`Admin_Alert_Emails`). The test row stays in the org (no-delete rule). |

## Questions / blockers
1. **`shr_notify` sender.** Eid's decision 2a says `sendmail` "from `zoho.adminuserid`". Zoho refuses it: *The "from" address can only be either zoho.loginuserid or a verified email address. Please specify a valid email address and try again.* Eid answered: keep the admin user. Built with the literal admin address `gnetworx@outlook.com` as sender (written once in the function, not read from Cfg_Settings). Test result: Zoho refuses it with the same message (Compilation Failed, line `from :sender_email`), because `gnetworx@outlook.com` is not a verified sender address in the org (the only From address available to Ammar's user is his own Gmail; the org email list is empty). The real `shr_notify` cannot be saved or tested. Needed from Eid: verify `gnetworx@outlook.com` as a sender address (it has to be done from that account), or choose another sender (`zoho.loginuserid` or another verified address). Per Eid, `shr_notify` is saved in Zoho as a stub: the whole body is commented out and the function only runs `return "";` (Zoho requires one active return statement). The full code is in `src/deluge/shr_notify.dg`; the comments are removed once the sender is verified. While it is a stub no email is sent.
2. **Argument and return types of `shr_notify`.** Eid's decision says `shr_notify(list emails, ...)`. Zoho allows only string, int, date, float, bool, map arguments and a string return for standalone functions. Built with `emails` as comma-separated text (same pattern as `Admin_Alert_Emails` and `shr_role_emails`); callers pass the text directly, without `.toList(",")`. Accepted?
3. **`shr_integration_log` gaps (built as follows, please confirm):** (a) the contract has no `Last_Error` or `Retry_Function` parameter: `Last_Error` is filled with the response text when status = Failed (cleared otherwise); `Retry_Function` is not written by the function (for A06-T2 it is typed by hand on the test row). How should the real integrations set `Retry_Function`? (b) An empty `idempotency_key` writes nothing (info + returns `""`).
4. (Answered by Eid: the Automation wrapper `shr_run_retry_dispatch` was approved and built, see Built.) Original question: **the workflow cannot call `shr_retry_dispatch`.** In `WF_Integration_Log_DateRetry_Run` (Date/Time on Next Retry At, condition Status = Retrying) the action Function > Existing Functions shows "No Matching Function Found": `shr_retry_dispatch` is a Standalone function, and the workflow only lists Automation-category functions of the module (Not Verified, but the Automation functions of the other developers are the only ones that exist for workflows). Proposed fix: one small Automation function on Integration Log that receives the record id and only calls `standalone.shr_retry_dispatch(<id>.toString())`. This is an extra function not named in the task: allowed? Which name should it have? The workflow rule is not saved until this is answered.
5. **Non-Admin test user.** Eid asked to test that the functions still write to Integration_Log when the triggering user has Create OFF. No such user exists. May I create a `TEST_<role>` user (which role/profile, which email address)?
6. (Answered by Eid) `shr_get_setting` missing key → info + Governance_Log row `Missing_Setting` + return `""`; Attempts/Status without default.

## What is done / what is left
Done (built, and tested as written in Tests): module `Integration_Log` with its 12 fields, layout, sharing, View-only permissions; `Admin_Alert_Emails`; `shr_role_emails`, `shr_get_setting`, `shr_integration_log`, `shr_schedule_retry`, `test_retry_target`, `shr_retry_dispatch`, `shr_run_retry_dispatch`; workflow `WF_Integration_Log_DateRetry_Run`; `shr_notify` saved as a stub.

Left on Ammar's side:
1. Read the result of the workflow test on `TEST_A06_KEY3` (about 19:03 and 19:18) and write it in A06-T2.
2. Commit and push this report, `TASK_BOARD.md` and the `src/deluge` files; set the A-06 row to Review once the workflow test passes.
3. Send the open questions to Eid (below).

Left on Eid's side (A-06 cannot be fully closed without them):
1. Sender of `shr_notify`: verify `gnetworx@outlook.com` as a sender address in the org, or choose another (Questions 1). After that: remove the comments from `shr_notify` in Zoho, test a real email (A06-T2 admin email).
2. Accept `shr_notify` with `emails` as comma-separated text (Questions 2) and the `shr_integration_log` gaps (Questions 3).
3. A non-Admin `TEST_<role>` user (Questions 5), then run the A06-T1 check as that user.

## Placeholders still open
- None for this task. (`{{CONN_CRM}}` = `conn_crm`, Ready. `{{CONN_BOOKS}}` is not used by A-06.)
