# M-10 + M-12 follow-up — Review (Claude, 2026-11-08 11:00 Cairo) — both Verified
PR #84 holds two tasks (one branch) — reviewed separately. Reminder: open the PR as soon as a task is in Review, before starting the next one.

## M-10 — Verified
Quotes fields API (Observed): Negotiation_Reason = Price · Payment Terms · Delivery Time · Scope · Other (stored = label, matches FIELD_DICTIONARY §7). `OLD Delivery` (stored Delivery) and `Time` are **Unused** — so the open point in your report is now Observed. Quote_Stage still stored = label.

## M-12 follow-up F1–F3 — Verified
- Org code of `qte_evaluate_approval` = repo (F1 `reduction > From && reduction <= To`; F2 type row first, then empty row).
- Cfg_Approval_Matrix: new row Below Minimum Margin · Tender · Commercial_Manager · Active (Observed).
- `TEST M12 F Tender`: Reduction 75, Effective 10, Required_Approver_Role Commercial_Manager, Quote_Stage Pending Approval; Governance_Log Quote_Submit 10:33 "approval by Commercial_Manager" (Observed).
- `TEST M12 F ITSM`: 25.3 / 29.88 / Sales_Manager (Observed).
- Report accuracy: test (d) says Deal `TEST M09 Deal 2`; in the org the ITSM quote is on Deal **`TEST M12 F ITSM`**. Correct the report line in your next PR and add that Deal to the test-records list.

Follow-ups when users exist: Approve CM / Reject CM by a real Commercial_Manager user.
`qte_check_quote_stage_values` + `qte_check_picklist_values` → project/CLEANUP_LIST.md (check helpers).
