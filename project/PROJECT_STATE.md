# PROJECT_STATE — GNETWORX
Updated: 2026-11-15

## Target
Platform: Zoho (CRM, Books, Inventory, Desk, Projects, People/Payroll, Analytics; FSM/Creator = Open Question)
Environment: Development — no users, not live; all built items may be deleted/reworked (stated by Eid 2026-10-17)
Org / app IDs: CRM org944865691 (Zoho One Enterprise trial), Books org 944873589 (Observed via MCP)
Current build: CRM — 44 / 45 tasks Ready, G-08 Deferred (see project/STATUS_REPORT_2026-11-15.md)

## Source of truth (order confirmed by Eid 2026-10-28: client sources first, then BRD)
1. GNETWORX BRD BIlingual.pdf — BRD-TSK-001 v3.0, 23/24-Sep-2026, 207 pages
   - Sign-off: 0/5 PENDING → requirements are NOT Confirmed by client signature
   - Self-labels "VERIFIED_COMPREHENSIVE / 0 contradictions" are NOT accurate (see Open items)
2. Client reference folder (added 2026-10-28, BRD inputs): MOM 19-08 CRM, MOM 25-08 Books, ITSM matrix, Customer Master template, Sales KPI/JD, IT Asset template, HR Policies, People/Payroll MOM — rank ABOVE BRD (confirmed)
3. Previously referenced but NOT in folder: Copy of Customer.xlsx, Customer Master Data Template.xlsx, HR Policies.pdf,
   ITSM_Workflow_Matrix_Complete.xlsx, IT Asset Inventory Template.xlsx, Job_Description_-_Sales_KPI.xlsx,
   GNetworkX_TSK_CRM_MOM.pdf, meeting MOMs (4 sessions Aug 19 – Sep 9, 2026)

## Standing rules
- All calculations, formulas, thresholds and matrices are data-driven (config records), never hardcoded (Eid, 2026-10-27)
- Scope: Egypt only for now

## Scope (per BRD)
13 Epics: E1 Leads, E2 Quotation/Approvals, E3 3 Business Lines, E4 Tenders, E5 Field Visits, E6 CMDB,
E7 ITSM (Desk), E8 Sales KPI, E9 Projects, E10 Books/ETA, E11 HR/Payroll, E12 Analytics/Portal, E13 Enablers
Out of scope (BRD): on-prem server hardware, "any third party integration" (conflicts with Apollo/ETA/biometric)

## Current phase and active work
Phase: BUILD (CRM) started 2026-11-01 — build done 2026-11-13 except G-08; next = CRM closure + UAT, then next phase (Eid decides) in GNETWORX org (org944865691, Zoho One Enterprise trial). Repo ahmedmeidhassan-byte/gnetworx-zoho = master for design/tasks/state.
Delivery model: 3 developers execute MD task files; Eid + Claude supervise, test and review via MCP

## Confirmed decisions
See DECISION_LOG.md

## Open items / blockers (from BRD read, 2026-10-17)
OI-01 Discount approval matrix: 5 conflicting versions (US-1.6, 2.1, 2.4, 2.7, Q2/Q9, MEET-02)
OI-02 Tender discount / margin authority: US-2.5 (MD only) vs US-4.3 (MD <15%) vs Q11 (Commercial Mgr)
OI-03 SLA model: US-7.2 P1–P4 timers vs US-7.5/Q10 blanket 24h vs Appendix E P1–P4 resp/resolution vs MEET-04
OI-04 Field service engine undecided: Q1 options FSM/Desk/Creator; "decision" text doesn't answer; E5 labeled CRM, M7 says FSM
OI-05 ETA signing: native intermediary (US-10.7) vs remote HSM (US-10.8/Q13) vs on-prem USB bridge (Q14)
OI-06 Recurring contracts: CRM agreement + Books recurring (Q3/US-10.4) vs Zoho Billing (Q3 rec., MEET-03)
OI-07 Trunk stock: direct issue (Q5/US-3.5) vs van stock deduction (MEET-04)
OI-08 Credit-limit approver: Finance Director (UT-1.4) vs Commercial Manager (US-2.8) vs CFO (MEET-03)
OI-09 Bid bond %: 1–2% (M8 text) vs formula 2%; Performance bond 5–10% (US-4.4) vs 5% (M8, UT)
OI-10 Out-of-scope "any third party integration" vs Apollo.io, ETA, biometric devices, HSM
OI-11 Duplicate stories: 1.6/2.x, 1.9/2.9, 1.8/10.13, 1.7/10.12, 10.11/10.14, 10.15/10.16, 11.4/11.5, 11.6/11.7
OI-12 Pricing formula Cost/(1−Markup%) is margin-based but named markup; WHT subtracted on invoice total — needs tax advisor validation
OI-13 Deal pipeline stages not fully defined (only Needs Analysis, Discovery, Solution Design, Closed Won/Lost appear)
OI-14 Q17 Saudi export zero-rating appears only in Appendix A — scope unclear
OI-15 Source workbooks/MOMs listed in Source of truth not available

## CRM cycle split — PROPOSED (2026-10-17, awaiting Eid approval)
C0 Foundation (roles/RBAC, business lines, currencies, business hours, export/delete lock, audit) — US-13.1, 13.4, Q16
C1 Customer Master (Accounts/Contacts, parent-branch, tax/CR, credit & terms approval, Books sync) — US-1.4, 2.8, 10.10(part), 1.3(migration later)
C2 Lead Capture & Qualification (ingest, dedup, round-robin, 4h SLA reclaim, Blueprint, convert, Apollo) — US-1.1, 1.2, 1.5, 1.9, 2.9, 3.1(part), 13.2, 13.3
C3 Deal Pipeline & Sales Governance (stages, MOM gate, stagnation, loss reason, composite business-line deals) — US-8.1, 8.3, 3.1
C4 Quotation / CPQ & Approvals (price from Books, margin, discount matrix, lock, PO gate, Sign, division BoM) — US-1.6, 2.1, 2.2, 2.3, 2.4, 2.7, 3.2
C5 Order Handover (SO → Books/Inventory, credit hold, Projects trigger) — US-2.6, 10.10, 9.1(trigger)
C6 Tenders (custom module, Go/No-Go, vendor matrix, margin approval, bonds, award→Projects) — US-4.1..4.4, 2.5, 10.5(tracking)
C7 Contracts & Renewals (service contract, mode, visit frequency/quota, recurring billing link, warranty/license renewals) — US-10.4, 6.3, 5.1(contract side)
C8 Field Visits — PLATFORM DECISION (CRM vs Creator vs FSM) — US-5.1..5.5, 3.4, 3.5
C9 CMDB / Assets — PLATFORM DECISION (CRM vs Creator) — US-6.1, 6.2
C10 Sales KPI & Commission (CRM data + Analytics) — US-8.2
Labeled CRM in BRD but belong elsewhere: US-1.7 per diem (Expense/People/Books), US-1.8 SLA penalty (Desk+Books, dup of 10.13), US-3.3 resource calendar (Projects)

## Patterns used here
P-003 Change Request Record (Candidate) — used in C1 Account Change Requests

## Next action
Eid confirms business understanding → resolve/park OI-01..OI-15 → CRM structure + CRM-vs-Creator split per cycle

## CRM cycle clarity check (2026-10-17)
GREEN (no contradiction, gaps only): C0 Foundation, C2 Lead Capture & Qualification (core, Apollo excluded), C3 Deal Pipeline
YELLOW (1–2 conflicts): C1 Customer Master (credit-change approver; sync direction 1.4 bi-dir vs 13.4 CRM-master), C5 Handover (Deluge-only Q15 vs Flow in UT-9.1; which deals → Project), C7 Contracts (Q3 model), C10 KPI
RED (core rule contradicted): C4 Quotation (discount matrix x5), C6 Tenders (approval authority, bond %, Go/No-Go criteria count)
PLATFORM DECISION: C8 Field Visits, C9 CMDB

## Client questions (to send) — format: Egyptian Arabic, concrete question + options
CQ-01 في دورة البيع الحالية، العميل بيقدم البطاقة الضريبية والسجل التجاري إمتى؟ مع طلب عرض السعر، ولا مع الـ PO، ولا قبل الفاتورة؟
CQ-02 هل GNETWORX عندها فروع تانية غير المقر الرئيسي؟ ولو عندها، هل sales الفرع يشوف عملاء الفروع التانية، ولا كل فرع يشوف عملاءه بس؟
CQ-03 الـ leads اللي بتيجي من WhatsApp حالياً بتوصل لمين؟ عايزينها تدخل الـ CRM أوتوماتيك، ولا الـ sales يدخلها بإيده بعد المحادثة؟
CQ-04 الـ website بتاعكم فيه contact form؟ مبني على إيه (WordPress، custom، غيره) ومين بيديره؟
CQ-05 في المعارض بتجمعوا بيانات الزوار إزاي؟ ورق، Excel، ولا app؟ وتقريباً كام lead في المعرض؟
CQ-06 الربط مع Apollo.io يكون أوتوماتيك جوه السيستم، ولا كفاية الـ sales يعمل export من Apollo ويرفعه Excel على الـ CRM؟
CQ-07 الـ leads بتتوزع على كل الـ sales بالدور، ولا كل business line ليها sales مخصوصين؟
CQ-08 أول مرحلة في الـ deal بعد ما الـ lead يتحول بتسموها إيه عندكم: Needs Analysis ولا Discovery؟ ولا دول مرحلتين ورا بعض؟
— BoM / Presales Request (C4) —
CQ-09 لو الـ deal فيه شغل من أكتر من business line (مثلاً كابلات + كاميرات)، مين بيعمل الـ BoM؟ Pre-Sales واحد بيعمل الحل كله، ولا كل line الـ Pre-Sales بتاعها بيعمل الجزء بتاعه؟
CQ-10 لو كل line ليها Pre-Sales، الـ sales بيحدد إن الـ deal محتاج أنهي lines إمتى؟ بعد الـ discovery على طول، ولا الـ Pre-Sales هو اللي بيقرر بعد ما يقرا الـ MOM؟
CQ-11 الـ Pre-Sales بيجيب عروض أسعار من أكتر من vendor على كل item في كل deal، ولا ده بيحصل في المناقصات والـ deals الكبيرة بس؟
CQ-12 لما يبقى فيه أكتر من vendor مطابق للمواصفات، دايماً بتختاروا الأرخص، ولا ممكن الـ Pre-Sales يختار أغلى عشان التسليم أسرع أو الضمان أطول؟
CQ-13 فيه items بتتكرر في معظم المشاريع (زي الكابلات والـ patch cords) ليها أسعار ثابتة عندكم، ولا كل item لازم عرض سعر جديد من الـ vendor كل مرة؟
CQ-14 بعد ما الـ Pre-Sales يخلص الـ BoM، حد بيراجعه ويوافق عليه قبل ما يروح للـ sales (زي Pre-Sales Team Leader)، ولا الـ Pre-Sales بيقفله بنفسه؟
CQ-15 بتبعتوا للعميل أكتر من عرض للحل نفسه (مثلاً حل اقتصادي وحل premium)؟ ولو آه، ده بيحصل كتير ولا نادراً؟
CQ-16 نسبة الهالك اللي بتحسبوها على الكابلات والـ patch cords كام؟ (الـ BRD فارض 10% للكابلات النحاس و15% للـ patch cords) وفيه items تانية ليها هالك؟
CQ-17 تكلفة ساعة المهندس عندكم بتتحسب إزاي؟ فيه مستويات للمهندسين (Junior / Senior / Expert) لكل واحد سعر؟ وتغطية 24x7 بتفرق في السعر عن 8x5 بكام؟
CQ-18 أسعار الـ vendors بتيجي بالدولار ولا بالجنيه ولا الاتنين؟ ولو بالدولار، بتحولوها للجنيه بسعر يوم إيه: يوم عرض السعر، ولا يوم الـ PO، ولا يوم الفاتورة؟

## C4a BoM — design (2026-10-27)
- Entry: Deal in Solution Design. ITSM → notify all Pre-Sales, first "Take" self-assigns. Trading → Sales builds BoM. Tender → C6.
- BoM module on Deal (no Presales Request). Header: BoM No, Deal, Account, Business Line, Opportunity Type, Status, Total Cost (calc), Reject/Cancel Reason, Notes.
- Subform BoM Items: Line No, Product (must exist), Description, Qty, Waste % (from Product), Qty incl. Waste, Selected Vendor (system), Unit Cost (system), Line Cost.
- Subform Vendor Quotes: Line No, Vendor, Unit Price, Lead Time, Warranty — 1..N per line; system picks cheapest (price only).
- Upload of ~100 items from Excel (mechanism Not Verified).
- Status Blueprint: Draft → Submit (recalc; block if any line has no cost) → Pending Approval → GM Approve → Completed (locked) | Reject (reason) → Draft | Cancel (reason) → Cancelled.
- Calculate button (optional) = same function as Submit.
- Completed BoM never edited; change = new BoM from scratch, own full cycle.
- Deal Solution Phase via buttons: "Ready for Quotation" (≥1 Completed, none Draft/Pending) / "Back to BoM" (allowed while no Quote customer-Accepted). No new BoM in Quotation phase.
- Quote picks 1..N Completed BoMs; lines copied with cost + source BoM; Selling = Cost × (1 + Markup%) from config.
- Ownership: BoM owned by creator; any Pre-Sales may create BoMs on ITSM deal (Take = primary Pre-Sales); Trading → Sales.
- Collaborators multi-user field (Sales/Procurement) chosen by creator → edit Vendor Quotes (prices) only. Record share mechanism Not Verified.
- Deferred: BoM currency. STATUS: CLOSED

## C4b Quote — design (2026-10-27)
- Create from 1..N Completed BoMs (only in Solution Phase = Quotation); lines copied with cost + source BoM.
- Selling = Cost × (1 + Markup%) (default Markup from config); Selling ≥ Cost enforced.
- Line discount: Discount Type (Percentage default / Amount) + value.
- Approval: dynamic matrix (from–to % → approver role) on quote-level total discount % (BRD UT-2.1-01, US-2.7). Within free band → auto Approved.
- Blueprint: Draft → Submit → Approved | Pending Approval → Approve/Reject(reason→Draft) → Send to Customer (PDF AR/EN or email; locked) → Sent → Accepted | Negotiate (closes Negotiated + auto clone) | Rejected (quote only).
- Naming: one base per deal (QT-2026-0001); new quote from BoMs = next V (V1, V2…); negotiation clone = QT-2026-0001-V2-Clone-V1, -Clone-V2; clone cannot change BoMs.
- Accepted → other open quotes Superseded; SO in C5. Deal Lost → all open quotes closed.
- Moved to C5: PO match, credit limit check, E-Invoice (Tax Card + CR) gate.

## C5 Order Handover — design (2026-10-27)
- Quote Accept: Acceptance Document Type (Customer PO / Signed Quote) + file; Customer PO → No/Date/Amount, Amount = quote total. Gates: PO match, E-Invoice (Tax Card+CR if Account Requires E-Invoice), Credit (rules pending).
- "Create Sales Order": Account → Customer + created in Books; SO in CRM status Waiting for POs (locked); one PO per vendor (non-service lines, Purchase Qty incl. waste, Vendor Unit Price locked to BoM); all linked to Quote + BoM lines.
- PO cycle: Draft (Procurement completes terms/delivery) → Submit → Pending Approval (config role, draft GM) → Approved | Reject(reason)→Draft.
- All POs Approved → SO unlocks → Draft → Submit → Pending Approval (config roles, draft SM → Accountant) → Confirmed | Reject→Draft.
- SO Confirmed → push SO then POs to Books (linked, Books IDs stored; Integration Log/retry; Books Sync Partial flag) → Deal Closed Won → Project per Opportunity Type config.
- Quotation Edits After Accept (until SO+POs in Books): old quote read-only, its SO+POs cancelled, Edit copy Draft with Parent Quote; clone rules + Supplementary BoM; re-Accept (new Customer PO if original was Customer PO) → new SO+POs.
- Open: Edit status name; Signed Quote re-accept rule; credit rules (100% advance / override); PO amount tolerance; project-creating types; Books customer dedup w/o Tax Card.

## C6 Tenders — design (2026-10-27)
- Tender module 1:1 with Deal (Type=Tender), auto-created on conversion/manual. Tender holds booklet data (Ref, Authority, deadlines (future), booklet cost, estimated value), Go/No-Go scorecard (config criteria/weights/threshold 70%), Tender Phase (RFP Study → Go Decision → Envelopes Submitted → Technically Qualified → Awarded/Lost/Cancelled), Compliance Matrix subform (clause, required spec text, status, alternative text, datasheet file), award data, bond links.
- Sync: RFP Study blocks Deal Solution Design; Go unlocks; No-Go/Lost/Cancelled → Deal Lost + bid-bond release request; Awarded → Quote Accept with award letter; Deal Lost → Tender Lost.
- Roles (draft): GM decides Go/No-Go + tender discount/low margin; Sales data/scorecard/quote; Pre-Sales BoM + compliance; Accountant bonds.
- Bonds: Eid's existing Creator app; CRM buttons Request Bid Bond (after Go) / Request Performance Bond (Awarded) / release; status back to Tender; IDs both sides.
- Gates: none on Envelopes Submitted; Create SO on tender deals requires Performance Bond Issued ≥ award × config % (default 5%).
- Quote (Tender layout): Additional Costs subform distributed into Effective Unit Cost; not in SO/PO.

## Reconciliation pass (2026-10-28) — see DECISION_LOG
Applied changes in C0–C5 from client sources; open gaps G1–G4 (lead-gen handoff, engineer-calendar meeting booking, SO→Books as SO vs invoice, stock check before PO).


## Standing rule (2026-10-28)
- Smart & simple: no unused fields; section/field order + client-clear labels per shared/UX_LAYOUT_STANDARD.md (repo gnetworx-zoho); use Wizard/Client Script/Kiosk only where they simplify.

## Build status (2026-11-02 end of day)
- Ready: A-01, A-02, A-03, A-05 (Ammar) · M-01, M-02 (Marwan).
- Next: Ammar A-04 (Config modules) — **blocks** Marwan M-03/M-04/M-05 and later Ammar A-06/A-07. Gad G-01 not started.
- Infra done: CRM org, 3 dev users (Admin), GitHub repo + collaborators, MCP connector Gnetworkx-crm, connection conn_crm. Sample data removed.
- Infra pending: Zoho Books org + taxes + CRM→Books connection ({{CONN_BOOKS}}, {{BOOKS_ORG_ID}}).
- Client pending: CQ-27, CQ-28, CQ-34, CQ-36 (holidays), CQ-37 (blueprint owners); product/vendor masters, questionnaire, quote PDF wording; Creator .ds (bank guarantees).
- Eid pending: USD rate owner; G-01 extra tax questions; cleanup task for test records (TEST_A05_*, TEST A02 Lead, test1, Test Marwan, TEST_A05_Deal, TEST M02 Deal 1/2).
- Team rules added during build: no screenshots (MCP verification); Delete + Export off for non-Admin; reorder only via Eid; never build on non-Ready task (except shared-function stub); spike items TEST_ + separate cleanup task.
