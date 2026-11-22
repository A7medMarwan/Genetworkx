# FIELD DICTIONARY — single source for every field, value list, status and approver
Version 2026-11-03 · Approved by Eid · **If a task and this file disagree, this file wins — report it.**
Legend: **Req** = mandatory · **RO** = read only for every profile except Administrator (Field Permissions) · **Draft** = value to confirm with client (build it anyway) · **GS** = Global Set (A-03).
Types are Zoho CRM field types. Text length = max characters. If Zoho refuses a label (system keyword) use the closest label and report the API name.

---
## 0. Rules for every new custom module
- Primary field: as listed (auto-number where written).
- Profiles: View for all, Create/Edit only where the task says, **Delete OFF for every non-Administrator profile**.
- Data Sharing: as listed per module (default **Private**; config/log modules **Public Read Only**).
- Remove Zoho default fields that are not listed (Email, Secondary Email, Email Opt Out, Currency, Exchange Rate…) → Unused, never deleted.

## 1. Approvers (Blueprint transition owners) — Draft
Zoho Blueprint transition owners are set **in the Blueprint settings (no code)**. They are NOT read from Cfg_Settings. Changing an approver = admin changes the Blueprint, not code.
| Approval | Transition owner (role API name) | Task |
|---|---|---|
| Account change request | Commercial_Manager | A-09 |
| BoM approval | Managing_Director_GM | M-07 |
| Quote approval | from **Cfg_Approval_Matrix** → see §7 (one transition per approver role, with criteria) | M-12 |
| Credit override | Commercial_Manager | G-03 |
| Purchase Order approval | Managing_Director_GM | G-05 |
| Sales Order step 1 / step 2 | Sales_Manager / Accountant | G-05 |
| Service Agreement approval | Commercial_Manager | G-10 |
| Dispatch override (on-demand) | Operations_Manager | G-11 |
| Tender Go / No-Go | Managing_Director_GM | G-07 |
| Deal transitions | Record Owner (CQ-37) | M-02 ✔ |

## 2. Cfg_Settings keys added after A-04 (each task adds its own keys)
| Key | Value (Draft) | Added by |
|---|---|---|
| Admin_Alert_Emails | gnetworx@outlook.com | A-06 |
| Weekly_Target_Calls / _Meetings / _Demos / _Followups / _New_Leads / _Proposals / _Deals | 10 / 4 / 2 / 8 / 5 / 2 / 1 | G-12 |
| Dispatch_Override_Role | Operations_Manager | G-11 (read by a function, so config is fine) |
Roles read **by functions** may come from Cfg_Settings; **Blueprint owners** cannot (§1).

## 3. Leads (standard module) — Ammar A-11
| Label | API | Type | Values / rule | Req | Section |
|---|---|---|---|---|---|
| First Name / Last Name | standard | — | Last Name Req (Zoho) | ✔ | Lead Info |
| Company | Company | standard | | ✔ | Lead Info |
| Corporate Email | Email | standard (relabel) | dedup key | | Lead Info |
| Mobile | Mobile | standard | E.164 via shr_e164 | | Lead Info |
| Lead Source | Lead_Source | standard picklist | values = GS Lead_Source (set the standard field's values to the client list; link to GS only if Zoho allows — report) | ✔ | Lead Info |
| Business Line | Business_Line | Pick List (GS) | | ✔ | Lead Info |
| Opportunity Type | Opportunity_Type | Pick List (GS) | | | Lead Info |
| Lead Status | Lead_Status | standard picklist | client values (A-03 GS list) | ✔ | Lead Info |
| Budget Bracket | Budget_Bracket | Pick List | < 100K EGP · 100K–500K EGP · 500K–1M EGP · > 1M EGP (Draft) | | Qualification (BANT) |
| Decision Maker | Decision_Maker | Single Line (120) | name + title | | Qualification (BANT) |
| Pain Point | Pain_Point | Multi-line Small | | | Qualification (BANT) |
| Expected Timeline | Expected_Timeline | Pick List | < 1 month · 1–3 months · 3–6 months · > 6 months (Draft) | | Qualification (BANT) |
| Competitor Info | Competitor_Info | Multi-line Small | | | Qualification (BANT) |
| Non-Qualified Reason | Non_Qualified_Reason | Pick List | No Budget · No Need · No Authority · Bad Timing · Competitor · Not Reachable · Duplicate (Draft; Duplicate set by ld_dedup) | when status = Non-Qualified (layout rule) | Qualification (BANT) |
| Sector | Industry | standard (relabel "Sector") | Telecom · Banking & Finance · Healthcare · Oil & Gas · Government · Manufacturing · Education (BRD) | | Company Profile |
| Customer Type | Customer_Type | Pick List | Private · Government · Multinational (Draft) | | Company Profile |
| Number of Users | Number_of_Users | Integer | | | Company Profile |
| Company Domain | Company_Domain | Single Line (100) | lower-case, no www | | Company Profile |
| Assigned At | Assigned_At | Date/Time | RO | | System Info |
| SLA Due At | SLA_Due_At | Date/Time | RO | | System Info |
| Apollo Contact ID | Apollo_Contact_ID | Single Line (50) | RO | | System Info |
Customer_Size: **not built** (Number of Users covers it — Eid).

## 4. Accounts (standard) — Ammar A-08
| Label | API | Type | Values / rule | Req | Section |
|---|---|---|---|---|---|
| Account Name | Account_Name | standard | legal name | ✔ | Customer Info |
| Trade Name | Trade_Name | Single Line (120) | | | Customer Info |
| Customer Code | Account_Number | standard (relabel) | | | Customer Info |
| Account Type | Account_Type | standard picklist → values Prospect · Customer, default Prospect | RO | ✔ | Customer Info |
| Customer Status | Customer_Status | Pick List (GS) | default Active | ✔ | Customer Info |
| Account Manager | Owner | standard (relabel) | | ✔ | Customer Info |
| Zone | Zone | Lookup → Cfg_Zones | | | Customer Info |
| Zone Team Leader | Zone_Team_Leader | User | RO, filled from Zone | | Customer Info |
| Parent Account | Parent_Account | standard | | | Customer Info |
| Sector | Industry | standard (relabel) | same values as Leads | | Profile |
| Customer Type | Customer_Type | Pick List | same as Leads | | Profile |
| Number of Users | Number_of_Users | Integer | | | Profile |
| CSAT Score | CSAT_Score | Pick List | 1 · 2 · 3 · 4 · 5 | | Profile |
| Requires E-Invoice | Requires_E_Invoice | Checkbox | | | Tax & E-Invoice |
| Tax Card Number | Tax_Card_Number | Single Line (9) | 9 digits, unique if filled; RO after Customer (change via A-09) | when E-Invoice | Tax & E-Invoice |
| Commercial Registration No | Commercial_Registration_No | Single Line (10) | 10 digits; RO after Customer | when E-Invoice | Tax & E-Invoice |
| ETA Activity Code | ETA_Activity_Code | Single Line (10) | | | Tax & E-Invoice |
| Payment Terms | Payment_Terms | Lookup → Cfg_Payment_Terms | | ✔ when Customer | Commercial Terms |
| Credit Limit | Credit_Limit | Currency | default 0, RO (A-09 only) | | Commercial Terms |
| Credit Scope | Credit_Scope | Pick List | Independent (default) · Shared with Parent | | Commercial Terms |
| Billing Routing | Billing_Routing | Pick List | Bill to Branch (default) · Bill to Parent | | Commercial Terms |
| Outstanding Balance | Outstanding_Balance | Currency | RO (from Books) | | Finance (from Books) |
| Overdue Balance | Overdue_Balance | Currency | RO (from Books) | | Finance (from Books) |
| Books ID | Books_ID | Single Line (30) | RO | | System Info |
Data sharing: Private (A-02). **Credit_Scope = Shared with Parent:** credit check uses the parent's Credit_Limit and the sum of parent + all its children's outstanding + exposure.

## 5. Contacts — Ammar A-10
Standard fields only. Mobile/Phone → E.164. Dedup on create by Email and Mobile.

## 6. Deals — add to M-01 layout
| Label | API | Type | Values / rule | Section | Task |
|---|---|---|---|---|---|
| Is Stagnant | Is_Stagnant | Checkbox | RO | System Info | M-03 |
| Stagnation Alert At | Stagnation_Alert_At | Date/Time | RO = Last_Progress_At + Stagnation_No_Activity_Days (function) — date workflow fires on it | System Info | M-03 |
| Stagnant At | Stagnant_At | Date/Time | RO = Last_Progress_At + Stagnation_Days | System Info | M-03 |
| Deal No | Deal_No | Auto-Number | prefix none, 4 digits (0001) — used in quote numbers | System Info | M-11 |
| Previous Agreement | Previous_Agreement | Lookup → Service_Agreements | | Renewal | G-10 |

## 7. Quotes (standard) — Marwan M-10…M-15
**Pricing (confirmed in SPIKE-01, Eid test 2026-11-03):** List Price = effective unit **cost** (incl. waste + tender uplift). Amount = **formula** = Selling_Unit_Price × Quantity. Zoho line tax is calculated on Amount → VAT correct. Line discount = Zoho standard line **Discount** (amount; % entry if Zoho allows — check and report).
**Quote Status = standard field `Quote_Stage`** (label "Quote Status") values, in order: Draft · Pending Approval · Approved · Sent · Accepted · Negotiated · Rejected · Superseded · Edited · Closed Lost. RO (changed by Blueprint/functions).

Header (custom):
| Label | API | Type | Values / rule | Section |
|---|---|---|---|---|
| Quote Base No | Quote_Base_No | Single Line (20) | `QT-<year of first quote>-<Deal_No>` e.g. QT-2026-0007; RO | System Info |
| Version No | Version_No | Integer | RO | System Info |
| Parent Quote | Parent_Quote | Lookup → Quotes | RO | Negotiation |
| Payment Terms | Payment_Terms | Lookup → Cfg_Payment_Terms | default from Account | Quote Info |
| Required Approver Role | Required_Approver_Role | Single Line (60) | RO, set by qte_evaluate_approval (empty = no approval) | System Info |
| Margin Reduction % | Margin_Reduction_Percent | Percent | RO | System Info |
| Effective Margin % | Effective_Margin_Percent | Percent | RO | System Info |
| Negotiation Reason | Negotiation_Reason | Pick List | Price · Payment Terms · Delivery Time · Scope · Other | Negotiation |
| Customer Feedback | Customer_Feedback | Multi-line Small | | Negotiation |
| Acceptance Document Type | Acceptance_Document_Type | Pick List | Customer PO · Signed Quote · Award Letter | Acceptance |
| Acceptance Document | Acceptance_Document | File Upload | | Acceptance |
| Acceptance Document Uploaded | Acceptance_Document_Uploaded | Checkbox | RO; never copied | Acceptance |
| PO No | PO_No | Single Line (50) | | Acceptance |
| PO Date | PO_Date | Date | | Acceptance |
| PO Amount | PO_Amount | Currency | | Acceptance |
| PO Amount Basis | PO_Amount_Basis | Pick List | Before Tax · After Tax | Acceptance |
Quote numbering: Subject = `<Quote_Base_No>-V<Version_No>`; negotiation clone `<parent subject>-Clone-V<n>`; edit copy `<parent subject>-Edit-V<n>` (n = count of existing children of that parent + 1).

Quoted Items (line subform, custom):
| Label | API | Type | Rule |
|---|---|---|---|
| Markup % | Markup_Percent | Percent | default from Cfg_Markup_Rules (Business Line + Opportunity Type) |
| Selling Unit Price | Selling_Unit_Price | Formula (Currency) | List Price × (1 + Markup %/100) |
| Amount | Amount (standard) | Formula | Selling_Unit_Price × Quantity (as in Eid's test) |
| Waste % | Waste_Percent | Percent | RO, from BoM line |
| Purchase Qty | Purchase_Qty | Decimal | RO, Quantity × (1 + Waste %/100) |
| Vendor | Vendor | Lookup → Vendors | RO |
| Vendor Unit Price | Vendor_Unit_Price | Currency | RO |
| Item Type | Item_Type | Pick List | Goods · Service, RO |
| Billing Type | Billing_Type | Pick List | One-time · Recurring |
| Source BoM | Source_BoM | Lookup → BoMs | RO |
The SPIKE fields `TEST_Markup_Percent`, `TEST_Selling_Price` are replaced by the two fields above (M-10 moves the Amount formula to them; old TEST_ fields → Unused).

Additional Costs (subform, Tender layout only — M-15): Cost Type (Lookup → Cfg_Cost_Types, Req) · Amount (Currency, Req) · Notes (Single Line 255). **First step of M-15: check Zoho allows a 2nd subform on Quotes — report before building.**

Quote approval (§1): qte_evaluate_approval sets Required_Approver_Role + Quote_Stage (Approved or Pending Approval). Blueprint state *Pending Approval* has one **Approve** and one **Reject** transition per approver role in Cfg_Approval_Matrix (today: Sales_Manager, Managing_Director_GM), each with criteria `Required_Approver_Role = <role>` and owner = that role. **First step of M-12: confirm Blueprint transition criteria work on a custom field — report.**

## 8. BoMs (custom, Private) — Marwan M-05…M-07
Header:
| Label | API | Type | Values / rule | Req | Section |
|---|---|---|---|---|---|
| BoM No | Name | Auto-Number | BOM-0001 | ✔ | BoM Info |
| Deal | Deal | Lookup → Deals | | ✔ | BoM Info |
| BoM Type | BoM_Type | Pick List | Standard (default) · Supplementary | ✔ | BoM Info |
| Target Quote | Target_Quote | Lookup → Quotes | only Supplementary (layout rule) | | BoM Info |
| BoM Status | BoM_Status | Pick List | Draft · Pending Approval · Completed · Cancelled; RO | ✔ | BoM Info |
| Collaborators | Collaborators | Multi-User | | | BoM Info |
| Total Cost | Total_Cost | Currency | RO | | Totals |
| Notes | Notes | Multi-line Small | | | Notes |
| Status Reason | Status_Reason | Multi-line Small | filled on Reject/Cancel | | Notes |
Subform **BoM_Items**: Line No (Integer, Req) · Product (Lookup → Products, Req) · Qty (Decimal, Req, > 0) · Waste % (Percent, RO, copied from Product) · Qty incl. Waste (Decimal, RO) · Selected Vendor (Lookup → Vendors, RO) · Vendor Unit Price (Currency, RO) · Line Cost (Currency, RO).
Subform **Vendor_Quotes**: Line No (Integer, Req) · Vendor (Lookup → Vendors, Req) · Unit Price (Currency, Req) · Notes (Single Line 255).
Products (add, M-05): Waste % (Percent, default 0) · Item Type (Pick List Goods · Service, Req) · Default Billing Type (Pick List One-time · Recurring, default One-time) · Business Line (Pick List GS) · Books ID (Single Line 30, RO).

## 9. Sales Orders / Purchase Orders (standard) — Gad G-03…G-06
**SO `Status`** values: Waiting for POs · Draft · Pending Sales Manager · Pending Accountant · Confirmed · Cancelled - Edited. RO.
**PO `Status`** values: Draft · Pending Approval · Approved · Cancelled - Edited. RO.
Vendors (add, G-02): Books ID (`Books_ID`, Single Line 30, RO, System Info) — Eid 2026-11-04.
SO custom: Source Quote (Lookup → Quotes, RO) · Books ID (Single Line 30, RO) · Books Sync Status (Pick List Pending · Synced · Partial · Failed, RO).
PO custom: Related Sales Order (Lookup → Sales_Orders, RO) · Payment Terms (Lookup → Cfg_Payment_Terms, Req on Submit) · Books ID · Books Sync Status (same as SO). Delivery date = standard **Due Date** (Req on Submit).
SO lines: List Price = quote line **Selling_Unit_Price**, Quantity = customer Qty (One-time lines only). PO lines: Quantity = Purchase_Qty, List Price = Vendor_Unit_Price.

## 10. Account_Change_Requests (custom, Private) — Ammar A-09
| Label | API | Type | Values / rule | Req |
|---|---|---|---|---|
| Request No | Name | Auto-Number | ACR-0001 | ✔ |
| Account | Account | Lookup → Accounts | | ✔ |
| Request Type | Request_Type | Pick List | Credit Limit · Tax Card · Commercial Registration | ✔ |
| Requested Credit Limit | Requested_Credit_Limit | Currency | when Credit Limit (layout rule) | |
| Requested Value | Requested_Value | Single Line (20) | when Tax Card / CR | |
| Old Value | Old_Value | Single Line (30) | RO, filled on Submit | |
| Reason | Reason | Multi-line Small | | ✔ |
| Attachment | Attachment | File Upload | | |
| Request Status | Request_Status | Pick List | Draft · Pending Approval · Approved · Rejected; RO | ✔ |

## 11. Credit_Override_Requests (custom, Private) — Gad G-03
| Label | API | Type | Rule | Req |
|---|---|---|---|---|
| Request No | Name | Auto-Number | COR-0001 | ✔ |
| Quote | Quote | Lookup → Quotes | valid for this quote only | ✔ |
| Account | Account | Lookup → Accounts | RO | |
| Exposure Amount | Exposure_Amount | Currency | RO | |
| Outstanding Balance | Outstanding_Balance | Currency | RO snapshot | |
| Credit Limit | Credit_Limit | Currency | RO snapshot | |
| Reason | Reason | Multi-line Small | | ✔ |
| Request Status | Request_Status | Pick List | Draft · Pending Approval · Approved · Rejected; RO | ✔ |

## 12. Tenders (custom, Private) — Gad G-07
| Label | API | Type | Values / rule | Req | Section |
|---|---|---|---|---|---|
| Tender Reference No | Name | Single Line (50) | unique | ✔ | Tender Info |
| Deal | Deals | Lookup → Deals | 1:1 enforced by tnd_create_for_deal (API name `Deals` kept, Eid 2026-11-03) | ✔ | Tender Info |
| Issuing Authority | Issuing_Authority | Single Line (120) | | ✔ | Tender Info |
| Tender Phase | Tender_Phase | Pick List | RFP Study · Go Decision · No-Go · Envelopes Submitted · Technically Qualified · Awarded · Lost · Cancelled; RO | ✔ | Tender Info |
| Estimated Value | Estimated_Value | Currency | | | Tender Info |
| Booklet Cost | Booklet_Cost | Currency | | | Tender Info |
| Technical Submission Deadline | Technical_Submission_Deadline | Date/Time | must be > now | ✔ | Dates |
| Financial Opening Date | Financial_Opening_Date | Date | | | Dates |
| GoNoGo Score | GoNoGo_Score | Decimal | RO = Σ(weight × score) ÷ 100 | | Go / No-Go |
| GM Decision | GM_Decision | Pick List | Go · No-Go | | Go / No-Go |
| GM Exception Reason | GM_Exception_Reason | Multi-line Small | Req when Go with score < GoNoGo_Pass_Score | | Go / No-Go |
| Award Letter | Award_Letter | File Upload | | | Award |
| Compliance Complete | Compliance_Complete | Checkbox | RO — set by function (≥1 row, every row has Status + Datasheet); Before criteria of Submit Envelopes | | System Info |
| Award Letter Uploaded | Award_Letter_Uploaded | Checkbox | RO — set by function; Before criteria of Award Tender | | System Info |
| Award Value | Award_Value | Currency | | | Award |
| Award Date | Award_Date | Date | | | Award |
Subform **GoNoGo**: Criterion (Lookup → Cfg_GoNoGo_Criteria, Req) · Weight % (Percent, RO, from criterion) · Score (Integer 0–100, Req).
Subform **Compliance_Matrix**: Clause No (Single Line 20, Req) · Required Spec (Multi-line Small, Req) · Compliance Status (Pick List Compliant · Non-Compliant · Alternative, Req) · Proposed Alternative (Multi-line Small) · Datasheet (File Upload, Req).
Bank-guarantee fields (G-08 — Marwan, Claude 2026-11-18; section **Bank Guarantees**, read-only, written by functions only — UX §6):
| Label | API name | Type | Rules | Req | Section |
|---|---|---|---|---|---|
| Bid Bond ID | Creator_Bid_Bond_ID | Single Line (30) | RO — Treasury L/G record ID | | Bank Guarantees |
| Bid Bond Status | Bid_Bond_Status | Pick List | Not Requested · Draft · Requested · Issued · Release Requested · Released · Forfeited · Cancelled; RO | | Bank Guarantees |
| Bid Bond Expiry | Bid_Bond_Expiry | Date | RO | | Bank Guarantees |
| Performance Bond ID | Creator_Performance_Bond_ID | Single Line (30) | RO | | Bank Guarantees |
| Performance Bond Status | Performance_Bond_Status | Pick List | same values as Bid Bond Status; RO | | Bank Guarantees |
| Performance Bond Amount | Performance_Bond_Amount | Currency | RO — issued amount from Treasury | | Bank Guarantees |
| Performance Bond Deadline | Performance_Bond_Deadline | Date | RO = Award_Date + Cfg `Performance_Bond_Days` | | Bank Guarantees |
| LG Action Required | LG_Action_Required | Checkbox | RO — set by Treasury alert (UT-4.3-01 "Extend or Release") | | Bank Guarantees |

## 13. Service_Agreements (custom, Private) — Gad G-10/G-11
| Label | API | Type | Values / rule | Req | Section |
|---|---|---|---|---|---|
| Agreement No | Name | Auto-Number | SA-0001 | ✔ | Agreement Info |
| Account | Account | Lookup → Accounts | | ✔ | Agreement Info |
| Deal | Deal | Lookup → Deals | | | Agreement Info |
| Services Provided | Services_Provided | Pick List (GS) | | ✔ | Agreement Info |
| Contract Status | Contract_Status | Pick List | Active · Expired · Under Renewal · Terminated (client); empty until Active; RO | | Agreement Info |
| Approval Status | Approval_Status | Pick List | Draft · Pending Approval · Approved · Cancelled - Edited (G-09, 2026-11-12); RO | ✔ | Agreement Info |
| Start Date / End Date | Start_Date / End_Date | Date | End > Start | ✔ | Period & Fees |
| Fee Amount | Fee_Amount | Currency | | ✔ | Period & Fees |
| Fee Frequency | Fee_Frequency | Pick List (GS) | | ✔ | Period & Fees |
| Extra Visit Rate | Extra_Visit_Rate | Currency | default formula G-10 | | Period & Fees |
| Visit Frequency | Visit_Frequency | Pick List (GS) | | ✔ | Service Delivery |
| Technician 1 / 2 | Technician_1 / Technician_2 | User | | | Service Delivery |
| Prepaid Visits | Prepaid_Visits | Integer | On-demand only (layout rule) | | On-Demand |
| Allow On Credit | Allow_On_Credit | Checkbox | On-demand only | | On-Demand |
| Contract Document | Contract_Document | File Upload | Req when Deal type = Tender | | Contract |
| Penalty % | Penalty_Percent | Percent | | | Contract |
| Liability Cap | Liability_Cap | Currency | | | Contract |
| Books Recurring ID | Books_Recurring_ID | Single Line (30) | RO | | System Info |
| Books Sync Status | Books_Sync_Status | Pick List | Pending · Synced · Partial · Failed; RO | | System Info |

## 14. Sales_Targets (custom, Public Read Only) — Gad G-12
| Label | API | Type | Rule | Req |
|---|---|---|---|---|
| Target No | Name | Auto-Number | ST-0001 | ✔ |
| Sales Rep | Sales_Rep | User | | ✔ |
| Year | Year | Integer | | ✔ |
| Quarter | Quarter | Pick List | Q1 · Q2 · Q3 · Q4 | ✔ |
| Revenue Target | Revenue_Target | Currency | | ✔ |
| Net Profit Target | Net_Profit_Target | Currency | | ✔ |
| Avg Deal Size Target | Avg_Deal_Size_Target | Currency | | |
| Next Quarter Revenue Target | Next_Quarter_Revenue_Target | Currency | | |
Unique Sales Rep + Year + Quarter → validation function. Create/Edit: Sales_Manager, Commercial_Manager, Managing_Director_GM.

## 15. Activities — Marwan M-03
- Meetings: custom Pick List **Meeting Type** (`Meeting_Type`): Discovery · Demo · Follow-up · Other. Participants = standard.
- Calls: standard **Call Purpose** — add value **Follow-up**. (Tasks: no change.)

## 16. Integration_Log — Ammar A-06
See `ammar/reviews/A-06_review.md` (types, statuses). Data sharing Public Read Only.
