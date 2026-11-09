# Report — A-02 follow-up — Export OFF on every non-Admin profile
Developer: Ammar · Date: 2026-11-09 · Status: Partial (10 of 11 profiles done; **Standard cannot be changed** — Zoho locks it)

Source: `ammar/reviews/A-02_export-followup-2026-11-08.md` (Eid 2026-11-08, rule C0: export is Admin-only). Nothing else was changed (Import, Mass Update, Mass Delete and every other permission stay as they were).

## Built
| Item | Type | Actual name | Notes |
|---|---|---|---|
| Export OFF | Profile permission (Setup › Users and Control › Security Control › Profiles › Import/Export) | the "Export" toggle of the profile | Turned OFF on 10 profiles (table below). Standard: see Deviations 1. |

## Export modules ticked before → after, per profile
Read from the Export drop-down ("Only modules with view permission are listed") before the change. "After" = the Export toggle turned OFF by Ammar (read back after a reload: see Tests).

| Profile | Export modules ticked before | After | Which modules (before) |
|---|---|---|---|
| Standard | 27 | **27 — locked by Zoho** | Leads, Contacts, Accounts, Deals, Tasks, Meetings, Calls, Products, Quotes, Sales Orders, Purchase Orders, Invoices, Campaigns, Vendors, Price Books, Cases, Solutions, Forecasts, Notes, Competitors, Tenders, BoMs, Sales Targets, Commissions, Payouts, Service Agreements, Credit Override Requests (not Users) |
| Sales Representative | 37 | 0 | all listed modules except Account Change Requests (Leads … Credit Override Requests, incl. Governance Log, Integration Log, every Cfg_ module, Tenders, BoMs, Sales Targets, Service Agreements) |
| Managing Director/GM | 2 | 0 | Service Agreements, Credit Override Requests |
| Commercial Manager | 2 | 0 | Service Agreements, Credit Override Requests |
| Sales Manager | 36 | 0 | all listed modules except Service Agreements and Credit Override Requests (incl. Account Change Requests, Governance Log, Integration Log, Cfg_ modules) |
| Pre-Sales Engineer | 2 | 0 | Service Agreements, Credit Override Requests |
| Operations Manager | 2 | 0 | Service Agreements, Credit Override Requests |
| Field Technical Engineer | 2 | 0 | Service Agreements, Credit Override Requests |
| Accountant | 2 | 0 | Service Agreements, Credit Override Requests |
| Procurement | 2 | 0 | Service Agreements, Credit Override Requests |
| Customer Service | 2 | 0 | Service Agreements, Credit Override Requests |
| Administrator | not touched | not touched | |

## Deviations from the task
1. **Standard could not be changed.** Its Export toggle shows the Zoho message "This permission cannot be modified for this profile", and the module check boxes in the drop-down are greyed out (Import is locked the same way). Standard keeps Export ON for 27 modules. Question 1.

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| Export toggle OFF on the 10 changeable profiles | PASS (as reported by Ammar) | Sales Representative: the Import/Export page showed Export OFF and Import still ON after the change |
| Read back after a reload of each profile | NOT RUN | to be confirmed by Claude via MCP (check-in) |
| Import / Mass Update / other permissions unchanged | PASS | not touched (Sales Representative page: Import ON, Mass Delete OFF as before) |

## Questions / blockers
1. **Standard profile (Zoho-locked):** Export stays ON for 27 modules (Leads, Contacts, Accounts, Deals, … Service Agreements, Credit Override Requests). Which users have the Standard profile? Options for Eid: move those users to a custom profile (a profile change for users, not in my task), or accept it as a platform limit.
2. **Import Records is ON on the profiles** (13–14 modules each, e.g. Leads, Contacts, Accounts, Deals on Standard, Sales Representative, Managing Director/GM, Commercial Manager, Sales Manager …), while the A-11 review says "Import is Admin-only today (C0)". Not changed (outside this task). Close Import in another task?
3. Before this change, 8 of the 10 custom profiles had Export ON only for Service Agreements and Credit Override Requests (Sales Representative and Sales Manager had it for almost every module).

## Placeholders still open
- (none)
