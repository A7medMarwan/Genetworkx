# Report — G-03 — Accept + Create-SO gates
Developer: Gad · Date: 2026-11-08 · Status: **Review** (built in Zoho; G03-T1/T2/T3 PASS; Approve by a Commercial Manager user NOT RUN — no user in that role)

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| Credit_Override_Requests | custom module (Private) | `Credit_Override_Requests` | FIELD_DICTIONARY §11: `Name` (Auto-Number `COR-`, label Request No), `Quote` (Lookup Quotes, Req), `Account`, `Exposure_Amount`, `Outstanding_Balance`, `Credit_Limit`, `Reason` (Req), `Request_Status` (Draft · Pending Approval · Approved · Rejected, default Draft). API names checked in Setup → APIs. RO for every profile except Administrator: Account, Exposure_Amount, Outstanding_Balance, Credit_Limit, Request_Status. Profiles: View only (Create/Edit → Q4). Data sharing Private. Email / Secondary Email / Email Opt Out → Unused. Currency / Exchange Rate cannot be removed (Zoho multi-currency system fields) — kept |
| SO gates | function (standalone, `String quote_id` → JSON text) | `ord_check_so_gates` | Read only. Gates: Quote_Stage = Accepted; e-invoice (Requires_E_Invoice → Tax_Card_Number + Commercial_Registration_No); credit (Outstanding_Balance + Exposure ≤ Credit_Limit, Exposure = one-time Net_Total × (1 − Advance_Percent/100) from the quote's Cfg_Payment_Terms; Shared with Parent → parent's limit + parent & children outstanding); else Approved Credit_Override_Request for **this quote**. Returns result / reasons / credit_ok / override_id / snapshot / not_checked. Caller (G-04) logs a block. Standalone functions may only return string (Observed 2026-11-08) → callers use `.toMap()` |
| Snapshot | function (automation) + workflow (on create) | `cor_fill_snapshot` · `WF_COR_Create_Snapshot` | Fills Account, Exposure_Amount, Outstanding_Balance, Credit_Limit from `ord_check_so_gates` |
| Override Blueprint | Blueprint on Request_Status | `BP_Credit_Override_Requests` | Draft → `Submit` (Record Owner) → Pending Approval → `Approve` / `Reject` (role Commercial Manager; Reject: Notes mandatory). After of each → `cor_after_transition` |
| Override log | function (automation) | `cor_after_transition` | Governance_Log `Credit_Override_Submit` / `Credit_Override_Approve` / `Credit_Override_Reject` via `shr_gov_log_event` |
| Acceptance flag | function (automation) + workflow (Quotes, on edit, repeat, Quote Stage is Sent) | `qte_set_acceptance_flag` · `WF_Quotes_Edit_AcceptanceFlag` | Sets RO `Acceptance_Document_Uploaded` = true only when the acceptance is complete: type + file; Customer PO → PO No / Date / Amount / Basis + PO match within `PO_Amount_Tolerance_Type` / `_Value` (Amount → \|PO − total\| ≤ Value; Percent → ≤ Value % of total; total = Grand_Total if After Tax, else Grand_Total − Σ line Tax − header Tax, because Sub_Total includes line tax — G03-S1); Award Letter → Deal's Tender `Tender_Phase` = Awarded |
| Accept gate | Blueprint `BP_Quotes_Status` (M-12), transition `Accept` | Before criteria `Acceptance Document Uploaded IS true` | Same pattern as G-07 (validation rules do not run on transitions — Observed 2026-11-04). Nothing else changed in the Blueprint |
| Acceptance section | layout rules (Quotes, Standard) | `LRQuotesAcceptance` · `LRQuotesCustomerPO` | 1) Quote Stage is Sent / Accepted → show section Acceptance. 2) Acceptance Document Type is Customer PO → PO No, PO Date, PO Amount, PO Amount Basis mandatory. Two rules because a layout rule has one primary field |

Code in `src/deluge/`: `ord_check_so_gates.dg`, `cor_fill_snapshot.dg`, `cor_after_transition.dg`, `qte_set_acceptance_flag.dg` (TESTED 2026-11-08 except Approve / Reject / Award Letter / Percent tolerance / Shared with Parent paths).

## Deviations from the task
- **Tender performance bond gate not built** (task: "(G-08)"; G-08 Not Started, waits for the Creator .ds — DECISION_LOG C6). `ord_check_so_gates` returns it in `not_checked` with `// TODO G-08`.
- **`Request_Status` not Required in the layout** (FIELD_DICTIONARY §11 says Req): Zoho gives Read/Write to every profile when a field is made Required (message in the field properties), which would break RO. Default Draft + Blueprint keep it filled. → Q7.

## Tests
| Test ID | Result | Note |
|---|---|---|
| G03-T1 PO amount ≠ quote → Blocked | PASS | `TEST G03 Tax 1` (Sent, Grand Total 228, before tax 200): Customer PO, PO Amount 200, Basis After Tax → Acceptance Document Uploaded stays false, Accept not shown. Basis Before Tax → flag true. Accept shown only with the flag true: seen on `TEST G03 Tax 2` (Accepted after the flag) |
| G03-T2 100% Advance, limit 0 → Pass | PASS | `TEST G03 Tax 2` (id 7668347000001140166), Signed Quote → Accepted → `ord_check_so_gates` result OK, exposure 0.00, outstanding 0.00, limit 0.00 |
| G03-T3 Net 30, limit 0 → Blocked → override request | PASS (Approve NOT RUN) | `TEST G03 Tax 1` (id 7668347000001084004): BLOCKED, Credit reason "outstanding 0.00 + exposure 228.00 > credit limit 0.00". Override request created from the quote (now **COR-0003** after the prefix fix renumbered it) → snapshot filled (Account Test M03 Account 1, Exposure 228, Outstanding 0, Limit 0) → Submit → Pending Approval → Governance_Log `Credit_Override_Submit`. **Approve: NOT RUN — needs a Commercial Manager user (Eid)** |
| G03-S1 Sub_Total before tax? | Observed: **No** | `TEST G03 Tax 1`: Amount 200, line Tax 28, line Total 228 → Sub Total 228, header Tax 0, Grand Total 228 → Before Tax = Grand_Total − Σ line Tax − header Tax |
| G03-S2 function sets the flag on a locked Sent quote | Observed: **Yes** | T1: the flag changed on the locked Sent quote |
| G03-S3 v6 line keys | Observed | Line keys include `Tax`, `Line_Tax`, `Net_Total`, `Total`, `Total_After_Discount`, `Billing_Type`; Net_Total = 228 (after tax) |

Side effect seen (M-12 behaviour, not G-03): accepting `TEST G03 Tax 2` superseded `TEST G03 Tax 1` (same Deal `test1`, still Sent) — `Quote_Stage` Superseded, modified by the `conn_crm` user. COR-0003 now points to a Superseded quote (test only).

## Questions / blockers
1. **Exposure basis:** one-time total **after tax** (line Net_Total) or before tax? Code uses after tax because Books Outstanding_Balance includes tax.
2. **Shared with Parent exposure:** FIELD_DICTIONARY §4 says "parent + children outstanding + exposure". Code adds only **this quote's** exposure (no other open exposure is stored in CRM). OK?
3. **Acceptance_Document_Uploaded** is used as the single "acceptance complete" flag (file + PO match + Award). No extra field. OK?
4. **Credit_Override_Requests profiles:** who may Create? Proposal: the Sales profiles that own quotes; View for all; Delete OFF for non-Admin. Today: View only.
5. **Notify Commercial Manager on Submit:** not in the task, not built. Needed?
6. Tender performance bond → G-08.
7. Request_Status not Required (see Deviations). OK?
8. **Approve / Reject are shown to Mohamed Gad** (profile Administrator, not Commercial Manager) on COR-0003 — Not Verified why (Administrator profile or role hierarchy). Not pressed. Needs a real Commercial Manager user to test owner-only and the Approve path (`ord_check_so_gates` → credit_ok via override).

## Placeholders still open
- None (`conn_crm` is the existing connection, used as in M-12).

## Follow-up after Ready (review `gad/reviews/G-03_review-2026-11-08.md`, Eid 2026-11-08)
| # | Item | Status |
|---|---|---|
| F1 | Report: T3 record is **COR-0003** (renumbered by the prefix fix), not COR-0002 | Done |
| F2 | Credit_Override_Requests profiles (Eid Q4): Sales Representative + Sales Manager (the Sales profiles that own quotes) → Create + Edit; all profiles View; Delete OFF for every non-Admin profile | Done 2026-11-08: **Sales Representative** = View, Create, Edit · **Sales Manager** = View, Create, Edit (Delete unticked on both). Other 9 non-Admin profiles stay View only |
| F3 | Export OFF (rule 2026-11-02) for Credit_Override_Requests **and** Service_Agreements on every non-Admin profile (Standard had Export ON — Observed by Claude) | Done 2026-11-08: Profiles → Import/Export → Export list, both modules unticked on the 11 non-Admin profiles (Standard, Sales Representative, Managing Director/GM, Commercial Manager, Sales Manager, Pre-Sales Engineer, Operations Manager, Field Technical Engineer, Accountant, Procurement, Customer Service) |
| F4 | Approve / Reject by a real Commercial_Manager user (owner-only + `ord_check_so_gates` → OK via override) | When users exist |

**Question (seen while doing F3, not G-03's to change):** the **Sales Manager** profile has the Export toggle ON with 36 modules ticked, including Leads, Contacts, Accounts, Deals, Governance Log, Integration Log and the Cfg_ modules. A-02 says "Export off for Leads, Contacts, Accounts, Deals on all 10 new profiles". Not changed here (A-02 = Ammar). Eid / Ammar: check the Export list on all non-Admin profiles?

## Cleanup (TEST records)
- Quotes `TEST G03 Tax 1` (7668347000001084004), `TEST G03 Tax 2` (7668347000001140166); Credit_Override_Requests COR-0003.
