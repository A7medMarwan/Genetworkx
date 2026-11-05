# G-10 — Prep plan (parts not blocked by Books / G-04)
Developer: Gad · Date: 2026-11-05 · Status: **Phase A in progress — Eid OK 2026-11-05** to build the parts not blocked by Books / G-04 (Q7 answered; Q1–Q6 still open)

Sources: `tasks/G-10.md`, `shared/FIELD_DICTIONARY.md` §0, §1, §6, §13 (wins), `shared/UX_LAYOUT_STANDARD.md` §Service Agreements, `shared/CRM_DESIGN_SPEC.md` §10, `shared/NAMING_STANDARD.md`.
Everything below uses only things already **Ready**: Accounts / Deals (M-01), Global Sets `Services_Provided`, `Visit_Frequency`, `Fee_Frequency` (A-03), role `Commercial_Manager` + 10 non-Admin profiles (A-02), `shr_gov_log_event` (A-05).

## Split
| Part | Phase | Blocked by |
|---|---|---|
| Module, fields, sections, permissions, data sharing | **A — build now (no code)** | — |
| Layout rule On-Demand | **A** | — |
| Blueprint `Approval_Status` (Draft → Pending Approval → Approved) | **A** | — (Q3 / Q4 below) |
| Deals: `Previous_Agreement` lookup + layout rule Renewal | **A** | — |
| End > Start check, Contract Document required for Tender, Extra Visit Rate default | **B — Deluge, no Books** | Q5 / Q6 below |
| `agr_create_draft(quote_lines)` | C | G-04 |
| Date workflows Start → Active / End → Expired + Books recurring create/stop | C | Books (`{{CONN_BOOKS}}`, recurring API Not Verified) |
| `BTN_Service_Agreements_EndAgreement` → `agr_end` | C | Books (stop recurring); Renewal Deal part = G-11 |
| Tests G10-T1…T4 | C | Books |
| Test G10-T5 (Extra Visit Rate) | B | — |

## Phase A — steps in the Zoho UI
### A1. Module
Setup › Customization › Modules and Fields › **+ New Module**. Label `Service Agreements`, singular `Service Agreement`. Expected API name `Service_Agreements` — if CRM gives another, keep it and report.
Primary field: convert "Service Agreement Name" → label **Agreement No**, type **Auto-Number**, prefix `SA-`, start `0001` (same as G-12 `ST-0001`, M-05 `BOM-0001`).

### A2. Sections + fields (order = UX_LAYOUT_STANDARD; fields = FIELD_DICTIONARY §13)
| # | Section | Label | API | Type | Settings |
|---|---|---|---|---|---|
| 1 | Agreement Info | Account | `Account` | Lookup → Accounts | Mandatory |
| | | Deal | `Deal` | Lookup → Deals | |
| | | Services Provided | `Services_Provided` | Pick List — Global Set `Services_Provided` | Mandatory |
| | | Contract Status | `Contract_Status` | Pick List: Active, Expired, Under Renewal, Terminated | Default -None- (empty until Active); RO |
| | | Approval Status | `Approval_Status` | Pick List: Draft, Pending Approval, Approved | Mandatory; default Draft; RO |
| 2 | Period & Fees | Start Date | `Start_Date` | Date | Mandatory |
| | | End Date | `End_Date` | Date | Mandatory (End > Start → Phase B) |
| | | Fee Amount | `Fee_Amount` | Currency | Mandatory |
| | | Fee Frequency | `Fee_Frequency` | Pick List — Global Set `Fee_Frequency` | Mandatory |
| | | Extra Visit Rate | `Extra_Visit_Rate` | Currency | default → Phase B |
| 3 | Service Delivery | Visit Frequency | `Visit_Frequency` | Pick List — Global Set `Visit_Frequency` | Mandatory |
| | | Technician 1 | `Technician_1` | User | |
| | | Technician 2 | `Technician_2` | User | |
| 4 | On-Demand | Prepaid Visits | `Prepaid_Visits` | Integer | |
| | | Allow On Credit | `Allow_On_Credit` | Checkbox | |
| 5 | Contract | Contract Document | `Contract_Document` | File Upload | required for Tender → Phase B |
| | | Penalty % | `Penalty_Percent` | Percent | |
| | | Liability Cap | `Liability_Cap` | Currency | |
| 6 | System Info (last) | Books Recurring ID | `Books_Recurring_ID` | Single Line, 30 | RO |
| | | Books Sync Status | `Books_Sync_Status` | Pick List: Pending, Synced, Partial, Failed | RO (see Q1) |
| | | Currency / Exchange Rate | Zoho default | — | Keep (currency fields need them — same as G-07 D11, see Q2) |
| | | Owner, Created By, Modified By | Zoho default | — | |

- Email, Secondary Email, Email Opt Out, Image and any other default field not listed → **Unused** (never deleted).
- Help text on fields with a rule: End Date ("Must be after Start Date"), Contract Document ("Required when the Deal is a Tender"), Extra Visit Rate ("Default = monthly fee ÷ visits per month — you can edit it"), Prepaid Visits / Allow On Credit ("On-demand agreements only").
- After saving the layout, read back every API name and write it in the report.

### A3. Field permissions (RO)
On the 10 non-Administrator profiles: `Contract_Status`, `Approval_Status`, `Books_Recurring_ID`, `Books_Sync_Status` → Read Only.

### A4. Profiles + data sharing
- Delete **OFF** on the 10 non-Administrator profiles (FIELD_DICTIONARY §0).
- View for all. Create / Edit: **task does not say who** → Q4.
- Data Sharing: `Service_Agreements` = **Private**.

### A5. Layout rule `On-Demand`
Service Agreements › Standard layout › Layout Rules: `Visit Frequency` IS `On-demand` → Show Section **On-Demand**.

### A6. Blueprint `BP_Service_Agreements_Approval_Status`
Module Service Agreements, layout Standard, field `Approval_Status`.
| Transition | From → To | Owner | During / After |
|---|---|---|---|
| Submit | Draft → Pending Approval | Record Owner (Draft, same as other modules — Q3) | — |
| Approve | Pending Approval → Approved | Role **Commercial_Manager** (FIELD_DICTIONARY §1) | — |
No Reject transition and no other After action: the task does not list them (Q3).
Note (from G-07): a record inside a Blueprint refuses an API update of the Blueprint field — later functions must not write `Approval_Status` directly.

### A7. Deals (FIELD_DICTIONARY §6, moved from M-01)
- Deals › Standard layout › section **Renewal**: add `Previous_Agreement` = Lookup → Service_Agreements (label "Previous Agreement").
- Layout rule on Deals: `Is_Renewal` IS true → Show Section **Renewal**.
- Touch nothing else on Deals.

### Phase A checks (self-test, no Books)
| Check | Steps | Expected |
|---|---|---|
| P-1 | Create agreement `TEST G10 1` (Visit Frequency Weekly) | Saved, `SA-0001`, Approval Status Draft, Contract Status empty, On-Demand hidden |
| P-2 | Change Visit Frequency → On-demand | On-Demand section shows |
| P-3 | Submit → Approve (as Admin; Commercial Manager user when one exists) | Draft → Pending Approval → Approved |
| P-4 | Deal with Is Renewal ticked / not ticked | Renewal section shown / hidden; Previous Agreement can pick `TEST G10 1` |

## Phase B — Deluge, no Books (after Q5 / Q6)
| Function (proposed name — Q6) | Kind | Does |
|---|---|---|
| `agr_validate_agreement` | validation rule function on Save | End_Date > Start_Date; Contract_Document required when `Deal.Opportunity_Type` = Tender (layout rules cannot read a lookup's field) |
| `agr_set_extra_visit_rate` | automation, workflow `WF_Service_Agreements_Create_ExtraVisitRate` (on Create) | Only when Extra_Visit_Rate is empty: monthly fee (Annual ÷ 12) ÷ (visits per week × 52 ÷ 12); 3x/Week = 3, 2x/Week = 2, Weekly = 1, Daily = working days per week from org business hours; On-demand → empty. Writes only once (no re-trigger). G10-T5: 13,000 monthly, 3x/Week → 1,000 |
Saved to `src/deluge/` with header `// UNTESTED` until run.

## Questions for Eid (to send with the G-07 report)
1. **Books_Sync_Status:** FIELD_DICTIONARY §13 has it, UX_LAYOUT_STANDARD System Info lists only Books Recurring ID. I follow the dictionary (build both). OK?
2. **Currency + Exchange Rate:** keep them in System Info like Tenders (G-07 D11), since Fee Amount / Extra Visit Rate / Liability Cap are currency?
3. **Blueprint:** Submit owner = Record Owner (Draft)? No Reject transition because the task lists none — or add Reject → Draft like the PO/SO Blueprints?
4. **Create/Edit on Service Agreements:** which of the 10 profiles get Create / Edit? (Task and dictionary do not say; until answered all stay View only.)
5. **Daily = working days per week:** no shared function returns this (`shr_bh_add_hours` reads the same endpoint). Can `agr_set_extra_visit_rate` read `GET /crm/v6/settings/business_hours` via `conn_crm` itself, or should Ammar add a shared helper?
6. **Function names** `agr_validate_agreement` / `agr_set_extra_visit_rate` (NAMING_STANDARD `agr_` prefix) — OK?
7. **Start G-10 Phase A + B now** (no Books / no `agr_create_draft`), with G-04 still Not Started?
