# Report — M-12 — Approval matrix + Quote Blueprint
Developer: Marwan · Date: 2026-11-05 · Status: In Progress

## First step (Clarification): Blueprint criteria on a custom field
**Observed 2026-11-05:** in `BP_Quotes_Status`, a transition's CRITERIA can use the custom field **Required Approver Role** with operators is / isn't / contains / is empty / is not empty… → the design "one Approve + one Reject per approver role, criteria Required_Approver_Role = role" is possible. Runtime behaviour checked in the tests below.

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| qte_evaluate_approval | function (automation, `Int quote_id`) | `qte_evaluate_approval` | Draft quotes only. Reads the quote with API v6 (custom line fields). Margin Reduction % = total discount (lines + quote) ÷ total standard markup amount; Effective Margin % = (selling − cost) ÷ cost. Cfg_Approval_Matrix (Active): reduction row of the Deal's Opportunity Type (From < x ≤ To, From 0 includes 0) and "Below Minimum Margin" row (Effective < Cfg_Markup_Rules.Minimum_Margin_Percent), the latter wins. Writes `Margin_Reduction_Percent`, `Effective_Margin_Percent`, `Required_Approver_Role`. Does **not** write `Quote_Stage` (Blueprint field — RECORD_IN_BLUEPRINT, A-16). Code: `src/deluge/qte_evaluate_approval.dg`. |

## Deviations from the task
- (none yet)

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| M12-T1 (calculation) | PASS | Quote QT-2026-0026-V2 (ITSM), 1 line List Price 100, Markup 40 %, Qty 1. Discount 0 → Reduction 0, Effective 40, role empty. Discount 8 → Reduction 20, Effective 32, role empty (20 is inside 0–20). Transition to Approved: see Blueprint tests. |
| M12-T2 (calculation) | PASS | Same quote, Discount 10 → Reduction 25, Effective 30, Required Approver Role = Sales_Manager. Transition to Pending: see Blueprint tests. |
| M12-T3 | NOT RUN | |

## Questions / blockers
- (none yet)

## Placeholders still open
- (none)
