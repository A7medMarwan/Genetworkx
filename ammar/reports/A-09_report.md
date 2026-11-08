# Report — A-09 — Account_Change_Requests (pattern P-003)
Developer: Ammar · Date: 2026-11-05 (rework 2026-11-08) · Status: Rework done, in Review (acceptance tests PASS; rejection email NOT RUN because shr_notify is still a stub, A-06; Approve/Reject buttons for a non-Admin user under the lock NOT RUN)

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| Account Change Requests | Module (custom, Data sharing Private) | `Account_Change_Requests` | Standard layout only |
| Request No | Field, Auto-Number | `Name` | Prefix `ACR-`, starting number `0001` (ACR-0001) |
| Account | Field, Lookup → Accounts, Mandatory | `Account` | Related List Title on the Account: `Account Change Requests`; not marked Public |
| Request Type | Field, Pick List, Mandatory | `Request_Type` | Credit Limit · Tax Card · Commercial Registration |
| Requested Credit Limit | Field, Currency | `Requested_Credit_Limit` | Shown + mandatory by the layout rule when Credit Limit |
| Requested Value | Field, Single Line (20) | `Requested_Value` | Shown + mandatory by the layout rule when Tax Card / Commercial Registration |
| Old Value | Field, Single Line (30) | `Old_Value` | Read Only for every profile except Administrator; filled by `acr_on_submit` |
| Reason | Field, Multi-Line Small, Mandatory | `Reason` | |
| Attachment | Field, File Upload | `Attachment` | |
| Request Status | Field, Pick List, default `Draft` | `Request_Status` | Draft · Pending Approval · Approved · Rejected. Read Only for every profile except Administrator. NOT Mandatory (see Deviations) |
| Layout rule | Layout rule (Standard layout), controlling field Request Type | `ACR Credit Limit Fields` (UI name) | 3 branches: Credit Limit → Show + Mandatory `Requested_Credit_Limit`; Tax Card → Show + Mandatory `Requested_Value`; Commercial Registration → same as Tax Card. Hiding is automatic (fields start hidden, Observed) |
| Blueprint | Blueprint | `BP_Account_Change_Requests_Status` | Field `Request_Status`, entry criteria `Request_Status` is `Draft`. Draft → Submit → Pending Approval → Approve → Approved / Reject → Rejected. Approve and Reject: transition owner = role Commercial Manager. Reject: Note mandatory (DURING) |
| acr_on_submit | Function (automation) | `acr_on_submit(Int acr_id)` | Blueprint Submit, AFTER. Copies the current Account value (Credit_Limit / Tax_Card_Number / Commercial_Registration_No) into `Old_Value`. `src/deluge/acr_on_submit.dg` |
| acr_on_approve | Function (automation) | `acr_on_approve(Int acr_id)` | Blueprint Approve, AFTER. Writes the requested value to the Account, then `shr_gov_log_event` (event `Account_Change_Approved`, before = Old_Value, after = new value). `src/deluge/acr_on_approve.dg` |
| acr_on_reject | Function (automation) | `acr_on_reject(Int acr_id)` | Blueprint Reject, AFTER. `shr_gov_log_event` (event `Account_Change_Rejected`) + `shr_notify` to the record owner. Account not changed. `src/deluge/acr_on_reject.dg` |
| Profiles | Permissions | – | Module access for every profile except Standard and Field Technical Engineer (FTE Toggle OFF); View/Create/Edit, Delete OFF |
| Layout cleanup | Layout | – | Email, Secondary Email, Email Opt Out moved to Unused Items (not in FIELD_DICTIONARY §10) |

## Deviations from the task
1. **`Request_Status` is not Mandatory** (FIELD_DICTIONARY §10 says Req ✔). Zoho does not allow Read Only on a Mandatory field ("The field permission cannot be changed because it is a mandatory field"). The default `Draft` + Read Only means the field is never empty.
2. **Administrator = Read and Write on `Request_Status` and `Old_Value`** (other profiles Read Only). The functions run as Administrator; same pattern as `Zone_Team_Leader` in A-08.
3. **One layout rule with three branches** (Credit Limit / Tax Card / Commercial Registration) instead of two rules. Zoho allows one rule per controlling field (same observation as A-08). The name `ACR Credit Limit Fields` is mine.
4. **Reject reason = mandatory Note in the Reject transition.** FIELD_DICTIONARY §10 has no field for it and `Reason` is the reason of the request itself. Observed: ACR-0003 saved with Notes = 1.
5. **Profile Standard not given access**, same as the other custom modules.

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note |
|---|---|---|
| A09-T1 | PASS | ACR-0002 on TEST_A08_2: Submit → Old_Value `0` (Credit_Limit was empty); Approve → Account Credit_Limit EGP 500,000.00; Governance_Log row `Account_Change_Approved`, Record_ID = ACR-0002, Before `{"Credit_Limit":"0"}`, After `{"Credit_Limit":"500000"}`, Actor Ammar Esmail. Checked in the UI and via MCP |
| A09-T2 | PASS (Account unchanged, log row) · email part NOT RUN | ACR-0003 (700000): Submit → Reject with Note → status Rejected, Account Credit_Limit still 500,000 (Last Update unchanged), Governance_Log row `Account_Change_Rejected`. Email to the owner (ammaresmaiel4@gmail.com) did not arrive: `shr_notify` is still a stub (A-06, waiting for Eid to verify gnetworx@outlook.com). Re-run after that |
| A09-T3 | PASS | ACR-0004 (Credit Limit 800000) and ACR-0005 (Tax Card 987654321) open on TEST_A08_2 at the same time (both Pending Approval). Approve ACR-0004 → Credit_Limit 800000, log 500000 → 800000. Reject ACR-0005 → Tax_Card_Number still 123456789, log row `Account_Change_Rejected`. Checked via MCP |
| Submit copy (extra check) | PASS | Old_Value: ACR-0002 `0`, ACR-0003/ACR-0004 `500000`, ACR-0005 `123456789` (Tax Card) |
| Approve/Reject visible only to Commercial Manager | NOT RUN | Needs a non-Admin user in that role; the buttons were visible to Ammar (Administrator) |

## Rework 2026-11-08 (review ammar/reviews/A-09_review-2026-11-05.md)
| # | Fix | Done | Notes |
|---|---|---|---|
| 1 | Permissions: Import, Export, Mass Update, Merge OFF for Account Change Requests | Yes | Set on all 9 non-Admin profiles with module access: Sales Representative, Managing Director/GM, Commercial Manager, Sales Manager, Pre-Sales Engineer, Operations Manager, Accountant, Procurement, Customer Service. Administrator unchanged. Standard and Field Technical Engineer have no access to the module. Merge = "Find and Merge" under Others |
| 2 | Record Locking after Submit | Yes | Rule `ACR Lock After Submit`: Request_Status is Pending Approval, Approved, Rejected; Automatically ON; lock for All Profiles except Administrator; restricted action Edit; no fields allowed. Observed: ACR-0006 is `Locked__s: true` after Approve. Blueprint buttons for a non-Admin user: **NOT RUN** (Administrator is excluded from the lock; needs a user in Commercial Manager — Eid). If the buttons are hidden, the lock is reduced to Approved + Rejected |
| 3a | Validation on the request | Yes | Validation rule on `Requested_Value` (Save Only) → function `acr_validate_requested_value`: Tax Card exactly 9 digits, Commercial Registration exactly 10 digits. `src/deluge/acr_validate_requested_value.dg` |
| 3b | Duplicate Tax Card check in `acr_on_approve` | Yes | Before the write: another Account with the same Tax_Card_Number → no write, Governance_Log event `Account_Change_Invalid` with the reason, return. `src/deluge/acr_on_approve.dg` |
| 4 | Submit owner | Yes | Submit transition owner = Record Owner (Observed in the Blueprint) |

| Test ID | Result (PASS / FAIL / NOT RUN) | Note |
|---|---|---|
| A09-T4 | PASS | ACR on TEST_A08_2, Tax Card `12345`: refused on save with "Tax Card must be exactly 9 digits". Commercial Registration `12345`: refused on save with "Commercial Registration must be exactly 10 digits". Valid values (9 / 10 digits) not re-tested in this rework |
| A09-T5 | PASS | ACR-0006 on TEST_A08_1, Tax Card `123456789` (already on TEST_A08_2): Submit → Approve; TEST_A08_1 Tax_Card_Number still `111111111`; Governance_Log `Account_Change_Invalid`, Record_ID = ACR-0006, Reason "Tax Card 123456789 already used by Account 7668347000000933104. Account 7668347000000889403 not changed." Checked via MCP |
| A09-T6 | NOT RUN | Approve / Reject buttons visible to a non-Admin user (Commercial Manager) on a Pending Approval request under the lock — needs Eid |

## Questions / blockers
1. **Who may press Submit?** The task only names the transition owner for Approve/Reject (Commercial_Manager). Submit was left at the Zoho default. OK?
2. **Event names** `Account_Change_Approved` and `Account_Change_Rejected` are mine (no list of event types in the sources). OK?
3. **Validations do not run on function writes** (Observed in A-08). On Approve the new Tax Card (9 digits, unique) and CR (10 digits) are therefore not checked by the A-08 rules, and `Requested_Value` has no digit check on the request. Should the request enforce 9/10 digits and uniqueness (needs a validation on this module, outside this task)?
4. **Empty `Credit_Limit` is copied as `0`** into `Old_Value` (FIELD_DICTIONARY: default 0). OK?
5. **Request created by API/import without the requested value:** Approve still moves the status to Approved, the function stops and the Account is not changed (info line only). The layout rule only protects the screen. Is a stricter guard wanted?
6. **Edit while Pending Approval:** the requested value can be edited by users with Edit permission after Submit (Old_Value is already copied). Not verified whether this should be locked.
7. **Section name and order** for this module are not in UX_LAYOUT_STANDARD.md. The default section name (`Account Change Requests Information`) and the order of FIELD_DICTIONARY §10 were used.
8. **shr_notify stub** blocks the email test (A09-T2). Re-test after Eid verifies the sender.
9. **Test records stay in the org** (no-delete rule): ACR-0001 (Draft, on TEST_A08_1, created before the Blueprint), ACR-0002 … ACR-0005 on TEST_A08_2, ACR-0006 on TEST_A08_1 (rework test, duplicate Tax Card, Approved but the Account was not changed). TEST_A08_2 now has Credit_Limit 800000.

## Placeholders still open
- None
