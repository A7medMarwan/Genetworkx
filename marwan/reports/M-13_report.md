# Report — M-13 — Negotiate clone + Supplementary BoM
Developer: Marwan · Date: 2026-11-08 · Status: In Progress (draft)

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| Negotiate (During) | blueprint transition (BP_Quotes_Status, Sent → Negotiated) | `Negotiate` | Negotiation Reason + Customer Feedback mandatory. After: `qte_after_transition`. |
| qte_create_negotiation_clone | function (standalone, `string quote_id`) | `qte_create_negotiation_clone` | Reads the parent via API v6; creates the Draft clone via `POST /crm/v6/Quotes`: Subject `<parent subject>-Clone-V<n>` (n = children of the parent + 1), Parent_Quote, Deal / Account / Contact / Payment Terms, Quote_Base_No, Version_No (same as parent), quote Discount, every line with its custom fields. Not copied: Acceptance_*, PO_*, Required_Approver_Role, Negotiation_Reason / Customer_Feedback (stay on the parent); Quote_Stage = Draft. Code: `src/deluge/qte_create_negotiation_clone.dg`. |
| qte_after_transition | function (automation) — changed | `qte_after_transition` | New branch Negotiated → `qte_create_negotiation_clone` + Governance_Log `Quote_Negotiate` ("<subject> (<reason>) -> OK: <clone>"). Parent stays Negotiated, locked by the M-12 Record Locking rule. |

## Tests
| Test ID | Result | Note |
|---|---|---|
| M13-T1 | PASS | `QT-2026-0040-V4` (TEST M09 Deal 2): Submit → Send to Customer → Negotiate (Price, "test") → V4 Negotiated + locked; `QT-2026-0040-V4-Clone-V1` Draft: same lines and line fields, Parent Quote = V4, Negotiation / Acceptance / PO empty, Quote Base No QT-2026-0040, Version 4, margin fields calculated, Submit shown (in the Blueprint). Governance_Log `Quote_Negotiate` "QT-2026-0040-V4 (Price) -> OK: QT-2026-0040-V4-Clone-V1". |
| First try | Observed | `QT-2026-0040-V3` negotiated before the new `qte_after_transition` was pasted in the org → V3 Negotiated **without a clone** (left as test record). |

## Questions / blockers
1. The reverse related list of Parent_Quote on Quotes is labelled "Parent Quote" (Zoho default) but lists the **clones** — rename it to "Negotiation Clones"?

## Test records (not deleted)
`QT-2026-0040-V3` (Negotiated, no clone), `QT-2026-0040-V4` (Negotiated), `QT-2026-0040-V4-Clone-V1` (Draft).

## Placeholders still open
- (none)
