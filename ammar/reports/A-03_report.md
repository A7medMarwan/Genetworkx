# Report — A-03 — Global picklists
Developer: Ammar · Date: 2026-11-01 · Status: Done

## Built
All 8 are Zoho CRM **Global Sets** (Setup > Customization > Modules and Fields > Global Sets), source = crm, Sort order = Entered order, colors disabled. Values and order exactly as in the task.

| Item | Type | Actual API name | Global Set ID | Values (in order) |
|---|---|---|---|---|
| Business_Line | Global Set | Business_Line | 7668347000000721048 | Telecom & Cabling Infrastructure / Managed IT Services & Outtasking / Cloud & Cyber-Physical Security |
| Opportunity_Type | Global Set | Opportunity_Type | 7668347000000721055 | Tender / ITSM / Trading |
| Lead_Source | Global Set | Lead_Source | 7668347000000721062 | LinkedIn / Apollo.io / Existing Data / Social Media / Website Form / WhatsApp / Exhibition / Phone / Referral / Partner |
| Lead_Status | Global Set | Lead_Status | 7668347000000721076 | New / No Answer / Busy / Callback Requested / Not Interested / Qualified / Non-Qualified / Converted / SLA Breached - Pending Reallocation |
| Customer_Status | Global Set | Customer_Status | 7668347000000721089 | Active / Inactive / On Hold |
| Services_Provided | Global Set | Services_Provided | 7668347000000721096 | ITO: Dedicated / ITSM: Hybrid + Remote / ITSM: Remote Only / Other |
| Visit_Frequency | Global Set | Visit_Frequency | 7668347000000721104 | Daily / 3x/Week / 2x/Week / Weekly / On-demand |
| Fee_Frequency | Global Set | Fee_Frequency | 7668347000000721114 | Monthly / Annual |

Notes:
- Zoho automatically adds a default `-None-` option (sequence 0) at the top of every Global Set. It was not added manually and was not removed.
- None of the sets is associated with a field yet (associated_fields_count = 0). Linking them to fields is done by later tasks (A-08, A-11, M-01, G-10, ...).
- The org already had Zoho default Global Sets (Source, Industry, Country__s, States__s, team_member_role__s, access__s). They were not touched.

## Deviations from the task
none

## Tests
| Test ID | Result | Note |
|---|---|---|
| A03-T1 | PASS | All 8 Global Sets exist with the exact values and order: read back via MCP (getBulkGlobalPicklists with pick_list_values) and compared programmatically against the task — no missing, no extra, order identical (only the automatic `-None-` default is extra). |

## Questions / blockers
- Business_Line value #3: the task says "Cloud & Cyber-Physical Security" while shared/SYSTEM_OVERVIEW.md §1 says "Cloud & Cyber-Physical Security". The task text was used. Please confirm which spelling is the client's.
- Lead_Source and Lead_Status are also standard Leads fields with Zoho default values. How the Leads fields will use these Global Sets (and what happens to the default values) is left to A-11. Please confirm.
- Zoho calls the feature "Global Sets" (not "Global Picklists").

## Placeholders still open
- None for this task.
