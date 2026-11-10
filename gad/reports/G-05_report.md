# Report — G-05 — PO cycle + SO cycle
Developer: Gad · Date: 2026-11-09, rework 2026-11-10 · Status: **Review** (G05-T1 + G05-T2 PASS; rework fixes 1–6 done and tested; every click done by an Administrator — no users with the owner roles, Q-a)

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| PO Blueprint | blueprint | `BP_Purchase_Orders_Status` | Purchase Orders, layout Standard, field `Status`, no entry criteria. States Draft · Pending Approval · Approved (`Cancelled - Edited` not used → G-09). **Submit** Draft → Pending Approval, owner role Procurement (proposal → Q1), During `Payment_Terms` + `Due_Date` Mandatory. **Approve** Pending Approval → Approved, owner Managing Director/GM (FIELD_DICTIONARY §1). **Reject** Pending Approval → Draft, owner Managing Director/GM, During Notes Mandatory. After of all three = `ord_po_after_transition` (`po_id` = Purchase Order Id) |
| SO Blueprint | blueprint | `BP_Sales_Orders_Status` | Sales Orders, layout Standard, field `Status`, no entry criteria. States Waiting for POs · Draft · Pending Sales Manager · Pending Accountant · Confirmed. **POs Approved** Waiting for POs → Draft, owner role Accountant (→ Q-b), no After — run only by `ord_release_so_if_pos_approved`. **Submit** Draft → Pending Sales Manager, owner Record Owner (→ Q2). **Sales Manager Approve** → Pending Accountant / **Sales Manager Reject** → Draft (Notes Mandatory), owner Sales Manager. **Accountant Approve** → Confirmed / **Accountant Reject** → Draft (Notes Mandatory), owner Accountant (FIELD_DICTIONARY §1). After = `ord_so_after_transition` (`so_id` = Sales Orders.Sales Order Id picked with `#`; `step` typed: `Submit` / `SM_Approve` / `SM_Reject` / `Confirm` / `Acc_Reject`). Transition names = proposal (→ Q3) |
| Release SO | function (standalone, `String so_id` → text) | `ord_release_so_if_pos_approved` | `src/deluge/ord_release_so_if_pos_approved.dg` — TESTED. SO Waiting for POs + every PO of the SO Approved (`Cancelled - Edited` ignored) → `shr_bp_transition("Sales_Orders", so_id, "POs Approved", {})` (logs `BP_Transition`). Returns RELEASED / WAITING / SKIP / error text |
| PO After | function (automation, `Int po_id`) | `ord_po_after_transition` | `src/deluge/ord_po_after_transition.dg` — TESTED. Governance_Log `PO_Submit` / `PO_Approve` / `PO_Reject`; after Approve → `ord_release_so_if_pos_approved`; a release result other than RELEASED / WAITING / SKIP → Governance_Log `SO_Release_Failed` with the text |
| SO After | function (automation, `Int so_id`, `String step`) | `ord_so_after_transition` | `src/deluge/ord_so_after_transition.dg` — TESTED. Governance_Log `SO_Submit` / `SO_SM_Approve` / `SO_SM_Reject` / `SO_Confirmed` / `SO_Accountant_Reject` |
| No-PO release | change in the G-04 function | `ord_create_sales_order` step 8b | TESTED 2026-11-10 (QT-2026-0053-V1 → SO 7668347000001323004 Draft at once). SO without Goods lines → `ord_release_so_if_pos_approved(so_id)` right after create |
| Vendor guard (rework fix 4) | in `ord_release_so_if_pos_approved` | — | TESTED 2026-11-10. Vendors of the Source Quote's One-time Goods lines without a (not cancelled) PO on the SO → `WAITING: missing PO for <vendor>`; SO without Source_Quote → no vendor check |
| Record Locking (rework fix 3) | Record Locking Configuration (Sales Orders) | rule `SO Waiting for POs` | Automatically, Status is Waiting for POs, **All Profiles except Administrator**, Restricted Edit, Fields allowed Status (FIELD_DICTIONARY decision 2026-11-03 (6); P2b). **Breaks the release if `conn_crm` is moved to a non-Administrator user** |
| Config | — | — | No Cfg_Settings keys: Blueprint owners are set in the Blueprint (FIELD_DICTIONARY §1); `shr_get_setting` not needed |

**Cleanup list (for project/CLEANUP_LIST.md — Claude adds it):** functions `test_g05_probe_release`, `test_g05_after_probe`, `test_g05_check_release`, `test_g05_read_log` (files in `src/deluge/`); records `TEST G05 SO 2` (7668347000001238552), `TEST G05 PO 2`, `TEST G05 PO 3` (7668347000001238584), `TEST G05 Deal 2`, `BOM-0012`, quote `QT-2026-0053-V1` (7668347000001346001), its SO 7668347000001323004. Temporary transition `Probe Back` already removed; entry criteria removed from both Blueprints; the probe Record Locking rule is now the real rule `SO Waiting for POs`.

## Observed (2026-11-09)
- `conn_crm` user = Ahmed marwan, role Manager, profile **Administrator**.
- **Existing records enter a published Blueprint only after they are edited** (TEST G04 SO 1 / PO 1, QT-2026-0045-V1 SO + 3 POs: a Description edit). Records created in the UI enter at once (`TEST G05 SO 2`, `TEST G05 PO 2/3`). An SO created by `ord_create_sales_order` through API v6 — not checked (no-PO case NOT RUN).
- **P1** — the Blueprint API (`shr_bp_transition` via conn_crm) runs `POs Approved` although its owner (Accountant) is not the conn_crm user's role (Manager); Not Verified whether because of the Administrator profile. (Runs 1–4 invalid: transition first drawn reversed, record not yet in the Blueprint.)
- **P2** — Record Locking for All Profiles on Waiting for POs blocks the Blueprint API: `RECORD_LOCKED` → the SO could never be released. **P2b** — "All Profiles except Administrator" lets the API pass (conn_crm user = Administrator).
- **P3** — the After function runs when the transition is executed through the API, and a typed static argument value arrives.
- Every transition button is shown to an Administrator whatever the owner (Submit with owner Procurement, `POs Approved` with owner Accountant) → Q-a / Q-b.
- PO Submit: Payment Terms + Due Date shown as mandatory (red) in the transition form.
- **Deployment errors found and fixed during G05-T2:** (1) the org function `ord_release_so_if_pos_approved` contained the `ord_create_sales_order` code → after the last PO Approve the release returned `{"result":"ERROR","message":"Quote not found: <so id>"}` and the SO stayed Waiting (attempt 1, QT-2026-0045-V1); found through the new `SO_Release_Failed` row, re-pasted from the repo. (2) On Accountant Approve / Accountant Reject the `so_id` argument was saved as text (`Sales Orders - Sales Order Id`) instead of the field (`Sales Orders.Sales Order Id`) → those two steps logged nothing; re-mapped with `#`.
- Because of (1) and (2): SO `QT-2026-0045-V1` was released by running `ord_release_so_if_pos_approved` once in the editor, and it has no `SO_Confirmed` row; `TEST G04 SO 1` has no `SO_Accountant_Reject` / `SO_Confirmed` rows. Both left as they are.
- `TEST G04 SO 1` owner changed by hand to Mohamed Gad during the probes (was Ahmed marwan, G-04).

## Rework 2026-11-10 (gad/reviews/G-05_review-2026-11-09.md) — done, all six fixes
- Fix 5 (Q-d, no-PO SO): `TEST G05 Deal 2` (TEST G04 Account 2, Telecom & Cabling Infrastructure, ITSM; Customer Analysis + Competitor Info filled — Ready for Quotation refuses without them) → `BOM-0012` (1 line `TEST G04 Service 1` Qty 1, Vendor Quote A 100, Completed) → Create Quote → **`QT-2026-0053-V1`** (id 7668347000001346001, line Service / One-time, Selling 140, Payment Terms 100% Advance) → Submit → Approved → Send to Customer → Signed Quote + file → Accept → **Create Sales Order: "Sales Order ready (CREATED), Purchase Orders: 0"** → SO **7668347000001323004** (SO Number 7668347000001323006) **Current State Draft at once**, Submit shown, 1 line 140; Governance_Log `BP_Transition` 10:53:33 (POs Approved). → step 8b TESTED; **an SO created by `ord_create_sales_order` through API v6 enters the Blueprint on create** (Observed). Note (M-11, not G-05): the quote owner = Ahmed marwan (conn_crm user, quote made by the Kiosk function) → this SO owner = Ahmed marwan (G-04 fix 2 copies the quote owner).
- Fix 6: cleanup items listed below for project/CLEANUP_LIST.md (Claude adds them).
- Fix 1 (repo): `ord_release_so_if_pos_approved` + `ord_create_sales_order` step 8b headers → TESTED 2026-11-10.
- Fix 1: org headers of `ord_po_after_transition` / `ord_so_after_transition` = TESTED 2026-11-09; `ord_release_so_if_pos_approved` re-pasted with fix 4.
- Fix 2: View Function checked on every SO transition — one `ord_so_after_transition` each, `so_id` = `Sales Orders.Sales Order Id`, steps Submit / SM_Approve / SM_Reject / Confirm / Acc_Reject; `POs Approved` After empty.
- Fix 3: Record Locking (Sales Orders) — Automatically Enabled, rule `SO Waiting for POs` (Status is Waiting for POs), All Profiles except Administrator, Restricted Edit, Fields allowed Status. SO 7668347000001242047 (SO Number 7668347000001242055, Waiting for POs) shows "Record is locked for other profile users".
- Fix 4 test on SO 7668347000001242047: PO `- B` Related Sales Order cleared; PO `- A` (370) + `- TEST G04 Vendor C` (210) Submit (Due Date Nov 10, 2026) → Approve → Approved; SO stays **Waiting for POs** (Purchase Order 2); `ord_release_so_if_pos_approved("7668347000001242047")` → **`WAITING: missing PO for B`** (10:13 AM). PO `- B` re-linked to SO Number 7668347000001242055 → Submit → Approve → **SO Waiting for POs → Draft by itself** (10:22 AM, Purchase Order 3, Submit shown; lock gone with the state). One Submit click → Pending Sales Manager; Governance_Log on the SO: `BP_Transition` 10:22:04 + **one** `SO_Submit` 10:24:26 (fix 2 PASS).

## Deviations from the task
- none (proposals marked → Questions)

## Tests
| Test ID | Result | Note |
|---|---|---|
| P1 — API runs a transition whose owner is not the conn_crm user's role | PASS | `TEST G04 SO 1` Waiting for POs → Draft, 01:48 PM |
| P1 step 5 — transition button hidden from a normal user | NOT RUN | no non-Administrator user (→ Q-a) |
| P2 — Record Locking (All Profiles) vs API transition | FAIL | `RECORD_LOCKED` — this lock cannot be used |
| P2b — Record Locking (All Profiles except Administrator) vs API transition | PASS | 02:12 PM (→ Q5) |
| P3 — static argument + After on an API transition | PASS | Description `after_probe step=POs Approved at 2026-11-09 14:22:38` |
| PO cycle (Submit / Reject / Approve + logs) | PASS | `TEST G04 PO 1`: empty Payment Terms / Due Date refused, Pending Approval → Reject (note) → Draft → Submit → Approve → Approved; QT-2026-0045-V1 POs: `PO_Submit` + `PO_Approve` rows for A (15:49), B (15:50), C (15:51) |
| **G05-T1** One PO still Draft → SO stays Waiting | **PASS** | SO `QT-2026-0045-V1` (7668347000001241002): PO `- A` + `- B` Approved, `- TEST G04 Vendor C` Draft → SO **Waiting for POs**, no user button except `POs Approved` (Administrator view) |
| **G05-T2** All POs approved → SO Draft, submit works | **PASS** | After the fix (1): `TEST G05 PO 3` Approve → `TEST G05 SO 2` (PO 2 + PO 3 Approved) **Waiting for POs → Draft by itself** (`BP_Transition` 16:22:42), Submit shown. QT-2026-0045-V1 SO: released by one manual run of the fixed function (`RELEASED`, `BP_Transition` 16:26:26), then Submit → Sales Manager Approve → Accountant Approve → **Confirmed** |
| SO cycle + logs (incl. both Rejects) | PASS | After fix (2), `TEST G05 SO 2`: Submit → SM Approve → Accountant Reject (note) → Draft → Submit → SM Approve → Accountant Approve → Confirmed; Governance_Log `SO_Submit`, `SO_SM_Approve`, `SO_Accountant_Reject` 16:37:28, `SO_Confirmed` 16:37:44 (SM Reject + logs: `TEST G04 SO 1`, `SO_SM_Reject` 15:42:12) |
| No-PO SO → Draft at create (step 8b, rework fix 5) | PASS | 2026-11-10: `QT-2026-0053-V1` (Service only) → SO 7668347000001323004 Draft at once, `BP_Transition` 10:53:33 |
| Rework fix 4 — SO with a missing PO stays Waiting | PASS | 2026-11-10, SO 7668347000001242047: PO `- B` unlinked, A + C Approved → SO Waiting, function `WAITING: missing PO for B`; B re-linked + Approved → Draft by itself (10:22) |
| Rework fix 2 — one Submit → one `SO_Submit` row | PASS | same SO: `SO_Submit` 10:24:26 only (+ `BP_Transition` 10:22:04) |
| Rework fix 3 — Record Locking on Waiting for POs | PASS | SO 7668347000001242047 in Waiting shows "Record is locked for other profile users"; release by the API still works (fix 4 test) |

## Answers received (Claude — delegated, gad/reviews/G-05_review-2026-11-09.md)
Q1 Procurement ✓ · Q2 Record Owner ✓ · Q3 names ✓ · Q-a with Eid (not blocking) · Q-b keep owner Accountant ✓ · Q5 → option (b) Record Locking except Administrator (built, fix 3) · Q-c → vendor guard (built, fix 4) · Q-d → run the no-PO test (done, fix 5) · Q9 Books item type → G-06 ✓ · Q10 leave the log rows ✓.
Still open: **Q-a** (non-Administrator view — Eid).

## Questions / blockers (Eid) — original list (answered above)
1. **Q1 — PO Submit owner:** not in the sources (FIELD_DICTIONARY §1 has only the approver). Built with role **Procurement** (CRM_DESIGN_SPEC §8 "Procurement completes"). OK?
2. **Q2 — SO Submit owner:** not in the sources. Built with **Record Owner**. Note: SOs made by `ord_create_sales_order` are owned by the conn_crm user (Ahmed marwan, G-04 Q8) → Record Owner is not the sales rep until Q8 is decided.
3. **Q3 — transition names** (proposal): PO Submit / Approve / Reject; SO POs Approved / Submit / Sales Manager Approve / Sales Manager Reject / Accountant Approve / Accountant Reject. OK?
4. **Q-a:** I cannot check what a normal user sees — every user is Administrator. Can you check with a non-Administrator user, or approve a temporary profile change on one user (A-15 / M-05 precedent)? All approvals in the tests were clicked by an Administrator.
5. **Q-b (risk):** `POs Approved` (and every transition) is shown to Administrators whatever the owner → an Administrator can release an SO by hand before its POs are Approved. Owner now = Accountant. Which owner should it have so that only the function runs it (e.g. a role no real user holds)?
6. **Q5 — "Locked while Waiting for POs":** (a) Blueprint only — Status RO, no user transition in Waiting for POs, other fields editable (**built**, proposal); (b) + Record Locking "All Profiles except Administrator" (P2b PASS; Administrators can still edit; breaks if conn_crm moves to a non-Administrator user). All-profiles locking is not possible (P2). The probe Record Locking Configuration on Sales Orders remains with Manually = Enabled (Zoho needs one mode on) → keep or Delete?
7. **Q-c (risk, partial PO create):** if `ord_create_sales_order` could not create the PO of one vendor (`po_failed`), the SO has fewer POs than vendors and is released once the existing POs are Approved. Accept (the button message says "press the button again") or check the quote's vendors in `ord_release_so_if_pos_approved`?
8. **Q-d — no-PO case:** test step 8b with which quote (Accepted, One-time Service lines only)? Create one, or leave NOT RUN?
9. **Books item type** (from G-02 Q7, "check in G-05"): the Books push of POs happens at SO Confirmed = **G-06** (CRM_DESIGN_SPEC §8) — G-05 sends nothing to Books. Move the check to G-06?
10. **Governance_Log rows:** `QT-2026-0045-V1` SO has no `SO_Confirmed` row and `TEST G04 SO 1` no Accountant rows (deployment errors, fixed). Leave as they are (proposal) — no rows added by hand.

## Placeholders still open
- none
