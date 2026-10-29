# GNETWORX — CRM Task Plan (by developer)
Updated: 2026-10-28 — Status: Draft (no time commitment)
Rule: each task gets its own MD file in tasks/ before work starts. Review by Eid + Claude via MCP; Pass/Fail recorded with evidence.

## Ammar — Foundation & Customer
| ID | Task | Depends on |
|---|---|---|
| A-01 | Org settings: business hours (Sun–Thu 9–5), holidays, fiscal year, currencies EGP/USD | – |
| A-02 | Roles hierarchy, profiles, data sharing (private + manager), export/mass-delete admin-only | – |
| A-03 | Global picklists: Business Line, Opportunity Type, Lead Source, Lead Status, Customer Status, Services Provided, Visit Frequency, Fee Frequency | – |
| A-04 | Config modules: Discount/Margin Matrix, Payment Terms (Advance %), Markup defaults, Cost Types, Engineer Rates, Opportunity Type Settings, Go/No-Go Criteria, Day-offsets (renewal, stagnation, SLA) | A-03 |
| A-05 | Governance Log module + gov.logEvent() | – |
| A-06 | Integration Log module + retry/alert helper | – |
| A-07 | Shared helpers: business-hours calc, Ensure-Books-ID (P-005) | A-01, A-06 |
| A-08 | Accounts: fields (C1 + client master), Account Type Prospect/Customer, validations, dedup | A-03 |
| A-09 | Account Change Requests module + Blueprint (P-003) | A-05, A-08 |
| A-10 | Contacts: fields, E.164, dedup | A-08 |
| A-11 | Leads: fields, statuses, questionnaire/BANT, dedup function (all channels) | A-03 |
| A-12 | Lead assignment round-robin + SLA (Assigned_At, SLA_Due_At, date workflow, reclaim) | A-07, A-11 |
| A-13 | Lead Blueprint + conversion (Account Prospect, Contact, Deal Discovery; auto Tender when Type=Tender) | A-11, M-01, G-07 |
| A-14 | Lead channels: web form (embedded), Zoho Forms exhibitions, Excel import, Apollo (API) | A-11 |

## Marwan — Sales Engine (Deals → BoM → Quote)
| ID | Task | Depends on |
|---|---|---|
| M-01 | Deals: fields (Business Line, Type, Is Existing Customer, Solution Phase, competitor), layouts | A-03 |
| M-02 | Deal Blueprint: Discovery → Solution Design (MOM ≥1, questionnaire), Mark as Lost (reason + competitor) | M-01, A-05 |
| M-03 | Stagnation alerts (7 / 30 days) + Meetings (participants, Demo type, Follow-up purpose) | M-01, A-04 |
| M-04 | ITSM Pre-Sales notify + "Take" button | M-01 |
| M-05 | BoM module: header, Items subform (Line Type, waste), Vendor Quotes subform, Collaborators, permissions | M-01, A-04 |
| M-06 | BoM Calculate/Submit function (cheapest vendor, waste, totals, data flags) | M-05 |
| M-07 | BoM Blueprint: Submit → GM approve/reject → Completed (lock), Cancel | M-06, A-05 |
| M-08 | BoM Excel upload (~100 items) | M-05 |
| M-09 | Solution Phase buttons: Ready for Quotation / Back to BoM (+ competitor gate) | M-07 |
| M-10 | Quote fields + line pricing (Vendor, Unit Cost, Markup, Amount formula, Billing Type, Item Type) — after SPIKE-01 | G-01, M-09 |
| M-11 | Create Quote from selected Completed BoMs (copy lines, naming V1/V2) | M-10 |
| M-12 | Approval matrix evaluation (margin reduction % + min margin) + Quote Blueprint (Draft → Approved/Pending → Sent → Accepted/Negotiate/Rejected) | M-11, A-04 |
| M-13 | Negotiate clone (Clone-V1…, Parent Quote, reason) + Supplementary BoM | M-12, M-07 |
| M-14 | Quote PDF templates AR/EN + Send with CC | M-12 |
| M-15 | Tender layout on Quote: Additional Costs subform + distribution | M-10 |

## Gad — Orders, Contracts & Integrations
| ID | Task | Depends on |
|---|---|---|
| G-01 | SPIKE-01: PDF shows selling price only; VAT on Amount; Books import endpoint check | org ready |
| G-02 | CRM–Books integration setup + Products/Vendors sync (non-inventory/service) | A-07 |
| G-03 | Accept gates: Acceptance Document (Customer PO / Signed Quote / Award Letter), PO match + tolerance, E-Invoice, credit exposure + override request | M-12, A-08 |
| G-04 | Create Sales Order function: SO (waiting) + per-vendor POs (non-service, purchase qty, stock check) + Agreement Draft for Recurring lines | G-03, G-02 |
| G-05 | PO module + cycle; SO cycle (unlock after POs) | G-04, A-05 |
| G-06 | SO Confirm → Customer import + push SO then POs to Books, Closed Won, Books Sync Partial | G-05, A-07 |
| G-07 | Tender module: fields, scorecard, Compliance Matrix, Tender Phase + Deal sync rules | M-01 |
| G-08 | Tender ↔ Creator bonds links (Request Bid/Performance Bond, status back) + performance-bond gate on Create SO | G-07 (needs Eid's .ds) |
| G-09 | Quotation Edits After Accept (Edit copy, cancel SO/POs, regenerate) | G-06, M-13 |
| G-10 | Service Agreement module + Approval/Contract Status cycle + Books recurring invoice | G-04, A-07 |
| G-11 | Renewal (Under Renewal, Renewal Deal, new Agreement) + On-demand balance/override | G-10 |
| G-12 | Sales Targets module + KPI data fields; Incentives setup (rules pending CQ-34) | M-01 |

## Cross-dev dependencies to watch
- Ammar's A-03/A-05/A-07 unblock everyone → first.
- Marwan M-10 waits for Gad G-01 (SPIKE-01).
- Ammar A-13 needs Marwan M-01 + Gad G-07 (auto Tender on conversion).
