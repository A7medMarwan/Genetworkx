# Report — M-12 — Approval matrix + Quote Blueprint
Developer: Marwan · Date: 2026-11-05 · Status: Review

## First step (Clarification): Blueprint criteria on a custom field
**Observed 2026-11-05:** a `BP_Quotes_Status` transition's CRITERIA can use the custom field **Required Approver Role** (is / isn't / contains / is empty / is not empty …), and it works at run time (T1 / T2 below: only the matching transition is shown).

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| qte_evaluate_approval | function (automation, `Int quote_id`) | `qte_evaluate_approval` | Draft quotes only. Reads the quote with API v6 (custom line fields). Margin Reduction % = total discount (lines + quote) ÷ total standard markup amount (List Price × Markup % × Qty); Effective Margin % = (selling − cost) ÷ cost. Cfg_Approval_Matrix (Active): reduction row of the Deal's Opportunity Type (From < x ≤ To, From 0 includes 0) and "Below Minimum Margin" row (Effective < Cfg_Markup_Rules.Minimum_Margin_Percent, matched on Business Line + Opportunity Type), the latter wins. Writes `Margin_Reduction_Percent`, `Effective_Margin_Percent`, `Required_Approver_Role` (empty = no approval). Does **not** write `Quote_Stage` (Blueprint field — RECORD_IN_BLUEPRINT, A-16). Code: `src/deluge/qte_evaluate_approval.dg`. |
| WF_Quotes_Save_EvaluateApproval | workflow (Quotes, Create or Edit, repeat on edit, Quote Stage is Draft) | `WF_Quotes_Save_EvaluateApproval` | Function `qte_evaluate_approval`, quote_id = Quotes - Quote Id. |
| BP_Quotes_Status | blueprint (Quotes, Standard, Quote Stage) | `BP_Quotes_Status` | States Draft · Pending Approval · Approved · Sent · Accepted · Negotiated · Rejected · Superseded (Edited / Closed Lost not used here). |
| Transitions | blueprint transitions | `Submit` (Draft → Approved, Record Owner, criteria Required Approver Role is empty) · `Submit for Approval` (Draft → Pending Approval, Record Owner, is not empty) · `Approve SM` / `Reject SM` (Pending → Approved / Draft, role Sales Manager, criteria = Sales_Manager) · `Approve GM` / `Reject GM` (role Managing Director/GM, criteria = Managing_Director_GM) · `Send to Customer` (Approved → Sent) · `Accept` (Sent → Accepted) · `Negotiate` (Sent → Negotiated) · `Reject Quote` (Sent → Rejected) · `Supersede` (common: Draft / Pending / Approved / Sent → Superseded, owners users Ahmed marwan + GNetworkx = the `conn_crm` user, run by function only) | Reject SM / GM and Reject Quote: Notes mandatory (reason). After of every transition: `qte_after_transition`. "No send before Approved" = Send to Customer exists only from Approved. Accept gate logic = G-03, Negotiate = M-13, PDF / send = M-14. |
| qte_after_transition | function (automation, `Int quote_id`) | `qte_after_transition` | Acts on the new Quote_Stage: Pending Approval → `shr_notify(shr_role_emails(role))` + log `Quote_Submit`; Approved → notify owner + `Quote_Approve`; Draft (Reject) → notify owner + `Quote_Reject`; Accepted → every other open quote of the Deal (Draft / Pending / Approved / Sent) → `shr_bp_transition("Quotes", id, "Supersede", {})` + `Quote_Accept` (lists the results); Sent / Rejected → log. Code: `src/deluge/qte_after_transition.dg`. |
| Record Locking Configuration | module setting (Quotes) | — | Quote Status in Sent, Accepted, Negotiated, Rejected, Superseded, Edited, Closed Lost → Edit locked for all profiles except Administrator. Allowed fields: Quote Stage, Negotiation Reason, Customer Feedback, Acceptance Document Type, Acceptance Document, PO No, PO Date, PO Amount, PO Amount Basis (needed by Negotiate / Accept). |

## Deviations from the task
- **Quote_Stage is set by Blueprint transitions, not by `qte_evaluate_approval`:** Zoho refuses updateRecord on a Blueprint field (A-16). The function computes the role on every Draft save; two Draft transitions with criteria (role empty / not empty) send the quote to Approved or Pending Approval.
- **Supersede** is a common transition whose owners are the `conn_crm` user (Ahmed marwan) and GNetworkx; these two users also see the button.
- **Reject reason** = mandatory Notes in the transition (Quotes has no reason field in FIELD_DICTIONARY).

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| M12-T1 | PASS | `QT-2026-0026-V2` (ITSM), 1 line List Price 100, Markup 40 %, Qty 1. Discount 0 → Reduction 0, Effective 40, role empty. Discount 8 → Reduction 20, Effective 32, role empty → only **Submit** shown → Approved; Governance_Log `Quote_Approve`. |
| M12-T2 | PASS | Discount 10 → Reduction 25, Effective 30, role Sales_Manager → only **Submit for Approval** → Pending Approval; only **Approve SM / Reject SM** shown (GM transitions hidden by criteria); Governance_Log `Quote_Submit`. |
| M12-T3 | PASS | V2 and V3 Sent, V2 Accepted → V3 **Superseded** automatically (Supersede via `shr_bp_transition`). |
| Page refresh | Observed | After a save the Blueprint buttons still showed the previous transition until the page was refreshed; after refresh the correct one is shown. |
| V1 not superseded | Observed | `QT-2026-0026-V1` stayed Draft: it was created **before** the Blueprint was published and never edited after, so it is not in the Blueprint process (the transition is not available — A-16 NOT_AVAILABLE). Quotes created after the publish are in the process. |
| Emails (approver / owner) | NOT RUN | No Sales Manager user; `shr_notify` sender not verified yet (A-06). |
| Lock from Sent | NOT RUN | Configured; edit try by a non-Admin user not run. |
| Re-test after the Quote_Stage rework (M-10) | PASS | 2026-11-05, full chain on `TEST M09 Deal 2`: BOM-0008 Submit → Approve (Completed) → Ready for Quotation → Kiosk twice → `QT-2026-0040-V1` / `-V2` (List Price 110, Markup 40 %, Qty 1; markup amount 44). **T1:** V1 Discount 8 → Reduction 18.18, Effective 32.73, role empty → only Submit → Approved. **T2:** V2 Discount 10 → Reduction 22.73, Effective 30.91, role Sales_Manager → Submit for Approval → Pending Approval, only Approve SM / Reject SM shown → Approve SM → Approved. **T3:** V1 and V2 Send to Customer (Sent), V1 Accept → V1 Accepted, V2 Superseded automatically. Numbers differ from the task (20 % / 25 %) only because List Price is 110, not 100; each discount falls on the same side of the approval threshold as in the task. |

## Follow-up F1–F3 (marwan/reviews/M-12_followup-2026-11-05.md) — 2026-11-08
| # | Built | Notes |
|---|---|---|
| F1 | `qte_evaluate_approval`: Margin Reduction row match is now `reduction > From && reduction <= To` (exception for 0 % removed) | A 0 % reduction matches no row → no approval (Tender without discount no longer goes to the GM). |
| F2 | `qte_evaluate_approval`: Below Minimum Margin row of the Deal's Opportunity_Type first; else the row with empty Opportunity_Type | New Cfg_Approval_Matrix row: Below Minimum Margin · Tender · Commercial_Manager · Active. Cfg_Markup_Rules: Minimum_Margin_Percent was already 15 on every Tender row (Observed) — no change needed. |
| F3 | `BP_Quotes_Status`: **Approve CM** (Pending Approval → Approved) and **Reject CM** (Pending Approval → Draft), owner role Commercial_Manager, criteria Required_Approver_Role = Commercial_Manager, During / After as SM / GM | Republished. |

| Test | Result | Note |
|---|---|---|
| (a) Tender, discount 0 | PASS | `TEST M12 F Tender` (Deal `TEST M12 Tender Deal`, Tender, Managed IT Services & Outtasking), line Cable Qty 1 List 100 Markup 40: Reduction 0, Effective 40, role empty. |
| (b) Tender, discount > 0 | PASS | Discount 10 → Reduction 25, Effective 30, role Managing_Director_GM. |
| (c) Tender, effective < 15 % | PASS | Discount 30 → Reduction 75, Effective 10, role **Commercial_Manager** (wins over the GM reduction row). Submit for Approval → Pending Approval, only **Approve CM / Reject CM** (+ Supersede) shown. Left Pending (no Commercial_Manager user). |
| (d) ITSM 0 % and > 20 % | PASS | `TEST M12 F ITSM` (Deal **`TEST M12 F ITSM`**, ITSM — corrected per review 3), same line: discount 0 → 0 / 40 / empty; discount 10.12 → 25.3 / 29.88 / Sales_Manager — same as before. |
| Approve CM / Reject CM by a real user | NOT RUN | No Commercial_Manager user yet. |

Test records (not deleted, for the cleanup task): Deals `TEST M12 Tender Deal`, `TEST M12 F ITSM`; + the Tender record created for it automatically by `WF_Deals_Create_Tender` (G-07), quotes `TEST M12 F Tender`, `TEST M12 F ITSM` (manual quotes, not from BoMs).

## Questions / blockers
1. **Existing quotes created before the Blueprint** (test quotes only) are not in the process — OK, or move them in by an edit?
2. **`dl_mark_as_lost` (M-02) writes Quote_Stage with updateRecord** → refused now that Quotes are in a Blueprint. Moving it to `shr_bp_transition` is part of M-16 (`dl_close_open_quotes`) — a "Close Lost" transition will be needed then.
3. **Below-cost check on API / import (M-10 Q4):** not added here — add a server check at Submit?
4. **Tender with no discount:** the Tender row 0–100 starts at 0 and "From 0 includes 0" → even 0 % reduction needs the GM. Intended ("Tender any discount → GM")?
5. **Event type names** `Quote_Submit`, `Quote_Approve`, `Quote_Reject`, `Quote_Accept`, `Quote_Sent`, `Quote_Rejected` — OK?

## Test records (not deleted)
`QT-2026-0026-V1` (Draft, outside the Blueprint), `QT-2026-0026-V2` (Accepted), `QT-2026-0026-V3` (Superseded).

## Placeholders still open
- (none)
