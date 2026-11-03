# Report — A-02 — Roles, profiles, data sharing
Developer: Ammar · Date: 2026-11-02 · Status: Done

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
| Delete OFF (rework, Eid 2026-11-02) | Profile permissions | n/a | n/a | Delete is off in every module on all 10 non-Administrator profiles (Leads, Contacts, Accounts, Deals, Tasks, Meetings, Calls, Products, Quotes, Sales Orders, Purchase Orders, Invoices, Campaigns, Vendors, Price Books, Cases, Solutions, Notes, Attachments). Documents, Forecasts and Visits have no Delete. Administrator keeps Delete. |
| Export Reports / Dashboards OFF (rework, Eid 2026-11-02) | Profile permissions | n/a | n/a | Reports = View, Manage, Schedule; Analytics = View, Manage (no Export) on all 10 non-Administrator profiles. |

Notes:
- Data sharing was already Private by default in this org; it was checked, not changed. Sharing Rules is empty (none required by the task).
- Managing Director/GM and Commercial Manager profiles were first cloned from Administrator by mistake, so they carried admin permissions. Both were deleted and recreated from Standard before any user was assigned. All 10 profiles were then checked in the UI.
- Managing Director/GM and System Admin were placed directly under the default CEO role (the task names no parent for them).
- The org's default roles (CEO, Manager) were not touched.
- Managing Director/GM still had Delete on Attachments after the first pass; it was turned off and the profile page was checked again.
- "Delete Email" (Send Email permissions) is not a record Delete and was left as is. Import Records was left as is.
- Future custom modules (A-04, A-05, ...) must also get Delete OFF for non-Administrator profiles (Eid, rework note).
- Verification: the permission page of every one of the 10 profiles was copied as text and checked line by line: no Delete in Basic Permissions, no Export on Reports/Analytics, Export (Import/Export) off, Mass Delete off, View All / Modify All Records off.

## Deviations from the task
none

## Tests
| Test ID | Result | Note |
|---|---|---|
| A02-T1 | PASS | Run by Eid with Ammar on 2026-11-02 (test Lead `TEST A02 Lead`): Export and Mass Delete not available for Sales Representative. |
| A02-T2 | PASS | Run by Eid with Ammar on 2026-11-02: Lead owned by Marwan is hidden from Sales Representative and visible to Sales Manager. |
| A02-T3 | PASS | Role hierarchy read back via MCP (getRoles) and matches the task list. |
| A02-T4 | NOT RUN | Not run as a login test (no non-Administrator test user). The configuration was verified instead: no Delete in any module on all 10 non-Administrator profiles (see Notes). |

## Questions / blockers
- A02-T4: should I run it as a login test with a test user, or is the profile check enough?

## Placeholders still open
- None for this task.
