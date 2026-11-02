# Report — A-02 — Roles, profiles, data sharing
Developer: Ammar · Date: 2026-11-02 · Status: Partial

## Built
Roles and profiles were read back via MCP (getRoles, getProfiles) and match the task. Hierarchy: CEO (Zoho default) > Managing Director/GM > (Commercial Manager > Sales Manager > Sales Representative; Commercial Manager > Pre-Sales Engineer; Operations Manager > Field Technical Engineer; Accountant; Procurement; Customer Service). System Admin reports to CEO.

| Item | Type | Actual API name | ID | Notes |
|---|---|---|---|---|
| Managing Director/GM | Role | Managing_Director_GM | 7668347000000721120 | under CEO |
| Commercial Manager | Role | Commercial_Manager | 7668347000000721125 | under Managing Director/GM |
| Sales Manager | Role | Sales_Manager | 7668347000000721130 | under Commercial Manager |
| Sales Representative | Role | Sales_Representative | 7668347000000721135 | under Sales Manager |
| Pre-Sales Engineer | Role | Pre_Sales_Engineer | 7668347000000721140 | under Commercial Manager |
| Operations Manager | Role | Operations_Manager | 7668347000000721145 | under Managing Director/GM |
| Field Technical Engineer | Role | Field_Technical_Engineer | 7668347000000721150 | under Operations Manager |
| Accountant | Role | Accountant | 7668347000000721155 | under Managing Director/GM |
| Procurement | Role | Procurement | 7668347000000721160 | under Managing Director/GM |
| Customer Service | Role | Customer_Service | 7668347000000721165 | under Managing Director/GM |
| System Admin | Role | System_Admin | 7668347000000721170 | under CEO |
| Sales Representative | Profile | Sales_Representative | 7668347000000721175 | cloned from Standard |
| Managing Director/GM | Profile | Managing_Director_GM | 7668347000000721322 | cloned from Standard |
| Commercial Manager | Profile | Commercial_Manager | 7668347000000721369 | cloned from Standard |
| Sales Manager | Profile | Sales_Manager | 7668347000000721415 | cloned from Standard |
| Pre-Sales Engineer | Profile | Pre_Sales_Engineer | 7668347000000721462 | cloned from Standard |
| Operations Manager | Profile | Operations_Manager | 7668347000000721508 | cloned from Standard |
| Field Technical Engineer | Profile | Field_Technical_Engineer | 7668347000000721555 | cloned from Standard |
| Accountant | Profile | Accountant | 7668347000000721601 | cloned from Standard |
| Procurement | Profile | Procurement | 7668347000000721647 | cloned from Standard |
| Customer Service | Profile | Customer_Service | 7668347000000721698 | cloned from Standard |
| System Admin | Profile | Administrator | 7668347000000026011 | uses the built-in Administrator profile, no new profile |
| Default Organization Permissions | Data sharing config | n/a | n/a | Leads, Accounts, Contacts, Deals, Quotes = Private |
| Export / Mass Delete restriction | Profile permissions | n/a | n/a | Export off and Mass Delete off for Leads, Contacts, Accounts, Deals on all 10 new profiles; Administrator keeps both |

Notes:
- Data sharing was already Private by default in this org; it was checked, not changed. Sharing Rules is empty (none required by the task).
- Managing Director/GM and Commercial Manager profiles were first cloned from Administrator by mistake, so they carried admin permissions. Both were deleted and recreated from Standard before any user was assigned. All 10 profiles were then checked in the UI.
- The org's default roles (CEO, Manager) were not touched.

## Deviations from the task
- Test users are not created yet: the CRM "New User" page redirects to Zoho One Admin Panel, which only lets me pick the 4 existing real users and has no way to add new users with my access. Waiting for Eid (see Questions).

## Tests
| Test ID | Result | Note |
|---|---|---|
| A02-T1 | NOT RUN | Needs 1 test user: `TEST_Sales Representative` (role and profile Sales Representative). The test must be run logged in as this user, not as Administrator. The user does not exist yet (see "Why T1 and T2 could not be run" below). |
| A02-T2 | NOT RUN | Needs 3 test users: `TEST_Sales Representative` (Rep A), `TEST_Sales Representative 2` (Rep B) and `TEST_Sales Manager` (their manager; role and profile Sales Manager). It checks Private sharing between the two reps and visibility for their Sales Manager, so each user must be logged in separately. None of the 3 users exist yet. |
| A02-T3 | PASS | Export and Mass Delete are off for Leads, Contacts, Accounts, Deals on every non-Administrator profile; Administrator has both. |

### Why T1 and T2 could not be run
- The task says test users only, named `TEST_<role>`, and permission tests must be run with them, never with the Administrator account. Running T1 or T2 with a real user or as Administrator would give a meaningless result.
- Creating a user in Zoho CRM redirects to Zoho One Admin Panel. With my access, that page (Assign CRM to User(s)) only lists the 4 existing real users (Mohamed Gad, GNetworkx, Ammar Esmail, Ahmed Marwan) and offers "Select users" and "Attach File" only. There is no option to add a new user, and the Zoho One Users page has no Add User button for me.
- I did not assign the new roles or profiles to any real user, because that would change their real permissions.
- Once Eid adds the 3 test users (or grants me user-management rights), I will assign Role and Profile, verify them via MCP (getUsers), run T1 and T2, and update this report.

## Questions / blockers
- BLOCKER: Please add 3 test users in Zoho One (or give me user-management rights): `TEST_Sales Manager` (role and profile Sales Manager), `TEST_Sales Representative` and `TEST_Sales Representative 2` (role and profile Sales Representative). Which emails should be used?
- Should Managing Director/GM and System Admin sit directly under the default CEO role? I did that because the task does not name a parent for them.
- Export loophole: the task restricts Export only for Leads, Contacts, Accounts, Deals. Reports/Analytics export is not covered. Do you want it restricted too?
- Emails and Visits modules kept their Zoho default Public Read/Write/Delete sharing. Please confirm that is acceptable.
- Is my account supposed to be a Zoho One admin for creating users?

## Placeholders still open
- None for this task.
