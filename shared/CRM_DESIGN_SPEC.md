# CRM Design Spec — GNETWORX (agreed design)
Version 2026-10-28 · Sources: client references → BRD · Decisions: DECISION_LOG (Eid)
Labels: **Draft** = value to confirm with client (still build it, from config) · **Not Verified** = platform behaviour to test before relying on it.

## 1. Modules map
| Module | Type | Owner dev |
|---|---|---|
| Cfg_* config modules, Governance_Log, Integration_Log | custom | Ammar |
| Leads, Accounts, Contacts, Account_Change_Requests | std + custom | Ammar |
| Deals, Meetings/Calls/Tasks fields, BoMs, Quotes | std + custom | Marwan |
| Sales_Orders, Purchase_Orders, Credit_Override_Requests, Tenders, Service_Agreements, Sales_Targets, Products/Vendors sync | std + custom | Gad |

## 2. Config (no hardcoding)
### Cfg_Settings (Key / Value / Description) — initial Draft values
| Key | Value | Note |
|---|---|---|
| Lead_SLA_Working_Hours | 4 | BRD |
| Stagnation_No_Activity_Days | 7 | client weekly report |
| Stagnation_Days | 30 | client weekly report |
| Renewal_Days_Before_End | 60 | Draft (CQ-28) |
| PO_Amount_Tolerance_Type | Amount | strict per BRD |
| PO_Amount_Tolerance_Value | 0 | strict per BRD |
| Bid_Bond_Percent | 2 | BRD M8 |
| Performance_Bond_Percent | 5 | BRD (range 5–10) |
| Performance_Bond_Days | 10 | BRD |
| Tender_Margin_Hurdle_Percent | 15 | BRD |
| GoNoGo_Pass_Score | 70 | BRD |
| Free_Email_Domains | gmail.com,yahoo.com,hotmail.com,outlook.com | Draft |
| Retry_Max_Attempts | 3 | BRD |
| Retry_Interval_Minutes | 15 | Draft |
| Admin_Alert_Emails | gnetworx@outlook.com | Draft — who gets Dead-integration alerts |
### Other config modules
- **Cfg_Approval_Matrix**: Opportunity_Type, Rule_Type (Margin Reduction % / Below Minimum Margin), From_Percent, To_Percent, Approver_Role, Active. Draft rows: ≤20% margin reduction → no approval; >20% → Sales Manager; Tender any discount → GM; below Minimum Margin → GM.
- **Cfg_Payment_Terms**: Name, Advance_Percent, Days. Values (client): 100% Advance (100), 50% Advance / 50% Delivery (50), Net 15/30/60/90 (0).
- **Cfg_Markup_Rules**: Business_Line, Opportunity_Type, Default_Markup_Percent, Minimum_Margin_Percent. Draft 40% / 15%.
- **Cfg_Cost_Types** (tender additional costs): Bank Guarantee Fees, Customs, Subcontractor Labor, Other.
- **Cfg_Engineer_Rates**: Level (Junior/Senior/Expert), Hourly_Rate (Draft values).
- **Cfg_Opportunity_Types**: Type (Tender/ITSM/Trading), PreSales_Notify (ITSM=yes), BoM_Creator (ITSM=Pre-Sales, Trading=Sales, Tender=Pre-Sales), Requires_Contract_Document (Tender=yes). (Create_Project not built — deferred.)
- **Cfg_GoNoGo_Criteria**: Criterion, Weight_Percent. Draft: Technical Feasibility 25, Cash Flow Impact 25, Competitive Landscape 25, Profit Margin 25.
- **Cfg_Zones**: Zone, Zone_Team_Leader (user).

## 3. Leads
Fields: First/Last Name (either may be mandatory), Company, Corporate_Email, Mobile (E.164), Company_Domain, Lead_Source, Apollo_Contact_ID, Business_Line, Opportunity_Type, Lead_Status, Sector, Customer_Size, Customer_Type, Number_of_Users, Competitor_Info, Budget_Bracket, Decision_Maker, Pain_Point, Expected_Timeline, Non_Qualified_Reason, Assigned_At, SLA_Due_At. (Breach history = Governance_Log, no extra flag.)
- Lead_Source: LinkedIn, Apollo.io, Existing Data, Social Media, Website Form, WhatsApp, Exhibition, Phone, Referral, Partner.
- Lead_Status: New, No Answer, Busy, Callback Requested, Not Interested, Qualified, Non-Qualified, Converted, SLA Breached - Pending Reallocation.
- Dedup on every channel: Corporate_Email, Mobile, Company_Domain (except Free_Email_Domains) → append activity to existing record + follow-up task, keep original source/owner.
- Assignment: round-robin to Sales (all lines) within 30 s. SLA: Assigned_At, SLA_Due_At = shr_bh_add_hours(Assigned_At, Lead_SLA_Working_Hours); date-field workflow at SLA_Due_At → if owner unchanged and no Call/Meeting/Email by owner after Assigned_At → owner = Sales Manager, status SLA Breached, notify, log. Every reassignment restarts SLA. Outcome statuses require a logged Call.
- Qualified requires questionnaire/BANT fields (client questionnaire pending — build BANT now).
- Conversion → Account (Prospect) + Contact + Deal (Stage Discovery, copy Business_Line, Opportunity_Type, Is_Existing_Customer) + snapshot log; if Type = Tender → create Tender.

## 4. Accounts / Contacts
Account fields: Account_Name (standard = legal name), Account_Number (standard, label "Customer Code"), Trade_Name, Account_Type (Prospect/Customer, read-only), Customer_Status (Active/Inactive/On Hold), Requires_E_Invoice, Tax_Card_Number (9 digits, unique if filled), Commercial_Registration_No (10 digits), ETA_Activity_Code, Sector, Customer_Size, Customer_Type, Number_of_Users, Zone, Zone_Team_Leader (auto), Account Owner (standard, label "Account Manager"), Payment_Terms (lookup Cfg_Payment_Terms), Credit_Limit (read-only), Credit_Scope (Shared with Parent / Independent), Billing_Routing (Bill to Parent / Bill to Branch), Books_ID, Outstanding_Balance & Overdue_Balance (read-only, from Books), CSAT_Score (1–5). (Competitor info lives on Lead → Deal only.)
- Default Credit_Limit = 0 (= cash in advance).
- Becomes **Customer** when the first SO is created (set by ord_create_sales_order) and is imported to Books via shr_ensure_books_id.
- After Customer: required fields cannot be emptied; no return to Prospect.
- Credit Limit / Tax Card / CR changes only via **Account_Change_Requests** (Blueprint Draft → Pending Approval → Approved/Rejected; approve writes to Account; approver Draft: Commercial Manager).
- Contacts: Mobile E.164; dedup email/mobile.

## 5. Deals
Fields: Lead_Source (standard, mapped from Lead on conversion — kept by Eid), Stage (Discovery, Solution Design, Closed Won, Closed Lost — changed only by Blueprint/functions. Deals Stage cannot be set Read Only in Field Permissions (built-in field — Observed by Eid) → Client Script blocks manual edit in UI (Eid's decision) + Blueprint M-02 is the guard for the transitions), Solution_Phase (BoM in Progress / Quotation, read-only), Business_Line, Opportunity_Type, Is_Existing_Customer, Is_Renewal, Previous_Agreement, Primary_Pre_Sales, Competitor_Info, Reason_For_Loss__s (standard Zoho field "Reason For Loss" — client values, no custom Loss_Reason), Loss_Competitor, Last_Progress_At, Customer_Analysis. (Tender found by its Deal lookup — no back-lookup on Deal.)
- Blueprint: Discovery → Solution Design (MOM attachment ≥ 1; Tender deals need Tender Phase = Go Decision). Common transition **Mark as Lost** (Reason_For_Loss__s + Loss_Competitor mandatory; closes open quotes; Tender → Lost).
- Closed Won set only by system at SO Confirmed.
- Stagnation: Last_Progress_At (stage change, Call/Meeting/Email); alerts at 7 days no activity, Stagnant at 30.
- ITSM: on Solution Design notify all Pre-Sales; button **Take** sets Primary_PreSales (rejects if already set).
- Buttons: **Ready for Quotation** (≥1 Completed BoM; no Draft/Pending BoM; Customer_Analysis/Competitor filled) / **Back to BoM** (no Accepted Quote).
- Meetings: participants (Sales, engineer, customer contact); Meeting_Type includes Demo. Calls/Tasks Purpose includes Follow-up.

## 6. BoMs
Header: BoM_No (auto-number), Deal, BoM_Status, BoM_Type (Standard/Supplementary), Target_Quote (Supplementary only), Total_Cost, Collaborators (multi-user), Status_Reason (reject/cancel reason), Notes. Account / line / type are read from the Deal (not copied).
Subform **BoM_Items**: Line_No, Product (must exist), Qty, Waste_Percent (copied from Product), Qty_Incl_Waste, Selected_Vendor, Vendor_Unit_Price, Line_Cost.
Subform **Vendor_Quotes**: Line_No, Vendor, Unit_Price, Notes (1..N per line). (Lead time / warranty not used by any rule → not built.)
- Max 2 subforms per module (Observed).
- Calculate/Submit = same function: cheapest Unit_Price per Line_No (price only); flags: Qty ≤ 0 blocks, missing price blocks Submit (warns on Calculate), zero price warns.
- Blueprint: Draft → Submit → Pending Approval → GM Approve → Completed (locked) | Reject (reason) → Draft | Cancel (reason) → Cancelled.
- Creator owns the BoM (edits items + prices in Draft); Collaborators edit Vendor_Quotes only.
- ITSM: any Pre-Sales may create; Trading: Sales. Completed BoM never edited — change = new BoM from scratch.
- Supplementary BoM: created from a Draft negotiation clone ("Add Item via BoM"); on Completed its lines are added to that clone.
- Excel upload (~100 items): mechanism Not Verified (spike first).

## 7. Quotes
Header: Quote_Base_No (per deal, QT-YYYY-NNNN), Version_No, Quote_Status, Parent_Quote, Negotiation_Reason, Customer_Feedback, Acceptance fields (see §8), Additional Costs subform (Tender layout only).
Line fields: Product, Qty (customer qty, no waste), Waste_Percent, Purchase_Qty, Vendor, Vendor_Unit_Price, Unit_Cost (effective, incl. waste + additional cost uplift), Markup_Percent, Discount_Type (Percentage default / Amount), Discount_Value, Item_Type, Billing_Type (One-time / Recurring), Source_BoM. (Clone/Edit numbers are computed from Parent_Quote children — no counter fields.) List Price = BoM cost; Amount (formula) = selling after markup and discount (Eid — **SPIKE-01** must confirm PDF and tax behaviour first).
- Created only in Solution Phase = Quotation from the Completed BoMs the user **selects** (Kiosk screen — Candidate, SPIKE-01 (d); fallback: checkbox on BoM). New quote from BoMs = next Version (V1, V2…).
- Selling ≥ cost enforced. Approval: Margin Reduction % and Minimum Margin via Cfg_Approval_Matrix (quote level).
- Blueprint: Draft → Submit → (Approved | Pending Approval → Approve/Reject→Draft) → Send to Customer (PDF AR/EN or email with CC; locked) → Sent → Accept | Negotiate | Reject Quote.
- Negotiate: old → Negotiated (read-only) + Negotiation_Reason (Price/Payment Terms/Delivery Time/Scope/Other) + Customer_Feedback; auto clone `QT-…-V2-Clone-V1` (Parent_Quote); clone may change markup/discount/payment terms, remove lines, change qty, add lines from Completed BoMs, or new items via Supplementary BoM; cannot change vendor/cost.
- Accepted → other open quotes Superseded. Deal Lost → open quotes closed.
- Tender Additional Costs: Cost_Type + Amount; distributed onto line Unit_Cost proportionally; never copied to SO/PO.

## 8. Acceptance → Sales Order → Purchase Orders → Books
- Accept requires: Acceptance_Document_Type (Customer PO / Signed Quote / Award Letter), file, Acceptance_Document_Uploaded; Customer PO → PO_No, PO_Date, PO_Amount, PO_Amount_Basis (Before/After Tax) matching quote total within tolerance.
- Gates for Create SO: E-invoice (Requires_E_Invoice → Tax Card + CR present); Credit: Books outstanding + Exposure ≤ Credit_Limit (Exposure = one-time total × (1 − Advance %)); else **Credit_Override_Requests** approval (Commercial Manager, this SO only); Tender: Performance Bond Issued ≥ award × %.
- **Create Sales Order** (idempotent): Account → Customer + Books import; SO (status Waiting for POs) with One-time lines; one PO per vendor (Goods only, Purchase_Qty, Vendor_Unit_Price locked; stock check in Books — Not Verified); Service_Agreement Draft for Recurring lines.
- PO Blueprint: Draft (Procurement completes) → Submit → Pending Approval (GM Draft) → Approved | Reject→Draft.
- SO unlocks when all POs Approved → Draft → Submit → Sales Manager → Accountant → Confirmed | Reject→Draft.
- SO Confirmed → re-check stock → push SO to Books, then POs linked → Deal Closed Won → notify Operations Manager + Accountant. Books_Sync_Status (Pending/Synced/Partial/Failed).
- **Quotation Edits After Accept** (until SO + POs synced): old quote Edited, its SO/POs/Agreement Cancelled – Edited, Edit copy (`-Edit-V1`, no acceptance fields) → re-accept → new SO/POs.

## 9. Tenders
Tender module 1:1 Deal, auto-created. Fields: Tender_Reference_No, Issuing_Authority, Technical_Submission_Deadline (> today), Financial_Opening_Date, Booklet_Cost, Estimated_Value, Tender_Phase (RFP Study, Go Decision, Envelopes Submitted, Technically Qualified, Awarded, Lost, Cancelled), GoNoGo subform (criterion, weight, score), GoNoGo_Score, GM_Decision, Compliance_Matrix subform (Clause_No, Required_Spec text, Status Compliant/Non-Compliant/Alternative, Proposed_Alternative text, Datasheet file mandatory), Award_Letter, Award_Value, Award_Date, Creator bond IDs/status.
- RFP Study blocks Deal → Solution Design; Go unlocks; No-Go/Lost/Cancelled → Deal Lost + bid-bond release request; Awarded → Quote Accept with award letter; Deal Mark as Lost → Tender Lost.
- Envelopes Submitted needs a Sent quote and complete compliance matrix; matrix locks after.
- Bonds live in Eid's Creator app (G-08).

## 10. Service Agreements
Fields (client Customer Master): Account, Deal, Services_Provided (ITO: Dedicated / ITSM: Hybrid + Remote / ITSM: Remote Only / Other), Visit_Frequency (Daily, 3x/Week, 2x/Week, Weekly, On-demand), Technician_1, Technician_2, Start_Date, End_Date, Fee_Amount, Fee_Frequency (Monthly/Annual), Contract_Status (Active, Expired, Under Renewal, Terminated), Approval_Status (Draft, Pending Approval, Approved), Contract_Document (mandatory for Tender), Penalty_Percent, Liability_Cap, Extra_Visit_Rate, Prepaid_Visits (On-demand only), Allow_On_Credit (On-demand only), Books_Recurring_ID.
- Approved + Start_Date reached → Active → Books recurring invoice. End_Date → Expired (recurring stops).
- **End Agreement** button (one action for both client cases): Effective_End_Date + reason (logged). Customer said "next month is the last" → End_Date = end of that month, last invoice that month, no Renewal Deal (open Renewal Deal → Closed Lost, reason Not Renewing). Immediate end → today → Terminated. (client 31-10)
- Renewal: End − Renewal_Days_Before_End → Under Renewal + Renewal Deal (Is_Renewal, Previous_Agreement, owner = Account Owner (Account Manager)); renewal recurring lines → new Agreement from day after old end.
- **Late payment / cash problems ≠ stop:** service, visits and recurring invoices continue as normal (client 31-10). Customer_Status On Hold has **no automation** (informational).
- **Extra visit / extra request (in scope):** billed extra for that only, as a separate line on the next invoice; rate = pro-rata of what the customer pays (Extra_Visit_Rate default = monthly fee ÷ visits per month; visits per week from Visit_Frequency — 3x/Week = 3, 2x/Week = 2, Weekly = 1, Daily = working days per week from org business hours; visits per month = per week × 52 ÷ 12; Annual fee ÷ 12; editable). Visit counting comes from Creator (C8). Client gives up to ~1 visit over contract without charge (e.g. 2 → up to 3) — rule designed in C8, from config.
- **Out-of-scope work** (e.g. install access doors / a new camera type): separate cost (installation + configuration visits) → normal Quote on a new Deal.
- **Contract change only when the baseline need grows** (e.g. 25 → 60): renegotiate → new Deal (Previous_Agreement = old) → new Agreement; when it becomes Active, old agreement ends the day before (End Agreement logic). No amendment of the old record.
- **On-demand customers** (BRD M5, client silent): dispatch only with prepaid visit vouchers (Prepaid_Visits > 0) or pre-approved credit (Allow_On_Credit); zero balance / expired contract → blocked unless manager override (billable, logged). Visit consumption from Creator (C8).
- **Upgrade revenue** counts for the rep as revenue from an existing client → "Expansion Revenue" KPI (client KPI workbook: Revenue from Existing Clients ÷ Total Revenue) via Is_Existing_Customer on the Deal. No extra field.
- Renewal lead time: 60 days (BRD Contracts & Renewals decision text) — Draft, client not confirmed.
- Open: approver of upgrade/new agreement (Draft Approver_Agreement = Commercial Manager, CQ-25).

## 11. KPI data (reports built in Analytics later)
Sales_Targets (Sales_Rep, Quarter, Revenue_Target, Net_Profit_Target, Avg_Deal_Size_Target, Next_Quarter_Revenue_Target). Weekly activity targets in Cfg_Settings. Is_Existing_Customer on Deal. Commission via **Incentives for Zoho CRM** (rules pending CQ-34).
