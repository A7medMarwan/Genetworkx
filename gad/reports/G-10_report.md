# Report — G-10 — Service Agreements + Books recurring
Developer: Gad · Date: 2026-11-05 · Status: **Partial** — Phase A (no-code, not blocked) built and tested, fixes F1–F2 applied, API names read back; **Phase B** waits only for Eid's answers Q5/Q6; **Phase C** blocked by Books setup (Eid) + G-04 — see "Remaining work". Eid OK 2026-11-05 to build the non-blocked parts. Plan: `reports/G-10_prep_plan.md`.

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| Service Agreements | module | `Service_Agreements` | Label "Service Agreements", singular "Service Agreement". Layout "Standard". Image toggle off |
| Agreement No | primary field (Auto-Number) | `Name` | Prefix `SA-`, start 0001 (preview SA-0001). Hidden on create/edit (Zoho). Stays in the default top section "Service Agreements Information" with the Owner (Zoho default section) |
| Account | Lookup → Accounts | `Account` | Agreement Info. Required |
| Deal | Lookup → Deals | `Deal` | Agreement Info. Related list "Service Agreements" shows on Deals |
| Services Provided | Pick List — Global Set `Services_Provided` | `Services_Provided` | Agreement Info. Required. Values ITO: Dedicated / ITSM: Hybrid + Remote / ITSM: Remote Only / Other. Default -None- |
| Contract Status | Pick List | `Contract_Status` | Agreement Info. Active, Expired, Under Renewal, Terminated; default -None-. **Read Only** on the non-Administrator profiles |
| Approval Status | Pick List | `Approval_Status` | Agreement Info. Draft, Pending Approval, Approved; default Draft; Required. **Not Read Only** — Zoho does not allow field permission change on a required field (Observed) → Q7 |
| Start Date / End Date | Date | `Start_Date` / `End_Date` | Period & Fees. Required. Tooltip on End Date "Must be after Start Date" (check = Phase B) |
| Fee Amount | Currency | `Fee_Amount` | Period & Fees. Required |
| Fee Frequency | Pick List — Global Set `Fee_Frequency` | `Fee_Frequency` | Period & Fees. Required (F1, 2026-11-05) |
| Extra Visit Rate | Currency (16 digits, 2 decimals) | `Extra_Visit_Rate` | Period & Fees. Tooltip. Default formula = Phase B |
| Visit Frequency | Pick List — Global Set `Visit_Frequency` | `Visit_Frequency` | Service Delivery. Required (F1, 2026-11-05) |
| Technician 1 / 2 | User | `Technician_1` / `Technician_2` | Service Delivery |
| Prepaid Visits | Number (integer, 9 digits) | `Prepaid_Visits` | On-Demand. Tooltip |
| Allow On Credit | Checkbox | `Allow_On_Credit` | On-Demand. Tooltip. Not enabled by default |
| Contract Document | File Upload (single file) | `Contract_Document` | Contract. Tooltip "Required when the Deal is a Tender" (check = Phase B) |
| Penalty % / Liability Cap | Percent / Currency | **`Penalty`** / `Liability_Cap` | Contract. CRM generated `Penalty` from the label "Penalty %" (dictionary: `Penalty_Percent`) — kept, see Deviations / Q10 |
| Books Recurring ID | Single Line (30) | `Books_Recurring_ID` | System Info. **Read Only** on the non-Administrator profiles |
| Books Sync Status | Pick List | `Books_Sync_Status` | System Info. Pending, Synced, Partial, Failed. **Read Only** on the non-Administrator profiles (Q1) |
| System Info (last) | section | — | Books Recurring ID, Books Sync Status, Currency, Exchange Rate (kept like Tenders D11 — Q2), Created By, Modified By. "Connected To" → Unused (F2, 2026-11-05) |
| Default fields | layout | — | Email, Secondary Email, Email Opt Out, Connected To → Unused. Not deleted |
| Profiles | profile permissions | n/a | 10 non-Administrator profiles: **View only** (Create / Edit / Delete off) until Q4. Administrator full |
| Data Sharing | config | n/a | Service Agreements = **Private** |
| On-Demand | layout rule | `On-Demand` | Service Agreements / Standard: Visit Frequency IS On-demand → Show Sections (On-Demand) |
| BP_Service_Agreements_Approval_Status | blueprint | `BP_Service_Agreements_Approval_Status` | Service Agreements / Standard / Approval_Status. `Submit` Draft → Pending Approval (owner Record Owner — Draft, Q3) · `Approve` Pending Approval → Approved (owner role Commercial Manager, FIELD_DICTIONARY §1). No Reject, no During/After (Q3) |
| Previous Agreement (Deals) | Lookup → Service_Agreements | `Previous_Agreement` | Deals / Standard, section Renewal. Related list title on Service Agreements = "Deal" (Q8) |
| Show renewal section (Deals) | layout rule | `Show renewal section` | **Already existed** — created by Ahmed Marwan 2026-11-02 (Is Renewal IS Selected → Show Sections 1). Checked 2026-11-05: action = Show Sections → **Renewal**. Not duplicated; reused. Last Modified shows 2026-11-05 (opened/saved during G-10) — Q9 |

## Deviations from the task
- **API name `Penalty` instead of `Penalty_Percent`:** CRM dropped the "%" from the label (Observed, Developer Hub › API names, 2026-11-05). Kept per NAMING_STANDARD ("keep CRM's and report"); nothing reads it yet (Q10).
- All other API names read back 2026-11-05 (Developer Hub › API names, module `Service_Agreements`) and match FIELD_DICTIONARY §13 / §6.
- **Approval Status not Read Only** for non-Admin profiles: Zoho blocks the permission change on a required field (Observed: Save greyed out). Blueprint keeps it from normal edit after create; see Q7 for create.
- **Deals layout rule not created** — an identical rule from M-01 already exists (Q9).
- **Agreement No + Owner** stay in Zoho's default top section "Service Agreements Information" (primary field section), above Agreement Info.

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note |
|---|---|---|
| P-1 Create, Weekly | PASS | `SA-0001` (Account Test M03 Account 1): Approval Status Draft, Contract Status empty, On-Demand hidden. Saved with Fee Frequency empty (→ F1) and End Date = Start Date (→ Phase B) |
| P-2 Visit Frequency → On-demand | PASS | On-Demand section shown on `SA-0001` |
| P-3 Submit → Approve | PASS (as Administrator) | `SA-0001` → Approved. Approve button showed for Admin (not Commercial Manager role). Run as a Commercial Manager user: NOT RUN (no such user / profile has no Edit — Q4) |
| P-4 Deals Renewal section | PASS | `TEST G07 Deal 14`: Is Renewal empty → Renewal hidden; ticked → Renewal shown with Previous Agreement |
| G10-T1 … T4 | NOT RUN | Phase C (Books / G-04) |
| G10-T5 Extra Visit Rate | NOT RUN | Phase B (Q5 / Q6) |

## Fixes applied
- **F1** Fee Frequency + Visit Frequency → Required (FIELD_DICTIONARY §13). `SA-0001` still has Fee Frequency empty (created before F1); Zoho asks for it on the next Edit.
- **F2** Connected To → Unused (Remove Field, not deleted). Zoho warning (Observed): "you cannot create a connected record for this module".

## Observed while building (for the team)
- Marking a field Required shows: "Read/Write permissions will be given to all the profiles with access to this module" — Required and Read Only cannot be combined (also why Approval Status could not be Read Only, Q7).

## Remaining work — what blocks it
### Phase B — Deluge, no Books · blocked only by Eid's answers Q5 + Q6
| Part | Blocked by |
|---|---|
| `agr_validate_agreement` (validation on Save): End_Date > Start_Date; Contract_Document required when `Deal.Opportunity_Type` = Tender (a layout rule cannot read a lookup's field) | **Q6** (function name) |
| `agr_set_extra_visit_rate` + workflow `WF_Service_Agreements_Create_ExtraVisitRate` (on Create, only when empty): monthly fee (Annual ÷ 12) ÷ (visits per week × 52 ÷ 12); 3x/Week = 3, 2x/Week = 2, Weekly = 1, On-demand → empty | **Q6** (name) |
| Same function — **Daily** = working days per week from org business hours | **Q5** (no shared function returns it; own API read via `conn_crm` or a shared helper from Ammar) |
| Test G10-T5 (13,000 monthly, 3x/Week → 1,000) | Q5 + Q6 |
Can start right after Eid answers Q6 (all parts except Daily); Daily after Q5.

### Phase C — blocked by Books setup (Eid) and G-04
| Part | Blocked by | Who |
|---|---|---|
| `agr_create_draft(quote_lines)` — Agreement from recurring Quote lines | **G-04** (`ord_create_sales_order`), which waits for G-02 (Books) + G-03 (M-12 Marwan, A-08 Ammar) | Gad, after Books / Marwan / Ammar |
| First step: confirm Books recurring-invoice API (create / stop) and report | **Books setup**: `{{CONN_BOOKS}}`, `{{BOOKS_ORG_ID}}` | Eid |
| Date workflows: Start_Date → Contract_Status Active + create Books recurring invoice (store `Books_Recurring_ID`); End_Date → Expired + stop recurring | Books setup + recurring API check | Eid, then Gad |
| `BTN_Service_Agreements_EndAgreement` → `agr_end(agreement, effective_end_date, reason)`: future date → End_Date; today → Terminated + stop recurring; log via `shr_gov_log_event` | Books (stop recurring). Closing an open Renewal Deal → Closed Lost needs Renewal Deals (**G-11**) | Eid (Books), Gad (G-11) |
| Tests G10-T1 … T4 | Books | Eid |

## Questions / blockers
1. **Books_Sync_Status** built (dictionary §13) although UX_LAYOUT_STANDARD lists only Books Recurring ID in System Info — OK?
2. **Currency + Exchange Rate** kept in System Info (like G-07 D11) — OK?
3. **Blueprint:** Submit owner = Record Owner (Draft) OK? Add Reject → Draft? (task lists none, not built)
4. **Create / Edit** on Service Agreements: which profiles? Today all non-Admin = View only. Not Verified: a Commercial Manager without Edit may not be able to run Approve.
5. **Daily = working days per week** for Extra Visit Rate: read `GET /crm/v6/settings/business_hours` via `conn_crm` in the G-10 function, or a shared helper from Ammar?
6. **Function names** for Phase B: `agr_validate_agreement` (End > Start; Contract Document when Deal Opportunity Type = Tender) and `agr_set_extra_visit_rate` — OK?
7. **Approval Status on create:** cannot be Read Only while Required. A user with Create could pick Approved on the create form and skip the approval (Not Verified — today no non-Admin profile can Create). Option: untick Required (default Draft stays) and set Read Only — deviation from §13 Req, needs your OK.
8. **Related list title** for `Previous_Agreement` on Service Agreements = "Deal". Change to a clearer title (e.g. "Deals")?
9. **Deals rule `Show renewal section`** already built by Marwan 2026-11-02, although M-01 report says it was moved to G-10. Reused, not duplicated — OK to own it in G-10?
10. **`Penalty` vs `Penalty_Percent`:** keep CRM's `Penalty`, or should I edit the API name to `Penalty_Percent` (custom field, no data, nothing reads it yet)?
11. **PR:** G-10 Phase A is in **PR #61** together with G-07. HOW_WE_WORK step 8 says to open a PR before the next task, but PR #61 (G-07) was still open when G-10 started, and there is one branch (`gad`). This report stays separate (G-10 files only: `gad/reports/G-10_report.md`, `gad/reports/G-10_prep_plan.md`, the G-10 row on TASK_BOARD). Merge PR #61 for both tasks, or should I split it?

## Placeholders still open
- `{{CONN_BOOKS}}`, `{{BOOKS_ORG_ID}}` (Phase C)
- Books recurring invoice API — Not Verified (Phase C first step)
