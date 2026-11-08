# Report — M-13 — Negotiate clone + Supplementary BoM
Developer: Marwan · Date: 2026-11-08 · Status: Review (Q4 open: add lines from Standard BoMs on a clone)

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| Negotiate (During) | blueprint transition (BP_Quotes_Status, Sent → Negotiated) | `Negotiate` | Negotiation Reason + Customer Feedback mandatory. After: `qte_after_transition`. |
| qte_create_negotiation_clone | function (standalone, `string quote_id`) | `qte_create_negotiation_clone` | Reads the parent via API v6; creates the Draft clone via `POST /crm/v6/Quotes`: Subject `<parent subject>-Clone-V<n>` (n = children of the parent + 1), Parent_Quote, Deal / Account / Contact / Payment Terms, Quote_Base_No, Version_No (same as parent), quote Discount, every line with its custom fields. Not copied: Acceptance_*, PO_*, Required_Approver_Role, Negotiation_Reason / Customer_Feedback (stay on the parent); Quote_Stage = Draft. Code: `src/deluge/qte_create_negotiation_clone.dg`. |
| qte_after_transition | function (automation) — changed | `qte_after_transition` | New branch Negotiated → `qte_create_negotiation_clone` + Governance_Log `Quote_Negotiate` ("<subject> (<reason>) -> OK: <clone>"). Parent stays Negotiated, locked by the M-12 Record Locking rule. |
| qte_clone_guard | function (standalone, `string quote_id`) | `qte_clone_guard` | Server guard on every Draft save of a clone (called first by `qte_evaluate_approval`). Each clone line is matched to the parent line (Product + Source BoM): List_Price, Vendor, Vendor_Unit_Price changed → restored from the parent + Governance_Log `Clone_Guard`; Purchase_Qty = Quantity × (1 + Waste_Percent / 100), round 2 (as `bom_calculate`). `PUT /crm/v6/Quotes/{id}` with every line id and `"trigger": []` (no loop). Code: `src/deluge/qte_clone_guard.dg`. |
| qte_evaluate_approval | function (automation) — changed | `qte_evaluate_approval` | If Parent_Quote is set: `qte_clone_guard` first, then the quote is read again and the margins are calculated. |
| qte_validate_lines / _edit / _clone | Client Script — changed | (same 3 scripts) | Clone (Parent Quote set): each page line is compared with the parent line of the same Product + Source BoM → List Price / Vendor / Vendor Unit Price changed → save blocked; a line without Source BoM and not in the parent → "new lines cannot be added by hand". Page rows have no line id (Observed) → match by Product + Source BoM. Code: `marwan/client_scripts/qte_validate_lines.js`. |
| qte_add_lines_from_bom | function (standalone, `string quote_id, string bom_id`) — STUB replaced | `qte_add_lines_from_bom` | Adds the lines of one Completed BoM to a Draft quote: BoM of the quote's Deal; Supplementary → Target_Quote must be this quote; a BoM already on the quote (Source_BoM) is not added twice. Line values as M-11 (List Price = Line_Cost / Qty, default Markup from Cfg_Markup_Rules, Waste, Purchase Qty, Vendor, Vendor Unit Price, Item / Billing Type, Source BoM). `PUT /crm/v6/Quotes/{id}` (existing lines sent with their id) → save workflow recalculates. Governance_Log `Quote_Lines_Added`. Code: `src/deluge/qte_add_lines_from_bom.dg`. |
| bom_after_transition | function (automation) — changed | `bom_after_transition` | The add-lines result is written into the `BoM_Approve` log ("<BoM> approved \| OK: …"). |
| Add Item via BoM | button (Quotes, In Record › Details, all profiles) | `BTN_Quotes_AddItemViaBoM` (Description) | Calls `qte_add_item_via_bom(quote_id)`: only a Draft negotiation clone; creates BoM (Deal = quote's Deal, BoM_Type Supplementary, Target_Quote = clone, Draft, Owner = clicking user); Governance_Log `Supplementary_BoM_Created`. Code: `src/deluge/qte_add_item_via_bom.dg`. |
| qte_submit_gate | Client Script (Quotes, Detail Page, Blueprint beforeTransition) | `qte_submit_gate` | Submit / Submit for Approval on a clone blocked while a BoM with Target_Quote = this quote is Draft / Pending Approval (`ZDK.Apps.CRM.BoMs.searchByCriteria` — works, Observed). UI only (see Deviations). Code: `marwan/client_scripts/qte_submit_gate.js`. |

## Deviations from the task
- **Clone Submit block is UI only** (Client Script `qte_submit_gate`): Blueprint criteria cannot read related BoMs and there is no Deluge step before a transition (M-07 finding). API / other paths are not covered.
- **Clone Version_No = parent Version_No** (the clone is told apart by its Subject `-Clone-V<n>` and Parent_Quote) — not written in the task.
- **Add lines from Standard BoMs on a clone:** not built — Question 4.

## Tests
| Test ID | Result | Note |
|---|---|---|
| M13-T1 | PASS | `QT-2026-0040-V4` (TEST M09 Deal 2): Submit → Send to Customer → Negotiate (Price, "test") → V4 Negotiated + locked; `QT-2026-0040-V4-Clone-V1` Draft: same lines and line fields, Parent Quote = V4, Negotiation / Acceptance / PO empty, Quote Base No QT-2026-0040, Version 4, margin fields calculated, Submit shown (in the Blueprint). Governance_Log `Quote_Negotiate` "QT-2026-0040-V4 (Price) -> OK: QT-2026-0040-V4-Clone-V1". |
| First try | Observed | `QT-2026-0040-V3` negotiated before the new `qte_after_transition` was pasted in the org → V3 Negotiated **without a clone** (left as test record). |
| M13-T2 (a) | PASS | Clone V4-Clone-V1, List Price 110 → 100 → "Negotiation clone: vendor and cost cannot change. Line 1: List Price (cost) is locked." Save blocked. |
| Server guard | PASS | First try (Client Script not yet matching lines): saved with 100 → after refresh 110 again; Governance_Log `Clone_Guard` "Vendor / cost restored from the parent: Line 1 List Price" (13:01). |
| Clone edits allowed (b) | PASS | Markup 40 → 35 saved; Margin Reduction 0, Effective 35. |
| Purchase Qty (c) | PASS | Qty 10 → 20, Waste 10 % → Purchase Qty 22 (written by the guard, Modified By GNetworkx). |
| Manual line (d) | PASS | New line added by hand → "Line 2: new lines cannot be added by hand on a negotiation clone (add them from a BoM)." |
| M13-T3 (a) | PASS | V4-Clone-V1 → Add Item via BoM → "Supplementary BoM BOM-0009 created. Open it from the BoMs list on this quote and add the items." |
| Submit blocked (b) | PASS | Submit on the clone → "This clone cannot be submitted while its Supplementary BoM is open: BOM-0009 (Draft)." |
| M13-T3 (c, d) | PASS | BOM-0009: Switch Qty 2, vendor A 2,650 → Submit → Approve → Completed. Clone now 2 lines: Line 2 Switch Qty 2, List Price 2,650, Markup 40, Selling 3,710, Purchase Qty 2, Vendor A, Source BoM BOM-0009 (Line 1 unchanged). Governance_Log `BoM_Approve` "BOM-0009 approved \| OK: 1 line(s) from BOM-0009 added to QT-2026-0040-V4-Clone-V1." |
| Submit after Completed (e) | PASS | Submit on the clone → Approved (no approval role). |
| Negotiate fields mandatory | PASS | V4-Clone-V1 (Sent) → Negotiate with Reason / Feedback empty → refused; filled → Negotiated. |
| Clone of a clone + remove a line | PASS | → `QT-2026-0040-V4-Clone-V1-Clone-V1` (Draft, 2 lines); Switch line removed → saved with 1 line (Cable 20, 110, Markup 35). |

## Questions / blockers
1. The reverse related list of Parent_Quote on Quotes is labelled "Parent Quote" (Zoho default) but lists the **clones** — rename it to "Negotiation Clones"?
2. **Markup lowered on a clone is not counted as a reduction (M-12 formula):** Margin Reduction % = discount ÷ markup amount of the **line** Markup %. On V4-Clone-V1 Markup 40 → 35 gave Reduction 0 (Effective 35) → no approval. Should the reduction compare with the **default** markup (Cfg_Markup_Rules) instead? (M-12 change — not done in M-13.)
3. Event type names `Quote_Negotiate`, `Clone_Guard`, `Quote_Lines_Added`, `Supplementary_BoM_Created` — OK?
4. **Add lines from Completed Standard BoMs of the Deal on a clone — not built, needs your choice.** `qte_add_lines_from_bom` already accepts a Standard BoM of the Deal (checked in code; tested with Supplementary). The missing part is how the user picks the BoM: a Kiosk on Quotes cannot filter BoMs by the current quote's Deal (GetRecords conditions take only Logged in User / Organization fields — Observed). Options: **(a)** button "Add Lines from BoMs" on the clone → adds every Completed Standard BoM of the Deal that has no line on the clone yet (no choice; a BoM whose lines were removed comes back); **(b)** button "Add to Quote" on the BoM → adds that BoM to the Deal's Draft clone (user picks the exact BoM, works from the BoM page); (c) other. Recommendation: (b).

## Test records (not deleted)
`QT-2026-0040-V3` (Negotiated, no clone), `QT-2026-0040-V4` (Negotiated), `QT-2026-0040-V4-Clone-V1` (Negotiated), `QT-2026-0040-V4-Clone-V1-Clone-V1` (Draft, 1 line), `BOM-0009` (Supplementary, Completed).

## Placeholders still open
- (none)
