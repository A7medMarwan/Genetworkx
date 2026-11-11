# Report — G-10 — Service Agreements + Books recurring
Developer: Gad · Date: 2026-11-11 · Status: **In Progress** — everything that needs no further decision is built and tested in the org; the last parts wait for **QR1–QR5** (Open questions).

## Summary
| Part | Status |
|---|---|
| Phase A — module, fields, layout, permissions, Blueprint, Deals `Previous_Agreement` + review fixes + Eid Q4 profiles | ✅ built + tested |
| Phase B — `agr_validate_agreement`, `agr_set_extra_visit_rate` (**G10-T5 PASS**) | ✅ built + tested |
| Phase C — Books recurring API probe (task first step) | ✅ PASS |
| Phase C — `agr_stop_recurring`, `agr_set_expired` + expire workflow, `agr_end`, retry branch, Contract Document flag + Submit criteria | ✅ built + tested |
| Phase C — `agr_create_draft` (G04-T3) | ⏳ QR3 |
| Phase C — activation: Start_Date → Active + Books recurring invoice (G10-T1) | ⏳ QR4 + QR5 |
| Phase C — End Agreement button (G10-T3/T4 from the UI) | ⏳ QR2 |
| Phase C — Record Locking on Active | ⏳ QR1 |

Dependencies: A-07 Ready; G-04 Ready (Eid 2026-11-10); Books set up (`conn_books`, org `944873589`, G-02 Ready). Phase A was built before G-04 on Eid's OK (2026-11-05). Sources: `tasks/G-10.md`, FIELD_DICTIONARY §1/§6/§13, reviews `G-10_review-2026-11-05.md`, `G-10_Q4-decision-2026-11-10.md`, `G-10_review-2026-11-10.md`.

## Open questions (only these are left)
| # | Question | Proposal | Blocks |
|---|---|---|---|
| **QR1** | Record Locking hides **all** Blueprint buttons on a locked record (Observed in G-07 B3, 2026-11-04). A lock on Contract_Status = Active (review QC4) would hide End Agreement (QC10) for every non-Admin user. | Lock anyway (End Agreement by Admin only), or exclude the End Agreement owner's profiles from the lock | Record Locking |
| **QR2** | End Agreement as a Blueprint on Contract_Status (review QC10): (a) a 2nd Blueprint on the same layout = Not Verified; (b) a field inside a Blueprint refuses API writes (`RECORD_IN_BLUEPRINT`, Observed G-07 2026-11-04) → `agr_set_expired`, `agr_end` and the activation could no longer write Contract_Status. | Transition **End Agreement** inside the existing Approval Blueprint as **Approved → Approved** (self-loop Not Verified — small test first), During `Effective_End_Date` (Date) + `End_Reason` (Multi-line, section Contract), After = `agr_end`; else a button + Client Script prompt | End Agreement button, G10-T3/T4 from the UI |
| **QR3** | `agr_create_draft(String quote_lines)` (G-04 stub) cannot work: a line has no Account / Deal / quote id, and "one Agreement per quote" (Eid QC2) needs to know which quote made it (second click of Create SO). | (a) `agr_create_draft(String quote_id)` — reads the quote, keeps the Recurring lines; changes the 2 call lines in `ord_create_sales_order` (G-04); (b) new field `Source_Quote` (Lookup → Quotes, System Info, RO), like `Sales_Orders.Source_Quote`; (c) the function also sets `Contract_Document_OK` (no workflow on API create — Observed) | `agr_create_draft`, G04-T3 |
| **QR4** | Books recurring line: the agreement holds one Fee_Amount and no product; review QC5 says `item_id` via `shr_ensure_books_id("Products")`. | One line per Recurring quote line (needs `Source_Quote`; a fee corrected by Sales is then not what Books bills) **or** one line: item_id of the first Recurring product, qty 1, rate = Fee_Amount | activation, G10-T1 |
| **QR5** | Cfg_Settings keys for the Fee_Frequency → Books mapping (review QC5: config, not code). | `Books_Recurrence_Monthly` = `months`, `Books_Recurrence_Annual` = `years` (repeat_every 1) | activation |

## Built
### Module and layout (Phase A, 2026-11-05; fixes 2026-11-10)
| Item | Type | API name | Notes |
|---|---|---|---|
| Service Agreements | module | `Service_Agreements` | Singular "Service Agreement", layout Standard, image off. Data Sharing **Private** |
| Agreement No | Auto-Number (primary) | `Name` | `SA-0001`…; Zoho default top section "Service Agreements Information" with Owner |
| Account | Lookup → Accounts | `Account` | Agreement Info, Required |
| Deal | Lookup → Deals | `Deal` | Agreement Info; related list "Service Agreements" on Deals |
| Services Provided | Pick List, Global Set | `Services_Provided` | Required; ITO: Dedicated / ITSM: Hybrid + Remote / ITSM: Remote Only / Other |
| Contract Status | Pick List | `Contract_Status` | Active · Expired · Under Renewal · Terminated; empty until Active; RO non-Admin |
| Approval Status | Pick List | `Approval_Status` | Draft · Pending Approval · Approved; default Draft; **not Required + RO non-Admin** (review fix 2) + Draft guard on create |
| Start Date / End Date | Date | `Start_Date` / `End_Date` | Required; End > Start (validation) |
| Fee Amount | Currency | `Fee_Amount` | Required |
| Fee Frequency | Pick List, Global Set | `Fee_Frequency` | Required (Monthly / Annual) |
| Extra Visit Rate | Currency | `Extra_Visit_Rate` | default by `agr_set_extra_visit_rate` |
| Visit Frequency | Pick List, Global Set | `Visit_Frequency` | Required (Daily / 3x/Week / 2x/Week / Weekly / On-demand) |
| Technician 1 / 2 | User | `Technician_1` / `Technician_2` | Service Delivery |
| Prepaid Visits / Allow On Credit | Number / Checkbox | `Prepaid_Visits` / `Allow_On_Credit` | section On-Demand |
| Contract Document | File Upload | `Contract_Document` | Contract; required for a Tender Deal via `Contract_Document_OK` |
| Penalty % | Percent | `Penalty_Percent` | renamed from CRM's `Penalty` (review fix 1, 2026-11-10) |
| Liability Cap | Currency | `Liability_Cap` | Contract |
| Books Recurring ID | Single Line 30 | `Books_Recurring_ID` | System Info, RO non-Admin |
| Books Sync Status | Pick List | `Books_Sync_Status` | Pending · Synced · Partial · Failed; System Info, RO non-Admin (review Q1: keep) |
| **Contract Document OK** | Checkbox | `Contract_Document_OK` | System Info, RO non-Admin (review QB1, 2026-11-10) |
| System Info | section | — | + Currency, Exchange Rate (review Q2), Created By, Modified By. Email, Secondary Email, Email Opt Out, Connected To → Unused (not deleted) |
| On-Demand | layout rule | `On-Demand` | Visit Frequency = On-demand → show section On-Demand |
| Previous Agreement (Deals) | Lookup → Service_Agreements | `Previous_Agreement` | Deals section Renewal; related list title **Renewal Deals** (review Q8) |
| Show renewal section (Deals) | layout rule | `Show renewal section` | existing M-01 rule reused, owned by G-10 (review Q9) |

### Permissions (Eid Q4, 2026-11-10)
| Profile | View | Create | Edit | Delete |
|---|---|---|---|---|
| Administrator | ✓ | ✓ | ✓ | ✓ |
| Sales Representative, Sales Manager, Commercial Manager | ✓ | ✗ | ✓ | ✗ |
| Standard, Managing Director/GM, Pre-Sales Engineer, Operations Manager, Field Technical Engineer, Accountant, Procurement, Customer Service | ✓ | ✗ | ✗ | ✗ |
Export: Standard profile is locked by Zoho (`customizable:false`) — covered by Ammar's Export follow-up.

### Blueprint `BP_Service_Agreements_Approval_Status` (Service Agreements / Standard / Approval_Status)
- **Submit** Draft → Pending Approval — owner Record Owner (review Q3). **Before criteria (6, AND):** Contract Document OK is true · Services Provided · Start Date · End Date · Fee Frequency · Visit Frequency is not empty.
- **Approve** Pending Approval → Approved — owner role Commercial Manager (FIELD_DICTIONARY §1). No Reject (task lists none — review Q3).

### Functions and workflows
| Function (`src/deluge/`) | Type / trigger | Does | Status |
|---|---|---|---|
| `agr_validate_agreement` | validation rule on End_Date, function, **Save Only** | End_Date > Start_Date; on create Approval_Status must be Draft (v2 — Contract Document rule removed, see Observed) | TESTED |
| `agr_set_extra_visit_rate` | automation; `WF_Service_Agreements_CreateEdit_ExtraVisitRate` (Create or Edit, Extra Visit Rate is empty) | monthly fee (Annual ÷ 12) ÷ (visits/week × 52 ÷ 12); 3x/Week 3, 2x/Week 2, Weekly 1, Daily = business days from `GET /crm/v6/settings/business_hours` (conn_crm, review Q5); On-demand → empty; writes only when empty (review QB2) | TESTED |
| `agr_set_contract_doc_flag` | automation; `WF_Service_Agreements_CreateEdit_ContractDocFlag` (Create or Edit, all records) | `Contract_Document_OK` = Deal not Tender OR Contract_Document filled (reads the saved record); writes only on change | TESTED |
| `agr_stop_recurring` | standalone (`agreement_id`) | Books_Recurring_ID empty → SKIP; else `POST books/v3/recurringinvoices/{id}/status/stop` → Integration_Log `BOOKS_RI_STOP_<id>` (`Stop_Recurring_Invoice`); failure → `shr_schedule_retry` | TESTED |
| `agr_stop_recurring_retry` | standalone (`log_id`) + branch `else if(retry_function == "agr_stop_recurring_retry")` in `shr_retry_dispatch` (Eid QC8: Gad adds it) | Integration_Log row → `agr_stop_recurring(Source_Record_ID)` | TESTED |
| `agr_set_expired` | automation; `WF_Service_Agreements_DateEnd_Expire` (date workflow on End_Date, 12:30 AM, once; Contract Status is Active or Under Renewal) | → Expired + `agr_stop_recurring` + Governance_Log `Agreement_Expired` | TESTED |
| `agr_end` | standalone (`agreement_id`, `effective_end_date` yyyy-MM-dd, `reason`) | today → Terminated + End_Date today + stop now; future → End_Date only (expires later); past refused; only Active / Under Renewal; Governance_Log `Agreement_End`. Renewal Deal → Closed Lost not built (QC9 → G-11) | TESTED (button not built — QR2) |
| `test_g10_probe_recurring` | standalone probe (temporary) | Books recurring list / create / stop | TESTED — delete after review |
| `test_g10_probe_create` | standalone probe (temporary) | API create without the Required fields | TESTED — delete after review |
| `agr_create_draft` | standalone (G-04 stub) | still the STUB from G-04 | waits QR3 |

## Deviations from the task
- **Contract Document for Tender** is enforced by the RO checkbox `Contract_Document_OK` + Submit criteria (review QB1), not by a validation: a validation function does not receive an uploaded file, and Blueprint criteria cannot read a File Upload or the Deal's fields (Observed).
- **Extra Visit Rate workflow runs on Create or Edit** (task: "on create") — Draft agreements from Create SO get Fee/Visit Frequency later from Sales (review QB2).
- **Approval Status is not Required** (dictionary ✔) — Zoho cannot make a Required field Read Only; default Draft + RO + create guard (review fix 2, A-08 precedent).
- **Deals renewal layout rule** not created — the M-01 rule is reused (review Q9).

## Tests
All as Administrator. Records: SA-0001 `7668347000001062651`, SA-0002 `7668347000001289285`, SA-0003 `7668347000001289295`, SA-0004 `7668347000001289305`, SA-0005 `7668347000001377002`.

### Task acceptance tests
| Test | Result | Note |
|---|---|---|
| G10-T1 Approve with future start → Active, recurring created | **NOT RUN** | activation waits QR4/QR5 |
| G10-T2 End date → Expired, recurring stopped | **PASS (without recurring)** | C-T6 below; with a real recurring invoice after activation |
| G10-T3 End Agreement, end of next month | **PASS (function)** | C-T2 below; from the button after QR2 |
| G10-T4 End Agreement today → Terminated, recurring stopped | **PASS (function)** | C-T5 below; from the button after QR2 |
| G10-T5 13,000 Monthly, 3x/Week → 1,000 | **PASS** | B-T2 below |
| G04-T3 Recurring line → Agreement Draft | **NOT RUN** | waits QR3 |

### Phase A (2026-11-05)
| Test | Result | Note |
|---|---|---|
| P-1 create, Weekly | PASS | SA-0001: Draft, Contract Status empty, On-Demand hidden |
| P-2 Visit Frequency → On-demand | PASS | On-Demand section shown |
| P-3 Submit → Approve | PASS (Administrator) | SA-0001 → Approved. Commercial Manager user: NOT RUN (no such user) |
| P-4 Deals Renewal section | PASS | `TEST G07 Deal 14`: Is Renewal off → hidden, on → shown with Previous Agreement |

### Phase B (2026-11-10)
| Test | Result | Note |
|---|---|---|
| B-T1 End = Start | PASS | SA-0001: "End Date must be after Start Date." |
| B-T2 = **G10-T5** | PASS | SA-0001: 13,000 Monthly, 3x/Week → **1,000.00** (Modified By GNetworkx) |
| B-T3 Daily | PASS | SA-0002: 13,000 Monthly, Daily → **600.00** (5 business days) |
| B-T4 Annual | PASS | SA-0003: 156,000 Annual, 3x/Week → **1,000.00** |
| B-T5 On-demand | PASS | SA-0004: Extra Visit Rate empty |
| B-T6 Contract Document, Tender Deal | v1 FAIL → removed (see Observed) | v1 refused the save even with the file; v2 saves |
| B-T7 new record as Approved | PASS | "A new agreement must start as Draft." — not created |

### Phase C (2026-11-10 / 11)
| Test | Result | Note |
|---|---|---|
| Probe list | PASS | `GET books/v3/recurringinvoices?organization_id=944873589` → 200, code 0 |
| Probe create | PASS | `POST …/recurringinvoices` (`JSONString`: customer_id, recurrence_name, recurrence_frequency `months`, repeat_every 1, start_date, end_date, line_items name/rate/quantity) → **201**, `recurring_invoice.recurring_invoice_id` = `1557917000000165004`, status active, line without item_id accepted |
| Probe stop | PASS | `POST …/recurringinvoices/1557917000000165004/status/stop` → 200, code 0; Books UI: STOPPED |
| C-T1 `agr_stop_recurring(SA-0002)` | PASS | `SKIP: no Books_Recurring_ID` |
| C-T2 `agr_end(SA-0003, 2027-06-30, …)` | PASS | `OK: End Date set to 2027-06-30 - expires then`; Governance_Log 201 |
| C-T3 `agr_end(SA-0003, 2026-11-01, …)` | PASS | `ERROR: effective end date is in the past` |
| C-T4 `agr_end(SA-0004, today, …)` | PASS | `ERROR: only an Active or Under Renewal agreement can be ended (Contract Status = )` |
| C-T5 `agr_end(SA-0003, 2026-11-10, …)` (Books_Recurring_ID `1557917000000179001`) | PASS | `OK: Terminated today, recurring STOPPED`; Books stop 200; Integration_Log row **23** `BOOKS_RI_STOP_7668347000001289295` Success; SA-0003 Terminated, End Date Nov 10, 2026 |
| C-T6 expire workflow (SA-0002, End 2026-11-11) | PASS | 12:30 AM: SA-0002 **Expired** (GNetworkx); Governance_Log `Agreement_Expired` (`7668347000001389003`) "End Date reached", after `stop_recurring: SKIP` |
| R-T1 `agr_stop_recurring_retry("7668347000001394001")` (row 23) | PASS | `STOPPED`; Books accepts a stop on a stopped profile (200); Success row unchanged. Date-workflow → dispatch hop not run (needs a Failed row) |
| QC1 probe `test_g10_probe_create()` | PASS (finding) | API create **accepted** without the layout-Required fields → SA-0005 |
| F-T1 SA-0004 Tender + file | PASS | Contract Document OK ✔, Submit shown |
| F-T2 SA-0004 file removed | PASS | flag empty, "No next Action(s) available" |
| F-T3 SA-0004 file back | PASS | flag ✔, Submit back |
| F-T4 SA-0001 no Deal | PASS | flag ✔ |
| F-T5 SA-0005 required fields empty | PASS | Submit hidden |

## Observed (for the team)
- A file uploaded in the edit form reaches a **validation function as `"Contract_Document":""`** (`file_content` null) — log 2026-11-10 03:48 PM, SA-0004.
- The edit request of a validation function carries every field; a lookup arrives as JSON text `{"name":..,"id":..}`.
- **Blueprint transition criteria** offer neither File Upload fields nor fields of a looked-up record.
- **API create ignores layout-Required fields** (SA-0005), and **workflows do not run on an API create** (SA-0005 kept Contract_Document_OK empty).
- Books recurring create returns the id in **`recurring_invoice_id`**; a line without `item_id` (name + rate) is accepted; the org preference is **"Create Invoices as Drafts"** (child invoices stay Draft — Eid QC7); stopping an already stopped profile returns 200.
- Marking a field Required gives Read/Write to all profiles — Required and Read Only cannot be combined.
- The Approve transition shows for Administrator although its owner is the Commercial Manager role.

## Decisions applied (from reviews)
| Ref | Decision | Applied |
|---|---|---|
| Review 05 Q1/Q2/Q3/Q5/Q6/Q8/Q9 | Books_Sync_Status kept; Currency/Exchange Rate in System Info; Submit = Record Owner, no Reject; Daily via conn_crm; `agr_` names; "Renewal Deals"; reuse M-01 rule | ✔ |
| Review 05 fixes 1–3 | `Penalty_Percent`; Approval_Status RO + Draft guard; SA-0001 Fee Frequency | ✔ |
| Eid Q4 | profiles table above | ✔ |
| QB1 / QB2 | RO checkbox + Submit criteria; workflow Create or Edit | ✔ |
| QC1 | Draft with known fields; Submit requires the 5 fields | ✔ (criteria) / `agr_create_draft` waits QR3 |
| Eid QC2/QC3 | one Agreement per quote; Fee = Σ Recurring Amount; Sales sets Fee_Frequency | waits QR3 |
| QC4 | Record Locking on Active | waits QR1 |
| QC5 | item_id via `shr_ensure_books_id`; Monthly → months/1, Annual → years/1 from config | waits QR4/QR5 |
| Eid QC6 | approved after Start_Date → recurring starts on the approval date; **past period invoiced by the accountant by hand (known manual step)** | waits activation |
| Eid QC7 | child invoices stay Draft | ✔ (Books default, Observed) |
| Eid QC8 | Gad adds the retry branch | ✔ |
| QC9 | Renewal Deal closing → G-11 | — |
| QC10 | End Agreement transition + 2 fields | waits QR2 |

## Remaining work (after QR1–QR5)
1. `Source_Quote` + `agr_create_draft(quote_id)` (one per quote, Fee = Σ Recurring Amount, sets `Contract_Document_OK`) + 2 lines in `ord_create_sales_order` → **G04-T3**.
2. Cfg keys + `agr_activate` (Start_Date workflow; approval after Start_Date → activate at approval) → Books recurring create, `Books_Recurring_ID`, `Books_Sync_Status` → **G10-T1**, then **G10-T2** with a real recurring invoice.
3. End Agreement transition / button + `Effective_End_Date`, `End_Reason` → `agr_end` → **G10-T3/T4 from the UI**.
4. Record Locking on Active.
5. Final report → TASK_BOARD **Review**.

## Cleanup list (Eid decides — nothing deleted)
- CRM: SA-0002, SA-0003, SA-0004 (file `QT_TEST_Product.pdf`, Deal `TEST G07 Deal 14`), SA-0005; SA-0001 edited during the tests.
- Books: recurring invoices `1557917000000165004` and `1557917000000179001` (both Stopped, no child invoice).
- Logs: Integration_Log row 23; Governance_Log `Agreement_End` ×2 (SA-0003), `Agreement_Expired` (SA-0002).
- Functions: `test_g10_probe_recurring`, `test_g10_probe_create`.

## Placeholders still open
- none — `{{CONN_BOOKS}}` = `conn_books`, `{{BOOKS_ORG_ID}}` = `944873589` (PLACEHOLDERS.md).
