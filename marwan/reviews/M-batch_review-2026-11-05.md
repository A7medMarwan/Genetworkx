# M-05 / M-07 / M-08 / M-09 / M-10 / M-11 — Review (Claude, 2026-11-05 12:40) — PR #64 stays open
**Process:** PR #64 bundles 6 tasks. HOW_WE_WORK step 8 = **one PR per task** (reminder 2026-11-04). Split it: one PR per task from your branch (cherry-pick or one branch state per PR, in order M-05 → M-07 → M-08 → M-09 → M-10 → M-11). M-07 can be Verified as soon as it has its own PR.

## M-07 — checks PASS (Observed)
BP_BoMs_Status: Submit (Record Owner), Approve/Reject (Managing Director/GM, Reject needs Status Reason), Cancel (Owner, reason); After = bom_after_transition. Record Locking Pending Approval/Completed/Cancelled. BOM-0003 Completed 2650, BOM-0004 Draft, BOM-0001 Cancelled; Governance_Log BoM_Submit/Approve/Reject/Cancel.
1. Owner-email test → **NOT RUN** (shr_notify stub, M-04 precedent), not FAIL.
2. Org header of bom_after_transition says UNTESTED → paste the repo header.
3. Still owed when users exist: non-Admin lock test, Approve/Reject by a real GM user.

## M-05 — Rework
1. **Export is ON on BoMs for Procurement** (Observed). Rule 2026-11-02: Export OFF on every non-Admin profile → turn it off, check all 10 non-Admin profiles for BoMs (and CustomModule18 on Procurement).
2. Real share test (a)(b)(c) waits for Eid's temporary profile change.

## M-08 — spike result checked
BOM-0005 has 100 rows (Observed); bom_import_csv_spike = repo. Option choice = Eid.
1. Report: BOM-0005 and BOM-0002 are now **Cancelled** (09:08/09:09) — write it.
2. The spike removed the 25-row limit on BoM_Items (M-05 config) — write it under Deviations; Eid decides the cap with the option.
3. List bom_import_csv_spike + BOM-0005 for the cleanup task.

## M-09 — Rework
1. `dl_ready_for_quotation` counts a **Supplementary** Completed BoM (BOM-0003) as "≥1 Completed BoM" (Governance_Log 09:09 / 11:11, only BOM-0003 was Completed). Count **Standard** Completed BoMs only; re-run T1.
2. `dl_back_to_bom` checks `Quote_Stage == "Accepted"` — the stored value of label "Accepted" is `Closed Won` (see M-10 #1). Fix after M-10 #1, then run **T2 now** (set one TEST quote to Accepted by hand) — it does not need M-12.
3. Org headers UNTESTED → repo headers.

## M-10 — Rework
1. **Quote_Stage** (Observed): Zoho defaults were relabelled, not replaced → stored value ≠ label (Negotiation=Sent, Delivered=Approved, On Hold=Pending Approval, Confirmed=Negotiated, Closed Won=Accepted, **Closed Lost=Edited**, Closed Lost1=Closed Lost). `dl_mark_as_lost` (M-02, Ready) writes "Closed Lost" → shows **Edited**. Fix (Claude — delegated, no delete): every value's stored value = label, order = FIELD_DICTIONARY §7; relabelled defaults → Unused (do not delete). Read back with getPickListValues and put the stored/label table in the report. Re-check dl_mark_as_lost and bom_validate_create.
2. Negotiation_Reason: one value `Delivery Time` (dictionary), not `Delivery` + `Time`.
3. Text lengths: Quote_Base_No 20, Required_Approver_Role 60, PO_No 50.
4. Report says "8 new values added, defaults Unused" — not what the org shows. Write what is built.

## M-11 — Rework (core behaviour Observed: QT-2026-0026-V1/V2/V3, Kiosk "Create Quote" v2, button)
1. Re-run T2 on a fresh quote (V2 lines were edited later) and keep it unedited.
2. Kiosk v2 (11:51) was saved after the last end-to-end run (V3 11:50) → run once end to end.
3. Kiosk refusal shows no message — add the function's error text to the Kiosk result screen (Claude — delegated, UX).

## Seen in the org without a PR
`qte_evaluate_approval` (12:06) and `qte_after_transition` (12:17) = M-12. Allowed (own chain), but M-12 builds on M-10/M-11 which are Rework → expect redo.
