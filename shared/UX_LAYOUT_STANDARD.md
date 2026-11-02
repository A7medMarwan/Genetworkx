# UX & Layout Standard — smart, simple, clear to the client
Rule from Eid (standing): **smart and simple, no complexity in any cycle, no field that is not used, order of fields and sections matters, labels clear to the client.**

## 1. Simplicity test (apply before adding anything)
A field/section/button exists only if at least one is true:
1. A **rule or automation** reads it, 2. a **report/KPI** needs it, 3. a **user enters or reads it** to do their job (client source / BRD).
Otherwise it is not built. Copies of data that live on a parent record (Account, Deal, Product) are **not** duplicated — read them through the lookup (exception: a value that must be frozen at a moment, e.g. Waste % on BoM line, cost on Quote line).

## 2. Labels
- Labels are business words the client uses (from the client templates): "Customer Code", "Account Manager", "Visit Frequency", "Contract Status".
- No technical words in labels (no "ID", "Flag", "Cfg", "Sync") except on admin-only sections.
- Read-only system fields go in a section called **System Info** at the bottom (collapsed where possible), visible to Admin/Managers only when the user does not need them.
- Help text (tooltip) on every field that has a rule: e.g. Tax Card → "9 digits — required if E-Invoice is ticked".

## 3. Section order per module (top → bottom)
Order inside a section = the order the user fills it in.

### Leads
1. **Lead Info** — First/Last Name, Company, Corporate Email, Mobile, Lead Source, Business Line, Opportunity Type, Lead Status
2. **Qualification (BANT)** — Budget Bracket, Decision Maker, Pain Point, Expected Timeline, Competitor Info, Non-Qualified Reason (shown only when status = Non-Qualified — layout rule)
3. **Company Profile** — Sector, Customer Size, Customer Type, Number of Users, Company Domain
4. **System Info** — Assigned At, SLA Due At, Apollo Contact ID

### Accounts
1. **Customer Info** — Account Name, Trade Name, Customer Code, Account Type, Customer Status, Account Manager, Zone, Zone Team Leader
2. **Profile** — Sector, Customer Size, Customer Type, Number of Users, CSAT Score
3. **Tax & E-Invoice** — Requires E-Invoice, Tax Card Number, Commercial Registration No, ETA Activity Code
4. **Commercial Terms** — Payment Terms, Credit Limit, Credit Scope, Billing Routing
5. **Finance (from Books)** — Outstanding Balance, Overdue Balance
6. Address (standard) · **System Info** — Books ID

### Deals
1. **Deal Info** (2 columns) — Left: Deal Name, Account, Contact, Business Line, Opportunity Type, Currency, Lead Source, Tag · Right: Stage, Solution Phase, Amount, Closing Date, Owner, Exchange Rate · Zoho system fields below
2. **Pre-Sales** — Primary Pre-Sales
3. **Analysis** — Customer Analysis, Competitor Info
4. **Renewal** (layout rule: only if Is Renewal = true) — Previous Agreement
5. **Lost** (layout rule: only if Closed Lost) — Reason For Loss (standard), Loss Competitor
6. **System Info** — Is Renewal, Is Existing Customer, Last Progress At (set by system)

### BoMs
1. **BoM Info** — BoM No, Deal, BoM Type, Target Quote (only Supplementary — layout rule), BoM Status, Collaborators
2. **Items** (subform BoM Items) — Line No, Product, Qty, Waste %, Qty incl. Waste, Selected Vendor, Vendor Unit Price, Line Cost
3. **Vendor Quotes** (subform) — Line No, Vendor, Unit Price, Notes
4. **Totals** — Total Cost
5. **Notes** — Notes, Status Reason

### Quotes
1. **Quote Info** — Subject (QT-…), Deal, Account, Contact, Quote Status, Valid Till, Payment Terms
2. **Items** (standard line items) — Product, Qty, Selling price/Amount, Discount Type, Discount Value, Billing Type (cost/vendor columns hidden from PDF)
3. **Additional Costs** (subform, Tender layout only) — Cost Type, Amount, Notes
4. **Totals** (standard)
5. **Negotiation** (layout rule: only if a reason exists) — Negotiation Reason, Customer Feedback, Parent Quote
6. **Acceptance** (layout rule: from Sent) — Acceptance Document Type, PO No, PO Date, PO Amount, PO Amount Basis, Acceptance Document Uploaded
7. **System Info** — Quote Base No, Version No

### Tenders
1. **Tender Info** — Tender Reference No, Deal, Issuing Authority, Tender Phase, Estimated Value, Booklet Cost
2. **Dates** — Technical Submission Deadline, Financial Opening Date
3. **Go / No-Go** (subform + score + GM Decision)
4. **Compliance Matrix** (subform)
5. **Award** (layout rule: from Technically Qualified) — Award Letter, Award Value, Award Date
6. **Bank Guarantees** (read-only, from Creator)

### Service Agreements
1. **Agreement Info** — Account, Deal, Services Provided, Contract Status, Approval Status
2. **Period & Fees** — Start Date, End Date, Fee Amount, Fee Frequency, Extra Visit Rate
3. **Service Delivery** — Visit Frequency, Technician 1, Technician 2
4. **On-Demand** (layout rule: Visit Frequency = On-demand) — Prepaid Visits, Allow On Credit
5. **Contract** — Contract Document, Penalty %, Liability Cap
6. **System Info** — Books Recurring ID

Config / log modules: admin only, no layout polish needed beyond logical order.

## 4. Which Zoho feature for what (use only where it helps)
| Need | Use | Status |
|---|---|---|
| Show/hide sections, make fields mandatory by value | **Layout rules** (no code) | first choice |
| Enforce data rules (also on import/API) | **Validation rules** / validation function | always for real rules |
| Approvals and stage gates with forms | **Blueprint** transitions | agreed design |
| Live UX while typing (format hint, live price/margin) | **Client Script** | Candidate — UX only, never the only guard (does not run on API/import — Inferred) |
| Guided multi-step data entry on create | **Wizard** (Accounts manual create — Candidate) | Not Verified for edition → SPIKE-01 (e) |
| Guided screen flow on a record (pick records, show checks, then run a function) | **Kiosk Studio** — Create Quote: pick Completed BoMs | Candidate → SPIKE-01 (d) |
| Later (not now) | Kiosk call-script for Lead qualification once the client questionnaire arrives; Canvas record page for Deal | Deferred |
Rule: one tool per need. Do not stack Client Script + Kiosk + Wizard on the same step.
