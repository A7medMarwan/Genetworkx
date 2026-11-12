# Report — G-10 — Service Agreements + Books recurring
Developer: Gad · Date: 2026-11-12 · Status: **Review** — all task tests PASS (Administrator); pre-check 2026-11-12 items 1–2 done; Record Locking non-Admin check NOT RUN (non-Admin session 2).

Sources: `tasks/G-10.md`, FIELD_DICTIONARY §1/§2/§6/§13, reviews `G-10_review-2026-11-05.md`, `G-10_Q4-decision-2026-11-10.md`, `G-10_review-2026-11-10.md`, `G-10_review-2026-11-11.md` (+ Eid 14:24), `G-10_precheck-2026-11-12.md`. Same PR as G-11 Phase A (Eid: one PR today). Dependencies: A-07, G-02, G-04 Ready; Books `conn_books` / org `944873589`.

## Summary
| Part | Status |
|---|---|
| Module `Service_Agreements`, fields, layout, permissions (Eid Q4), Approval Blueprint, Deals `Previous_Agreement` | ✅ |
| Validation (End > Start, Draft on create), Extra Visit Rate default | ✅ G10-T5 |
| Contract Document for Tender (`Contract_Document_OK` + Submit criteria) | ✅ |
| `agr_create_draft(quote_id)` from Create Sales Order (one per quote) | ✅ G04-T3 |
| Activation + Books recurring invoice (Start Date workflow + Approve After) | ✅ G10-T1 a/b |
| Expire on End Date + stop Books recurring | ✅ G10-T2 |
| End Agreement button (`agr_end`) | ✅ G10-T3 / T4 |
| Record Locking on Active (excl. Administrator + Commercial Manager) | ✅ config; non-Admin check NOT RUN |
| Retry branches in `shr_retry_dispatch` | ✅ stop (R-T1); activate UNTESTED (no failure happened) |

## Built
### Module and fields — `Service_Agreements` (Private)
| Label | API | Type / rule |
|---|---|---|
| Agreement No | `Name` | Auto-Number `SA-0001` |
| Account / Deal | `Account` / `Deal` | Lookups; Account Required |
| Services Provided | `Services_Provided` | Global Set, Required |
| Contract Status | `Contract_Status` | Active · Expired · Under Renewal · Terminated; empty until Active; RO non-Admin |
| Approval Status | `Approval_Status` | Draft · Pending Approval · Approved; default Draft; not Required + RO non-Admin (review fix 2) |
| Start / End Date | `Start_Date` / `End_Date` | Required; End > Start |
| Fee Amount / Fee Frequency | `Fee_Amount` / `Fee_Frequency` | Currency / Global Set; Required |
| Extra Visit Rate | `Extra_Visit_Rate` | default by function |
| Visit Frequency, Technician 1/2 | `Visit_Frequency`, `Technician_1`, `Technician_2` | Global Set Required; Users |
| Prepaid Visits / Allow On Credit | `Prepaid_Visits` / `Allow_On_Credit` | section On-Demand (layout rule) |
| Contract Document, Penalty %, Liability Cap | `Contract_Document`, `Penalty_Percent`, `Liability_Cap` | section Contract |
| Effective End Date / End Reason | `Effective_End_Date` / `End_Reason` | Date / Multi-line small; input of End Agreement (QR2) |
| Books Recurring ID / Books Sync Status | `Books_Recurring_ID` / `Books_Sync_Status` | System Info, RO non-Admin |
| Contract Document OK | `Contract_Document_OK` | Checkbox, System Info, RO non-Admin (QB1) |
| Source Quote | `Source_Quote` | Lookup → Quotes, System Info, RO non-Admin (QR3) |
Default fields Email, Secondary Email, Email Opt Out, Connected To → Unused. Deals: `Previous_Agreement` (section Renewal, related list "Renewal Deals"); M-01 rule `Show renewal section` reused.

### Config
- Permissions (Eid Q4): Administrator full; Sales Representative, Sales Manager, Commercial Manager View + Edit; all others View; Delete off non-Admin.
- Cfg_Settings: `Books_Recurrence_Monthly` = `months` (7668347000001420212), `Books_Recurrence_Annual` = `years` (7668347000001420214) (QR5).
- Layout rule `On-Demand` (Visit Frequency = On-demand → section On-Demand).
- Blueprint `BP_Service_Agreements_Approval_Status`: **Submit** Draft → Pending Approval (Record Owner; Before: Contract Document OK true + Services Provided / Start / End / Fee Frequency / Visit Frequency not empty) · **Approve** → Approved (role Commercial Manager; After `agr_activate_wf`).
- Record Locking rule `LockServiceAgreementsActive`: Contract Status is Active → Edit locked, all profiles except Administrator + Commercial Manager; Automatically on; existing records locked.
- Button **End Agreement** (`BTN_Service_Agreements_EndAgreement`, Detail page, Administrator + Commercial Manager) → `agr_end_btn`.

### Functions (`src/deluge/`) and workflows
| Function | Trigger | Does | Status |
|---|---|---|---|
| `agr_validate_agreement` | validation on End_Date (Save Only) | End > Start; new record must be Draft | TESTED |
| `agr_set_extra_visit_rate` | `WF_Service_Agreements_CreateEdit_ExtraVisitRate` (Create/Edit, rate empty) | monthly fee ÷ (visits/week × 52 ÷ 12); Daily from org business hours | TESTED |
| `agr_set_contract_doc_flag` | `WF_Service_Agreements_CreateEdit_ContractDocFlag` | `Contract_Document_OK` = not Tender OR file filled | TESTED |
| `agr_create_draft(quote_id)` | `ord_create_sales_order` (2 call lines changed) | one Draft per quote (Source_Quote), Fee = Σ Recurring Selling Unit Price × Qty, Account/Deal/Owner from quote, sets Contract_Document_OK | TESTED |
| `agr_activate` / `agr_activate_wf` | `WF_Service_Agreements_DateStart_Activate` (Start Date, 12:30 AM; Approved + Contract Status empty) + Approve › After | Books recurring (customer, one line item of first Recurring product, qty 1, rate Fee, frequency from Cfg, start = Start Date or approval date, end = End Date) → Active + Books_Recurring_ID + Synced + Governance_Log `Agreement_Activated`; failure → Failed + retry | TESTED |
| `agr_activate_retry` | `shr_retry_dispatch` branch | re-run `agr_activate` (reuses a Success log id → no duplicate) | UNTESTED |
| `agr_stop_recurring` / `agr_stop_recurring_retry` | called by expire / end; dispatch branch | Books `…/status/stop`, Integration_Log `BOOKS_RI_STOP_<id>` | TESTED |
| `agr_set_expired` | `WF_Service_Agreements_DateEnd_Expire` (End Date, 12:30 AM; Active/Under Renewal AND Approved) | → Expired + stop + Governance_Log `Agreement_Expired` | TESTED |
| `agr_end` / `agr_end_btn` | End Agreement button | today → Terminated + stop now; future → End Date; Approved + Active only; + G-11 `agr_close_renewal_deals` | TESTED |
| `test_g10_probe_recurring`, `test_g10_probe_create` | probes | Books API check; API create without Required fields | TESTED — delete after review |

## Deviations from the task
- **End Agreement = custom button + 2 fields**, not a Blueprint transition: Zoho refused the self-loop Approved → Approved (Observed 2026-11-11) — review QR2 fallback.
- **Contract Document for Tender** via `Contract_Document_OK` + Submit criteria (a validation function does not receive an uploaded file; Blueprint criteria cannot read File Upload or Deal fields — Observed).
- **Extra Visit Rate workflow on Create or Edit** (QB2). **Approval Status not Required** (cannot be Required + Read Only).
- **`agr_end` also closes open Renewal Deals** (QC9, built in G-11 — see `G-11_report.md`).

## Tests (Administrator)
### Task acceptance tests
| Test | Result | Evidence |
|---|---|---|
| **G10-T1** Approve with future start → Active on start date, recurring created | **PASS** | (b) SA-0009 `7668347000001436003`: Approved with Start Nov 12 → Contract Status empty, `agr_activate_wf` SKIP; date workflow fired 2026-11-11 05:31 PM → Active, Books `1557917000000185005` (TEST G04 Account 2, start 11 Nov, Monthly, `TEST G04 Service 1` qty 1 × 700), Integration_Log 36 `BOOKS_RI_CREATE_…436003` Success, Governance_Log `Agreement_Activated` without manual-invoice note. (a) SA-0008 `7668347000001476002` approved after Start Nov 1 → Active at once, Books `1557917000000169005` from 2026-11-11, Governance_Log reason "period 2026-11-01 to 2026-11-10 to be invoiced by hand (Eid QC6)", child INV-000001 Draft (QC7) |
| **G10-T2** End date → Expired, recurring stopped | **PASS** | SA-0009 End Date 2026-11-12 → workflow 12:00 PM → Expired (GNetworkx), Books `1557917000000185005` STOPPED, Integration_Log 37 `BOOKS_RI_STOP_7668347000001436003` Success, Governance_Log `7668347000001612001` `Agreement_Expired` after `stop_recurring: STOPPED`. Earlier C-T6 on SA-0002 (no recurring) |
| **G10-T3** End Agreement with end of next month | **PASS** | Button on SA-0008, Effective End Date 2026-12-31 → "End Date set to 2026-12-31 - expires then \| renewal deals NONE"; still Active; Governance_Log `7668347000001458005` |
| **G10-T4** End Agreement today → Terminated, recurring stopped | **PASS** | Button on SA-0008, 2026-11-11 → "Terminated today, recurring STOPPED"; Books SA-0008 STOPPED; Integration_Log 35 Success |
| **G10-T5** 13,000 Monthly, 3x/Week → 1,000 | **PASS** | SA-0001 → 1,000.00 (also Daily 600, Annual 1,000, On-demand empty) |
| **G04-T3** Recurring quote line → Agreement Draft | **PASS** | QT-2026-0045-V1 `7668347000001251001`, line `TEST G04 Service 1` → Recurring; Create Sales Order → "Sales Order ready (EXISTS), Purchase Orders: 3" + SA-0009 (Source Quote, TEST G04 Account 2 / Deal 1, Owner Ahmed marwan, Fee 700, Draft); second click → no new SA |

### Other tests
| Test | Result |
|---|---|
| Phase A P-1…P-4 (create, On-Demand rule, Submit/Approve, Deals Renewal section) | PASS |
| B-T1 End = Start refused · B-T7 new record as Approved refused | PASS |
| F-T1…F-T5 Contract Document OK + Submit criteria (SA-0004 Tender, SA-0005) | PASS |
| D-T1 / D-T2 `agr_create_draft("7668347000001218001")` → CREATED SA-0008 Fee 1,540 / EXISTS | PASS |
| C-T1…C-T5 `agr_stop_recurring` / `agr_end` (skip, future, past refused, not Active refused, today) | PASS |
| R-T1 `agr_stop_recurring_retry` on Integration_Log 23 | PASS |
| Books recurring probe (list / create 201 / stop 200) | PASS |
| Record Locking: SA-0006–0009 show "Record is locked for other profile users"; Administrator can edit | PASS (Admin) — non-Admin refusal NOT RUN (session 2) |
| `agr_activate_retry` path | NOT RUN (no failed Books create) |

## Pre-check 2026-11-12
1. **Approved + Active only:** `agr_end` and `agr_set_expired` refuse / skip non-Approved agreements; expire workflow criteria + Approval Status is Approved (built in G-11 commit `8a354c4`; G10-T2 PASS on Approved SA-0009). Draft records with a Contract Status: **SA-0002 / SA-0003** = my Phase C tests of 2026-11-10 (Contract Status set **by hand** to Active before activation existed, to test `agr_stop_recurring` / `agr_end` / expire); **SA-0006 / SA-0007** = G-11 test data (see `G-11_report.md`).
2. **Duplicate `agr_end_btn`:** the unassociated copy deleted (one by one, by name); the one marked Associated stays on the button.
3. Renewal schedules = G-11 (one schedule kept — `G-11_report.md`). 4. PR today.

## Observed (for the team)
- A File Upload value reaches a validation function as `""`; Blueprint criteria offer no File Upload and no looked-up fields.
- API create ignores layout-Required fields; workflows do not run on an API create.
- Blueprint does not allow a transition from a state to itself.
- Books recurring: id in `recurring_invoice.recurring_invoice_id`; line without item accepted; org preference "Create Invoices as Drafts"; stopping a stopped profile returns 200.
- **Date workflows:** execution time can be set only in 30-minute steps; a record saved before the time on the same date **is** scheduled the same day (SA-0009 05:30 PM / 12:00 PM). Changing the workflow time does **not** move records already scheduled — re-save the record.
- Two quotes share the subject `QT-2026-0045-V1` (M-11 numbering, already reported in G-04).
- After a Blueprint After function updates the record, the page needs a refresh to show it.

## Cleanup list (Eid decides — nothing deleted)
- Service Agreements: SA-0001 (edited), SA-0002, SA-0003, SA-0004 (file + Deal TEST G07 Deal 14), SA-0005, SA-0008, SA-0009 (SA-0006 / SA-0007 → G-11 list).
- Books recurring invoices (all Stopped): `1557917000000165004`, `1557917000000179001` (probes), `1557917000000169005` (SA-0008), `1557917000000185005` (SA-0009); child invoice INV-000001 (Draft, SA-0008).
- Quotes edited: QT-2026-0026-V5-Clone-V1 line Cable → Recurring; QT-2026-0045-V1 (`…1251001`) line TEST G04 Service 1 → Recurring.
- Logs: Integration_Log 23, 34–37; Governance_Log rows of SA-0002/0003/0008/0009.
- Functions: `test_g10_probe_recurring`, `test_g10_probe_create`.

## Placeholders still open
- none.
