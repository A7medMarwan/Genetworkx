# Report — G-10 — Service Agreements + Books recurring
Developer: Gad · Date: 2026-11-05 · Status: **Partial** (Phase A built + tested; Phase B waits for Eid Q5/Q6; Phase C blocked by Books setup + G-04)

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

## Questions / blockers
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
