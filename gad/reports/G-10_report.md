# Report — G-10 — Service Agreements + Books recurring
Developer: Gad · Date: 2026-11-10 (round 2) · Status: **In Progress** — Phase A + review fixes done; **Phase B built + tested** (Contract Document check moved out — QB1); **Phase C** unblocked (G-02/G-03/G-04 Ready, Books set up) — first step (Books recurring probe) run, PASS (create + stop); rest waits for QC1–QC10

## Round 2 — 2026-11-10 (review `gad/reviews/G-10_review-2026-11-05.md` + Eid Q4 `gad/reviews/G-10_Q4-decision-2026-11-10.md`)
Note (HOW_WE_WORK step 11): G-06 is still In Progress (blocked by Eid Q1b, PR #128 open). G-10 work done in the org only; this report is not pushed until PR #128 is merged.

### Review fixes
| Fix | Done | Evidence (Observed 2026-11-10) |
|---|---|---|
| 1. `Penalty` → `Penalty_Percent` | ✔ | Developer Hub › API names: "API name of the field 'Penalty %' updated successfully"; Penalty % = `Penalty_Percent` |
| 2. Approval_Status: not Required, default Draft, Read Only non-Admin + Draft guard on create | ✔ | Layout: no red bar; Set Permission: Administrator Read and Write, all others Read Only; guard in `agr_validate_agreement` — B-T7 PASS |
| 3. Fee_Frequency on SA-0001 | ✔ | SA-0001 Fee Frequency Monthly (B-T1/T2) |
| Q8 related list title | ✔ | Deals › Previous Agreement › Related List Title = `Renewal Deals`; shows on SA-0001 |
| Eid Q4 profiles | ✔ | Service Agreements: Sales Representative / Sales Manager / Commercial Manager = View + Edit (no Create, no Delete); all other profiles View only; Administrator full. Export: Standard locked by Zoho (`customizable:false`, Observed earlier — Ammar's Export follow-up) |

### Phase B — built
| Item | Type | API name | Notes |
|---|---|---|---|
| Validation | validation rule on `End_Date`, Validate using function, **Save Only** | `agr_validate_agreement` | `src/deluge/agr_validate_agreement.dg` **v2**: End_Date > Start_Date; on create Approval_Status must be Draft. Contract Document rule removed (QB1) |
| Extra Visit Rate default | function (automation, `Int agreement_id` = Service Agreements Id) | `agr_set_extra_visit_rate` | `src/deluge/agr_set_extra_visit_rate.dg`: writes only when empty; 3x/Week 3, 2x/Week 2, Weekly 1, Daily = business_days from `GET /crm/v6/settings/business_hours` (conn_crm, review Q5); On-demand → empty; monthly fee (Annual ÷ 12) ÷ (visits/week × 52 ÷ 12) |
| Workflow | workflow, Create or Edit, Extra Visit Rate IS EMPTY → function | `WF_Service_Agreements_CreateEdit_ExtraVisitRate` | Create **or Edit** (not Create only): Draft agreements from Create SO get Fee/Visit Frequency later from Sales (QB2) |

### Phase B — tests (all as Administrator, 2026-11-10)
| Test | Result | Record / note |
|---|---|---|
| B-T1 End = Start | PASS | SA-0001 (7668347000001062651): "End Date must be after Start Date." |
| B-T2 = **G10-T5** | **PASS** | SA-0001: 13,000 Monthly, 3x/Week → Extra Visit Rate **1,000.00** (Modified By GNetworkx = function) |
| B-T3 Daily | PASS | SA-0002 (7668347000001289285): 13,000 Monthly, Daily → **600.00** (5 business days) |
| B-T4 Annual | PASS | SA-0003 (7668347000001289295): 156,000 Annual, 3x/Week → **1,000.00** |
| B-T5 On-demand | PASS | SA-0004 (7668347000001289305): Extra Visit Rate empty, On-Demand section shown |
| B-T6 Contract Document, Tender Deal | v1: refuse PASS / save **FAIL** → v2 save PASS | v1 refused the save even with the file uploaded (QB1). v2: SA-0004 saved with Deal `TEST G07 Deal 14` + `QT_TEST_Product.pdf`, Draft, Submit button shown. Check now missing → QB1 |
| B-T7 new record as Approved | PASS | "A new agreement must start as Draft." — record not created |

### Observed (for the team)
- **A File Upload value is not sent to a validation function:** log 2026-11-10 03:48 PM on SA-0004 (file uploaded in the edit form) → `"Contract_Document":""`, `file_content` null.
- The edit request carries every field; a lookup arrives as JSON text `{"name":"TEST G07 Deal 14","id":"7668347000001051148"}`.
- **Blueprint transition criteria (Submit › Before) offer neither `Contract Document` (search "co": Account, Contract Status, Secondary Email) nor fields of the Deal (search "Opp": no options; "de": Deal only).**

### Phase C — first step (task Clarification): Books recurring-invoice API
`src/deluge/test_g10_probe_recurring.dg` (temporary probe, standalone `mode`, `recurring_id`) — **run 2026-11-10, all PASS (Observed):**
| Step | Call | Result |
|---|---|---|
| list | `GET https://www.zohoapis.com/books/v3/recurringinvoices?organization_id=944873589` (conn_books) | 200, `code 0`, `recurring_invoices: []` |
| create | `POST …/recurringinvoices` with `JSONString` = {customer_id, recurrence_name, recurrence_frequency "months", repeat_every 1, start_date, end_date, line_items [{name, rate, quantity}]} | **201**, `code 0`, "The recurring invoice has been created." → **`recurring_invoice.recurring_invoice_id` = `1557917000000165004`** (key is `recurring_invoice_id`, not `recurrence_id`), status `active`, start 2026-12-10, end 2027-01-10, `next_invoice_date` 2026-12-10, line without item_id accepted (name + rate), total EGP 1.00 |
| stop | `POST …/recurringinvoices/1557917000000165004/status/stop` | 200, `code 0`, "The recurring invoice has been stopped." |
| Books UI | Sales › Recurring Invoices | `TEST G10 probe 20261110161536`, TEST G02 Account, Monthly, EGP 1.00, **STOPPED**, Next Invoice Date `--`, Remaining billing cycle 2, Payment Terms 15 |
Observed in Books: the profile says **"Recurring Invoice preference has been set to 'Create Invoices as Drafts'"** (`recurrence_preferences.save_as_draft`) → QC7.
Test data → cleanup list: Books recurring invoice `1557917000000165004` (Stopped, no child invoice); CRM function `test_g10_probe_recurring` (delete after the report).

### Phase C — parts built without waiting (task text is complete for them) — UNTESTED
| Item | Type | API name | Notes |
|---|---|---|---|
| Stop recurring | function (standalone, `String agreement_id` → text) | `agr_stop_recurring` | `src/deluge/agr_stop_recurring.dg`: Books_Recurring_ID empty → SKIP; else POST `…/recurringinvoices/{id}/status/stop` → Integration_Log `BOOKS_RI_STOP_<id>`; failure → `shr_schedule_retry` (QC8) |
| Expire | function (automation, `Int agreement_id`) + date workflow on End_Date | `agr_set_expired` / `WF_Service_Agreements_DateEnd_Expire` | Active / Under Renewal → Expired + `agr_stop_recurring` + Governance_Log `Agreement_Expired` |
| End Agreement | function (standalone, `agreement_id, effective_end_date, reason` → text) | `agr_end` | today → Terminated + End_Date today + stop now; future → End_Date only (expires later); past refused; Governance_Log `Agreement_End`. Renewal Deal part (QC9) and button (QC10) not built |
Still waiting for answers: `agr_create_draft` (QC1–QC3), Start_Date → Active + create recurring (QC5–QC7), lock after Active (QC4), Contract Document check (QB1).

### Round 2 questions
- **QB1 — where to check "Contract Document required when Deal type = Tender"?** Validation functions do not get the uploaded file, Blueprint criteria cannot read the file or the Deal's Opportunity Type (Observed above). Proposal (G-07 `Award_Letter_Uploaded` pattern): RO checkbox on Service_Agreements (e.g. `Contract_Check_OK`, System Info) set by a function on create/edit = (Deal not Tender) OR Contract_Document filled; Submit › Before criteria = that checkbox IS true. **New field → needs Claude/Eid OK** (name + section).
- **QB2 — workflow on Create or Edit** (not "on create" as in the task) so Draft agreements made by Create SO get the default once Sales fills Fee/Visit Frequency. The function never overwrites a value; if a user clears it, it is recalculated. OK?
- **QC1 — mandatory fields not on the quote line** (Services_Provided, Start_Date, End_Date, Fee_Frequency, Visit_Frequency are Required in the layout). Create the Draft with what is known (Account, Deal, Fee_Amount, Approval_Status Draft) and Sales completes the rest before Submit? Not Verified: whether the API refuses a create without layout-Required fields.
- **QC2 — one Agreement per quote** (all Recurring lines summed) or one per Recurring line?
- **QC3 — Fee_Amount** = Σ Amount of the Recurring lines? Is that amount monthly or annual (Fee_Frequency)?
- **QC4 — "fields locked after Active"** (Eid Q4 point 2 says "per the existing G-10 design" — no lock design exists in the task). Record Locking configuration like SO Waiting for POs?
- **QC5 — Books recurring line:** `item_id` via `shr_ensure_books_id("Products")` (as SO push) or name + rate? Monthly → `months`/1, Annual → `years`/1?
- **QC6 — Approved after Start_Date has passed:** activate + create the recurring invoice at approval time?
- **QC8 — retry for a failed Books stop:** `agr_stop_recurring` logs `BOOKS_RI_STOP_<id>` with retry_function `agr_stop_recurring_retry` (not built) — same open point as G-06 Q5/Q11 (who adds the `shr_retry_dispatch` branch).
- **QC9 — End Agreement, open Renewal Deal → Closed Lost:** the Deal "Mark as Lost" transition also needs `Loss_Competitor` (A-16: missing During field → ERROR) and no value is in the sources (G-07 uses Draft "N/A – Tender"). Value? Not built until answered (Renewal Deals come with G-11).
- **QC10 — End Agreement button input:** the button must pass effective end date + reason. A Zoho custom button has no input form (Not Verified). Options: Client Script prompt on the button, or a Blueprint transition "End Agreement" with During fields (adds 2 fields). Which one?
- **QC7 — child invoices as Draft:** Books creates the recurring child invoices **as Drafts** (org preference, Observed). Keep (accountant sends them) or should Books send them automatically? (Same question as G-06 Q12 for the SO.)

---

## Phase A (2026-11-05)
## Why only part of the task (dependencies)
| Dependency (task file) | Status on TASK_BOARD | Effect on G-10 |
|---|---|---|
| A-07 (Ammar) — shared helpers | **Ready** | No block |
| G-04 (Gad) — `ord_create_sales_order` | **Not Started** — waits for G-02 (Books setup, Eid) + G-03 (M-12 Marwan, A-08 Ammar) | Blocks `agr_create_draft` |
| Books setup (`{{CONN_BOOKS}}`, `{{BOOKS_ORG_ID}}`) — Eid | Not done | Blocks recurring invoice, date workflows, End Agreement, G10-T1…T4 |

**Eid OK 2026-11-05:** build the parts of G-10 that do not need G-04 or Books → **Phase A** below. Plan: `reports/G-10_prep_plan.md`.

| Phase | Content | Status | Blocked by |
|---|---|---|---|
| **A** | Module, fields, sections, permissions, data sharing, layout rule, Blueprint, Deals `Previous_Agreement` | **Built + tested** | — |
| **B** | Deluge without Books: validation (End > Start, Contract Document for Tender), Extra Visit Rate default, G10-T5 | Not started | **Eid answers Q5 + Q6** only |
| **C** | `agr_create_draft`, Books recurring invoice, date workflows Active / Expired, End Agreement button, G10-T1…T4 | Not started | **Books setup (Eid)** + **G-04**; part of End Agreement also **G-11** |

## Built (Phase A)
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| Service Agreements | module | `Service_Agreements` | Label "Service Agreements", singular "Service Agreement". Layout "Standard". Image toggle off |
| Agreement No | primary field (Auto-Number) | `Name` | Prefix `SA-`, start 0001. Hidden on create/edit (Zoho). In Zoho's default top section "Service Agreements Information" with the Owner |
| Account | Lookup → Accounts | `Account` | Agreement Info. Required |
| Deal | Lookup → Deals | `Deal` | Agreement Info. Related list "Service Agreements" shows on Deals |
| Services Provided | Pick List — Global Set `Services_Provided` | `Services_Provided` | Agreement Info. Required. ITO: Dedicated / ITSM: Hybrid + Remote / ITSM: Remote Only / Other. Default -None- |
| Contract Status | Pick List | `Contract_Status` | Agreement Info. Active, Expired, Under Renewal, Terminated; default -None-. Read Only on non-Administrator profiles |
| Approval Status | Pick List | `Approval_Status` | Agreement Info. Draft, Pending Approval, Approved; default Draft; Required. **Not Read Only** (Zoho blocks it on a required field — Q7) |
| Start Date / End Date | Date | `Start_Date` / `End_Date` | Period & Fees. Required. Tooltip on End Date "Must be after Start Date" (check = Phase B) |
| Fee Amount | Currency | `Fee_Amount` | Period & Fees. Required |
| Fee Frequency | Pick List — Global Set `Fee_Frequency` | `Fee_Frequency` | Period & Fees. Required |
| Extra Visit Rate | Currency (16 digits, 2 decimals) | `Extra_Visit_Rate` | Period & Fees. Tooltip. Default formula = Phase B |
| Visit Frequency | Pick List — Global Set `Visit_Frequency` | `Visit_Frequency` | Service Delivery. Required |
| Technician 1 / 2 | User | `Technician_1` / `Technician_2` | Service Delivery |
| Prepaid Visits | Number (9 digits) | `Prepaid_Visits` | On-Demand. Tooltip |
| Allow On Credit | Checkbox | `Allow_On_Credit` | On-Demand. Tooltip. Not enabled by default |
| Contract Document | File Upload (single file) | `Contract_Document` | Contract. Tooltip "Required when the Deal is a Tender" (check = Phase B) |
| Penalty % | Percent | **`Penalty`** | Contract. CRM generated `Penalty` (dictionary: `Penalty_Percent`) — kept, Q10 |
| Liability Cap | Currency | `Liability_Cap` | Contract |
| Books Recurring ID | Single Line (30) | `Books_Recurring_ID` | System Info. Read Only on non-Administrator profiles |
| Books Sync Status | Pick List | `Books_Sync_Status` | System Info. Pending, Synced, Partial, Failed. Read Only on non-Administrator profiles (Q1) |
| System Info (last section) | section | — | Books Recurring ID, Books Sync Status, Currency, Exchange Rate (like Tenders D11 — Q2), Created By, Modified By |
| Default fields | layout | — | Email, Secondary Email, Email Opt Out, Connected To → Unused (not deleted) |
| Profiles | profile permissions | n/a | 10 non-Administrator profiles: View only (Create / Edit / Delete off) until Q4. Administrator full |
| Data Sharing | config | n/a | Service Agreements = Private |
| On-Demand | layout rule | `On-Demand` | Service Agreements / Standard: Visit Frequency IS On-demand → Show Section On-Demand |
| BP_Service_Agreements_Approval_Status | blueprint | `BP_Service_Agreements_Approval_Status` | Service Agreements / Standard / Approval_Status. `Submit` Draft → Pending Approval (owner Record Owner — Draft, Q3) · `Approve` Pending Approval → Approved (owner role Commercial Manager, FIELD_DICTIONARY §1). No Reject, no During/After (Q3) |
| Previous Agreement (Deals) | Lookup → Service_Agreements | `Previous_Agreement` | Deals / Standard, section Renewal. Related list title on Service Agreements = "Deal" (Q8) |
| Show renewal section (Deals) | layout rule | `Show renewal section` | Already existed (Ahmed Marwan, 2026-11-02): Is Renewal IS Selected → Show Section Renewal. Checked and reused, not duplicated (Q9) |

All API names read back 2026-11-05 (Developer Hub › API names, module `Service_Agreements`).

## Deviations from the task
- **`Penalty` instead of `Penalty_Percent`:** CRM dropped the "%" from the label. Kept per NAMING_STANDARD ("keep CRM's and report"); nothing reads it yet (Q10).
- **Approval Status not Read Only:** Zoho does not allow a field permission change on a required field (Save greyed out). The Blueprint keeps it from normal edit after create; create → Q7.
- **Deals layout rule not created:** the same rule from M-01 already exists (Q9).
- **Agreement No + Owner** stay in Zoho's default top section, above Agreement Info.

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note |
|---|---|---|
| P-1 Create, Weekly | PASS | `SA-0001` (Account Test M03 Account 1): Approval Status Draft, Contract Status empty, On-Demand hidden |
| P-2 Visit Frequency → On-demand | PASS | On-Demand section shown on `SA-0001` |
| P-3 Submit → Approve | PASS (as Administrator) | `SA-0001` → Approved. As a Commercial Manager user: NOT RUN (no such user; profile has no Edit — Q4) |
| P-4 Deals Renewal section | PASS | `TEST G07 Deal 14`: Is Renewal empty → Renewal hidden; ticked → Renewal shown with Previous Agreement |
| G10-T5 Extra Visit Rate | NOT RUN | Phase B (Q5 / Q6) |
| G10-T1 … T4 | NOT RUN | Phase C (Books / G-04) |

## Fixes applied during the build
- **F1** Fee Frequency + Visit Frequency → Required (missed at first). `SA-0001` was created before F1 and still has Fee Frequency empty; Zoho asks for it on the next Edit.
- **F2** Connected To → Unused (Remove Field, not deleted). Zoho warning: "you cannot create a connected record for this module".

## Observed while building (for the team)
- Marking a field Required shows "Read/Write permissions will be given to all the profiles with access to this module" — Required and Read Only cannot be combined.
- The Approve transition button shows for Administrator even though the owner is the Commercial Manager role.

## Remaining work — what blocks it
### Phase B — Deluge, no Books · blocked only by Eid's answers Q5 + Q6
| Part | Blocked by |
|---|---|
| `agr_validate_agreement` (validation on Save): End_Date > Start_Date; Contract_Document required when `Deal.Opportunity_Type` = Tender (a layout rule cannot read a lookup's field) | Q6 (function name) |
| `agr_set_extra_visit_rate` + workflow `WF_Service_Agreements_Create_ExtraVisitRate` (on Create, only when empty): monthly fee (Annual ÷ 12) ÷ (visits per week × 52 ÷ 12); 3x/Week = 3, 2x/Week = 2, Weekly = 1, On-demand → empty | Q6 (name) |
| Same function — Daily = working days per week from org business hours | Q5 |
| Test G10-T5 (13,000 monthly, 3x/Week → 1,000) | Q5 + Q6 |

### Phase C — blocked by Books setup (Eid) + G-04
| Part | Blocked by | Who |
|---|---|---|
| First step: confirm Books recurring-invoice API (create / stop) and report | Books setup: `{{CONN_BOOKS}}`, `{{BOOKS_ORG_ID}}` | Eid |
| `agr_create_draft(quote_lines)` — Agreement from recurring Quote lines | G-04, which waits for G-02 (Books) + G-03 (M-12 Marwan, A-08 Ammar) | Gad, after Books / Marwan / Ammar |
| Date workflows: Start_Date → Contract_Status Active + create Books recurring invoice (store `Books_Recurring_ID`); End_Date → Expired + stop recurring | Books setup + recurring API check | Eid, then Gad |
| `BTN_Service_Agreements_EndAgreement` → `agr_end(agreement, effective_end_date, reason)`: future date → End_Date; today → Terminated + stop recurring; log via `shr_gov_log_event` | Books (stop recurring); closing an open Renewal Deal → G-11 | Eid, then Gad |
| Tests G10-T1 … T4 | Books | Eid |

## Questions / blockers (Phase A, 2026-11-05)
**All answered** — Q1–Q3, Q5–Q10 by Claude (`gad/reviews/G-10_review-2026-11-05.md`), Q4 by Eid (`gad/reviews/G-10_Q4-decision-2026-11-10.md`); applied in Round 2 above. **Open questions now = Round 2: QB1, QB2, QC1–QC10.**
1. **Books_Sync_Status** built (FIELD_DICTIONARY §13) although UX_LAYOUT_STANDARD System Info lists only Books Recurring ID — OK?
2. **Currency + Exchange Rate** kept in System Info (like G-07 D11) — OK?
3. **Blueprint:** Submit owner = Record Owner (Draft) OK? Add Reject → Draft? (task lists none, not built)
4. **Create / Edit** on Service Agreements: which profiles? Today all non-Admin = View only. Not Verified: a Commercial Manager without Edit may not be able to run Approve.
5. **Daily = working days per week** for Extra Visit Rate: no shared function returns it. Read `GET /crm/v6/settings/business_hours` via `conn_crm` in the G-10 function, or a shared helper from Ammar?
6. **Function names** for Phase B: `agr_validate_agreement` and `agr_set_extra_visit_rate` (NAMING_STANDARD `agr_` prefix) — OK?
7. **Approval Status on create:** cannot be Read Only while Required, so a user with Create could pick Approved on the create form and skip the approval (Not Verified — today no non-Admin profile can Create). Option: untick Required (default Draft stays) and set Read Only — deviation from §13, needs your OK.
8. **Related list title** for `Previous_Agreement` on Service Agreements = "Deal". Change it to a clearer title?
9. **Deals rule `Show renewal section`** was built by Marwan 2026-11-02, although the M-01 report says it moved to G-10. Reused, not duplicated — OK to own it in G-10?
10. **`Penalty` vs `Penalty_Percent`:** keep CRM's `Penalty`, or edit the API name to `Penalty_Percent` (no data, nothing reads it yet)?

## Placeholders still open
- `{{CONN_BOOKS}}`, `{{BOOKS_ORG_ID}}` (Phase C)
- Books recurring invoice API — Not Verified (Phase C first step)
