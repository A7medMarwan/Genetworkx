# TASK BOARD — GNETWORX CRM
Update only your own rows, inside your PR. Statuses: Not Started → In Progress → Review → **Verified** (Claude, after MCP check) → **Ready** (Eid) | Rework
Developers set In Progress / Review. Claude sets **Verified**. Only Eid sets **Ready** (daily batch). You may build on **Verified** or **Ready** tasks.

| Task | Owner | Title | Depends on | Status | Notes |
|---|---|---|---|---|---|
| A-01 | Ammar | Org settings: business hours, holidays, fiscal year, currencies | Org access | **Ready** | Verified via MCP 2026-11-01; holidays deferred (CQ-36) |
| A-02 | Ammar | Roles, profiles, data sharing | A-01 | **Ready** | Verified via MCP 2026-11-02 |
| A-03 | Ammar | Global picklists | Org access | **Ready** | Verified via MCP 2026-11-02 (8/8 sets exact) |
| A-04 | Ammar | Config modules | A-02, A-03 | **Ready** | Verified via MCP 2026-11-03 (data sharing per report — no MCP tool) |
| A-05 | Ammar | Governance_Log + shr_gov_log_event | A-02 | **Ready** | Verified via MCP 2026-11-02 (Actor via conn_crm, Related_Deal auto) |
| A-06 | Ammar | Integration_Log + retry helpers | A-04 | **Ready** | Verified via MCP 2026-11-04. Follow-ups: shr_notify stub until Eid verifies gnetworx@outlook.com; A06-T1 non-Admin check PASS (with Eid, 2026-11-04) |
| A-07 | Ammar | Shared helpers: business hours, Books ID, E.164, notify | A-01, A-06 | **Ready** | shr_bh_add_hours + shr_e164 verified 2026-11-04. shr_ensure_books_id UNTESTED → A07-T2 = first step of G-02 |
| A-08 | Ammar | Accounts: fields, Prospect/Customer, validations, dedup | A-03, A-04, A-05 | **Ready** | Eid 2026-11-05 (rating 4). Follow-ups: ammar/reviews/A-08_review-2026-11-05.md + Q4 Billing Street only |
| A-09 | Ammar | Account_Change_Requests (pattern P-003) | A-08, A-05 | **Ready** | Eid 2026-11-08 (rating 4). Verified via MCP 2026-11-08: Import/Export/Mass Update OFF (Procurement), lock rule ACR Lock After Submit (Admin excluded), ACR-0006 Locked + Account unchanged + log Account_Change_Invalid. A09-T6 (non-Admin buttons under lock) when a Commercial_Manager user exists — ammar/reviews/A-09_review2-2026-11-08.md |
| A-10 | Ammar | Contacts | A-07, A-08 | **Ready** | Eid 2026-11-08 (rating 4). Verified via MCP 2026-11-08 (TEST_A10_1–5). Follow-up: Edit-normalise test — ammar/reviews/A-10_review-2026-11-08.md |
| A-11 | Ammar | Leads: fields, statuses, questionnaire, dedup | A-03, A-04, A-07 | Rework | 2026-11-09 13:00: Due_Date, Accounts.Phone, Website auto-fill + match, case/owner tests Observed. Contacts Email-domain match fails (conn_crm lacks ZohoCRM.coql.READ → Eid); re-save headers — ammar/reviews/A-11_review2-2026-11-09.md |
| A-12 | Ammar | Lead round-robin + 4h SLA reclaim | A-11, A-07 | Rework | 2026-11-09 15:00: SLA on Create / owner change, Date reclaim, Task-only reclaim (T4), outcome validation Observed (org code = repo). Fix: reclaim must restart the SLA, block outcome status on Create, run T2/T3 with Admin users, rename WF — ammar/reviews/A-12_review-2026-11-09.md |
| A-13 | Ammar | Lead Blueprint + conversion | A-11, M-01, G-07 | Not Started | |
| A-14 | Ammar | Lead channels | A-11 | Not Started | |
| A-15 | Ammar | Reporting Hierarchy check + Pre-Sales sharing rule on Deals | A-02 | Review | Rule Deals_SalesBranch_to_PreSales built (Read Only, Deals still Private); A15-T1/T2/T3 NOT RUN — need Eid to change role/profile temporarily |
| A-16 | Ammar | shr_bp_transition (Blueprint API) | A-05, A-06 | **Ready** | Verified via MCP 2026-11-04 (TEST_A16_1–4). Callers: check the return = "OK" — API accepts a missing During-mandatory field and does nothing; the function detects it. Unblocks G-07 B1 + M-16 |
| M-01 | Marwan | Deals: fields + layouts | A-03 | **Ready** | Verified via MCP 2026-11-02 after 2 reworks |
| M-02 | Marwan | Deal Blueprint + Mark as Lost | M-01, A-05 | **Ready** | Verified via MCP 2026-11-02 (owner = Record Owner, Draft CQ-37) |
| M-03 | Marwan | Stagnation + meetings/calls fields | M-01, A-04 | **Ready** | Verified via MCP 2026-11-04. Follow-up F9: manager email after Reporting Hierarchy (see M-03_midcheck Round 3) |
| M-04 | Marwan | ITSM Pre-Sales notify + Take | M-02, A-04 | **Ready** | Verified via MCP 2026-11-04. 2-user Take + email delivery NOT RUN until Pre-Sales users exist |
| M-05 | Marwan | BoMs module + subforms + permissions | M-01, A-04 | Rework | Export/Import OFF verified (Procurement, MCP). Only the real share test is left (temporary role change approved by Eid) |
| M-06 | Marwan | bom_calculate (Calculate + Submit) | M-05 | **Ready** | Verified via MCP 2026-11-04 (BOM-0003 / BOM-0004) |
| M-07 | Marwan | BoM Blueprint (GM approval) | M-06, A-05 | **Ready** | Eid 2026-11-05 (rating 5). Owner email + GM / non-Admin tests when users exist |
| M-08 | Marwan | BoM Excel upload — SPIKE | M-05 | **Ready** | Eid 2026-11-08 (rating 4). Verified via MCP 2026-11-08 17:00: BoM_Import_Max_Rows = 100 (Observed), 101-row retest PASS (report). Product Code required + unique (Eid 2026-11-08) |
| M-09 | Marwan | Ready for Quotation / Back to BoM | M-07 | **Ready** | Eid 2026-11-05 (rating 5) |
| M-10 | Marwan | Quote fields + line pricing | G-01, M-09 | **Ready** | Eid 2026-11-08 (rating 3). Verified via MCP 2026-11-08: Negotiation_Reason stored = label for all active values; OLD Delivery + Time = Unused (Observed) |
| M-11 | Marwan | Create Quote from BoMs + naming | M-10 | **Ready** | Eid 2026-11-05 (rating 4) |
| M-12 | Marwan | Approval matrix + Quote Blueprint | M-11, A-04 | **Ready** | Eid 2026-11-08 (follow-up rating 5). Was Ready (Eid 2026-11-05). Follow-up F1–F3 verified via MCP 2026-11-08 (org code = repo, CM matrix row, TEST M12 F Tender Pending Approval / Commercial_Manager). Approve CM by a real user when users exist — marwan/reviews/M-batch_review3-2026-11-08.md |
| M-13 | Marwan | Negotiate clone + Supplementary BoM | M-12, M-07 | **Ready** | Eid 2026-11-08 (rating 4). Verified via MCP 2026-11-08 17:00: BTN Add to Quote on BoMs → bom_add_to_quote (Completed Standard only, one Draft clone of the Deal; org code = repo); related list "Negotiation Clones" (Parent_Quote1); V5-Clone-V1 Draft on TEST M04 Deal 1 |
| M-14 | Marwan | Quote PDF (AR/EN) + Send with CC | M-12, G-01 | **Ready** | Eid 2026-11-08 (rating 4). Verified 2026-11-08: T1 (selling price only, no cost columns) + T2 PASS per report. Q1 closed by Eid: VAT is added by the user on the quote, and it adds normally when the Product has a Tax defined → lines made by functions with Tax 0 are expected (Products need their Tax set). Q2 wording/logo + Q3 AR right-to-left = client reference. Templates not readable via MCP (Documented) |
| M-15 | Marwan | Tender Additional Costs on Quote | M-10 | **Verified** | Verified via MCP 2026-11-09 13:00 (Eid Q3: Opportunity_Type on Quotes + LRQuotesTender; T1 QT-2026-0042-V2 +10 %, clone, T2 SO 2 lines) — marwan/reviews/M-15_review-2026-11-09.md |
| M-16 | Marwan | Deal ↔ Tender hooks (dl_close_open_quotes + RFP gate) | M-02, G-07, A-16 | **Ready** | Eid 2026-11-08 (rating 5). Verified via MCP 2026-11-08 17:00: dl_close_open_quotes + dl_mark_as_lost (org = repo, Close Lost via shr_bp_transition); TEST M12 F ITSM quote Closed Lost (Observed). RFP gate = Client Script (UI only, platform — M-07 precedent). Q1: Accepted quotes closed too = same rule, kept (task 'no new rule', C4b). Follow-up for Gad: call dl_close_open_quotes from tnd_close_deal |
| G-01 | Gad | SPIKE-01: Quote price/tax/PDF, Kiosk, Wizard | Org access | **Ready** | Closed by Eid 2026-11-03; findings verified by Claude via MCP (see DECISION_LOG) |
| G-02 | Gad | CRM–Books integration + Products/Vendors sync | A-07 | **Ready** | Eid 2026-11-08 (rating 3). Verified via MCP 2026-11-08: Books_ID filled on TEST G02 Account / TEST_Productgad / Vendor B; Integration_Log rows 6–8 Success; Vendors.Books_ID text 30, Admin RW, others RO; shr_ensure_books_id org = repo. Accounts sync Paused (Eid). PO-push part of G02-T1 → G-05. Books item type → G-05 — gad/reviews/G-02_review-2026-11-08.md |
| G-03 | Gad | Accept + Create-SO gates | M-12, A-08 | **Ready** | Eid 2026-11-08 (rating 4). Verified via MCP 2026-11-08. Follow-ups (next PR): Credit_Override_Requests profiles per Eid Q4 (Sales quote-owner profiles Create + Edit, all View, Delete OFF non-Admin); report COR-0002 → COR-0003; Approve by a real Commercial_Manager when users exist; bond gate → G-08 — gad/reviews/G-03_review-2026-11-08.md · 17:00: F1 + F2 done (Sales Rep/Sales Manager COR View/Create/Edit, Delete OFF — Observed); F3 NOT done on Standard (Observed) — now covered by Ammar's Export follow-up (Eid 2026-11-08); Gad corrects his report → gad/reviews/G-03_followup-2026-11-08.md |
| G-04 | Gad | ord_create_sales_order | G-03, G-02 | Rework | 2026-11-09 13:00: T1/T2 Observed (SO 7668347000001241002 + 3 POs). Fix: copy line Discount + Tax, Owner = quote Owner, header; Q1 → stub agr_create_draft, T3 after G-10 Phase C — gad/reviews/G-04_review-2026-11-09.md |
| G-05 | Gad | PO cycle + SO cycle | G-04, A-05 | Not Started | |
| G-06 | Gad | SO Confirmed → Books + Closed Won | G-05, A-07 | Not Started | |
| G-07 | Gad | Tenders module + sync | M-01, A-04, A-16 (sync part) | **Ready** | Eid 2026-11-05 (rating 4). Follow-up: Sent-quote gate — gad/reviews/G-07_followup-2026-11-05.md |
| G-08 | Gad | Tender ↔ Creator bank guarantees | G-07 | Not Started | |
| G-09 | Gad | Quotation Edits After Accept | G-06, M-13 | Not Started | |
| G-10 | Gad | Service Agreements + Books recurring | G-04, A-07 | In Progress | Phase A checked via MCP 2026-11-05 (OK + 2 fixes: Penalty_Percent, Approval_Status RO). Phase B unblocked; Phase C waits Books + G-04. Q4 profiles → Eid — gad/reviews/G-10_review-2026-11-05.md |
| G-11 | Gad | Renewals + On-demand balance | G-10 | Not Started | |
| G-12 | Gad | Sales Targets + KPI data + Incentives | M-01 | **Ready** | Verified via MCP 2026-11-04 (ST-0001–0004). Incentives installed, plans wait for CQ-34 |
| G-13 | Gad | SPIKE-01 cleanup (delete TEST_ items) | G-01 | **Ready** | Verified via MCP 2026-11-03; 6 Deals deleted by mistake, restored by Eid |
