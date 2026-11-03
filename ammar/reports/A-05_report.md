# Report — A-05 — Governance_Log + shr_gov_log_event
Developer: Ammar · Date: 2026-11-02 · Status: Done

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| Governance Log | Module (Organization module) | Governance_Log (id 7668347000000738370) | Label is "Governance Log" (with a space): Zoho does not accept an underscore in a module name. API name is `Governance_Log` as in the task. |
| Event Type | Field (primary, text) | Name | The module's primary field is used as Event_Type (the task has no separate Name field). |
| Module Name | Field (single line) | Module_Name | |
| Record_ID | Field (single line, text) | Record_ID | Zoho rejected the label "Record ID" ("system keyword"); the label `Record_ID` (with underscore) was accepted. |
| Actor | Field (User) | Actor | Filled by the function (see Notes). |
| Event Time | Field (Date/Time) | Event_Time | Written by the function in UTC. |
| Reason | Field (multi-line) | Reason | |
| Before Snapshot | Field (multi-line, Plain Text Small) | Before_Snapshot | 2000 characters max. |
| After Snapshot | Field (multi-line, Plain Text Small) | After_Snapshot | 2000 characters max. |
| Related Deal | Field (Lookup to Deals, optional) | Related_Deal | Filled by the function when module = Deals. Related list title on Deals: "Governance Log". No mirror components. |
| shr_gov_log_event | Function (standalone, Deluge) | standalone.shr_gov_log_event | Params: module, record_id, event_type, reason (String), before, after (Map). Returns the new row id (String), or "" if the row was not created. Code in `src/deluge/shr_gov_log_event.dg`. |
| Permissions | Profile permissions | n/a | Module shared with Administrator + the 10 profiles. Create, Edit, Delete turned off on the 10 non-Administrator profiles (View only), set in the UI. |

Notes:
- **Record Name** was removed from the layout (moved to Unused Items, not deleted) per Eid's decision. The `Record_Name` field still exists as an unused field.
- Zoho default fields Email, Secondary Email, Email Opt Out, Currency, Exchange Rate were removed from the layout ("No extra fields"); they are in Unused Items, not deleted. Owner, Created By, Modified By are system fields.
- **Actor:** the function reads `zoho.loginuserid` (the user's email), looks up the numeric user id with `GET https://www.zohoapis.com/crm/v6/users/search?email=<email>` through the connection `conn_crm` ({{CONN_CRM}}, ready), and writes it to `Actor`. If the lookup fails, the row is still created: Actor stays empty, `[actor: <email>]` is put at the start of Reason, and the error is written with `info`.
- **Related_Deal:** set to `record_id` when `module == "Deals"`.
- **Snapshots:** longer than 2000 characters are truncated and end with `...[truncated]` (Zoho field limit, accepted by Eid).
- **Empty reason:** the Reason field is simply not set, the row is created.
- The function runs as GNetworkx for the insert (Owner / Created By = GNetworkx), so the real user is only in `Actor`.
- **Test records (not deleted, per the no-delete rule):**
  - Governance_Log rows: `TEST_A05` (7668347000000748001, created by an older version of the code, Event_Time is +10h; its Reason was edited by an Administrator during A05-T2), `TEST_A05_2` (7668347000000749001), `TEST_A05_3` (7668347000000750001), `TEST_A05_4` (7668347000000754001), `TEST_A05_5` (7668347000000755001), `TEST_A05_6` (7668347000000759001).
  - **Test Deal `TEST_A05_Deal`** (id 7668347000000747478), created by me in Deals only to test Related_Deal.

## Deviations from the task
- Module label has a space and the label `Record_ID` has an underscore (Zoho naming limits, see Built). API names match the task.
- Snapshots limited to 2000 characters (Zoho cannot resize a Multi-Line Small field after creation); the function truncates. Accepted by Eid.
- Tests were run with the Execute button in the function editor, not from a test button (a button would leave an extra component that cannot be deleted without Eid's OK).

## Tests
| Test ID | Result | Note |
|---|---|---|
| A05-T1 | PASS | Run with Execute in the function editor by Ammar (not the org owner): row created with Event_Time and Actor = Ammar Esmail (`TEST_A05_4`, `TEST_A05_5`, `TEST_A05_6`). A test from a button run by a non-owner user is NOT RUN, waiting for Eid's answer (see Questions). |
| A05-T2 | PASS | An Administrator can edit/delete a log row (Zoho cannot restrict Administrator): accepted by Eid. The 10 other profiles are View only (not tested with a login user). |
| A05-T3 | PASS | `TEST_A05_3` and `TEST_A05_5`: Reason empty, row created, no error. |
| Related_Deal (Eid rework) | PASS | `TEST_A05_6` with module = Deals and the id of `TEST_A05_Deal`: Related_Deal = TEST_A05_Deal, Actor = Ammar Esmail. With module = Leads (`TEST_A05_4`) Related_Deal stays empty. |

## Questions / blockers
- T1: is Execute from the function editor (run by a non-owner user) enough, or do you want a test button? If a button, may it stay in the org (no-delete rule)?
- The test records listed in Notes (including the Deal `TEST_A05_Deal`) stay in the org. Please include them in the cleanup task (G-13) if you want them removed.

## Placeholders still open
- None for this task (`{{CONN_CRM}}` = `conn_crm`, Ready).
