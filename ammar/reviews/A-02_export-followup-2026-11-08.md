# A-02 follow-up — Export OFF on every non-Admin profile (Eid 2026-11-08)
Rule: C0 — export is Admin-only (DECISION_LOG 2026-10-17, 2026-11-02).
Observed by Claude via MCP 2026-11-08 17:00: **Sales Manager** and **Standard** have Export ON for Leads, Contacts, Accounts, Deals, Tasks, Calls, Meetings, Products, Quotes, Sales Orders, Purchase Orders, Invoices, Vendors, Notes, Governance Log, Integration Log, every Cfg_ module, Tenders, BoMs, Sales Targets, Account Change Requests (Standard also Credit_Override_Requests + Service_Agreements).

To do (Ammar):
1. On each of the 11 non-Admin profiles (Standard, Sales Representative, Managing Director/GM, Commercial Manager, Sales Manager, Pre-Sales Engineer, Operations Manager, Field Technical Engineer, Accountant, Procurement, Customer Service): Import/Export → untick Export for **every** module. One profile at a time.
2. Do not change any other permission.
3. Report `ammar/reports/A-02_export-followup.md`: per profile, "Export modules ticked before → 0 after". Own PR.
Gad's G-03 F3 (Standard: COR + Service_Agreements) is covered by this — Gad only corrects his report.
