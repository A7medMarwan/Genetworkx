# Report — A-05 — Governance_Log + shr_gov_log_event
Developer: Ammar · Date: 2026-11-02 · Status: Partial

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| Governance Log | Module (Organization module) | Governance_Log (id 7668347000000738370) | Label is "Governance Log" (with a space): Zoho does not accept an underscore in a module name. API name is `Governance_Log` as in the task. |
| Event Type | Field (primary, text) | Name | The module's primary field is used as Event_Type (the task has no separate Name field). |
| Module Name | Field (single line) | Module_Name | |
| Record_ID | Field (single line, text) | Record_ID | Zoho rejected the label "Record ID" ("system keyword"); the label `Record_ID` (with underscore) was accepted. |
| Record Name | Field (single line) | Record_Name | Not filled by the function (see Questions). |
| Actor | Field (User) | Actor | Not filled by the function (see Deviations / Questions). |
| Event Time | Field (Date/Time) | Event_Time | Written by the function in UTC. |
| Reason | Field (multi-line) | Reason | |
| Before Snapshot | Field (multi-line, Plain Text Small) | Before_Snapshot | 2000 characters max. |
| After Snapshot | Field (multi-line, Plain Text Small) | After_Snapshot | 2000 characters max. |
| Related Deal | Field (Lookup to Deals, optional) | Related_Deal | Related list title on Deals: "Governance Log". No mirror components. Not filled by the function. |
| shr_gov_log_event | Function (standalone, Deluge) | standalone.shr_gov_log_event | Params: module, record_id, event_type, reason (String), before, after (Map). Returns the new row id (String), or "" if the row was not created. Code saved in `src/deluge/shr_gov_log_event.dg` (UNTESTED header, see Tests). |
| Permissions | Profile permissions | n/a | Module shared with Administrator + the 10 profiles. Create, Edit, Delete turned off on the 10 non-Administrator profiles (View only), set by hand in the UI; not tested with a login user. |

Notes:
- Zoho default fields Email, Secondary Email, Email Opt Out, Currency, Exchange Rate were removed from the layout ("No extra fields"); they were moved to Unused Items, not deleted. Owner, Created By, Modified By are system fields and stay.
- The function truncates a snapshot longer than 2000 characters and appends `...[truncated]`, so the insert never fails. The 2000 limit is Zoho's field limit (not in the task).
- Empty reason: the Reason field is simply not set, the row is created.
- Test rows created (not deleted, per the no-delete rule): `TEST_A05` (7668347000000748001), `TEST_A05_2` (7668347000000749001), `TEST_A05_3` (7668347000000750001). The Reason of `TEST_A05` was edited by an Administrator during A05-T2.
- The function runs as GNetworkx (rows show Owner/Created By = GNetworkx even when run by Ammar), so Created By cannot replace Actor.

## Deviations from the task
- **Actor is not set.** `zoho.loginuserid` returns the user's email inside the function, but `Actor` (User field) needs the numeric user id (Zoho error INVALID_DATA, expected bigint). `zoho.crm.invokeAPI` is not available. No connection was invented. The line is commented in the code until Eid decides.
- Record Name and Related Deal are not filled (the function contract has no parameter for them).
- Snapshots limited to 2000 characters (Zoho cannot resize a Multi-Line Small field after creation); the function truncates.
- Tests were run with the Execute button in the function editor, not from a test button (a button would leave an extra component that cannot be deleted).

## Tests
| Test ID | Result | Note |
|---|---|---|
| A05-T1 | FAIL | Row is created with Event_Time and all other values (`TEST_A05`, `TEST_A05_2`), but Actor is empty (see Deviations). Run with Execute in the function editor. |
| A05-T2 | FAIL | An Administrator can edit a row (Reason of `TEST_A05` was changed) and the Delete action is available. The Administrator profile cannot be restricted in Zoho. The 10 other profiles are View only (not tested with a login user). |
| A05-T3 | PASS | `TEST_A05_3` created with Reason empty, no error. |

## Questions / blockers
- Actor: please choose: (1) leave Actor empty and accept this in the task, (2) a no-code workflow field update (extra component, not in the task), (3) you create a CRM connection so the function can read the current user id.
- A05-T2: do you accept that only Administrators (developers and Eid) can change or delete log rows, or do you want another control?
- Record Name and Related Deal: should the function fill them (extra parameters or a lookup by record id), or stay empty?
- Snapshots are limited to 2000 characters. If you want 32000 (Plain Text Large), the two fields must be deleted and recreated (Zoho cannot resize them). May I do it?

## Placeholders still open
- None for this task.
