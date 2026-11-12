# Report — G-09 — Quotation Edits After Accept
Developer: Gad · Date: 2026-11-12 · Status: **Blocked — questions Q1–Q8 for Eid** (nothing built in the org yet; test data ready)

Dependencies: G-06 Ready (Eid 2026-11-11), M-13 Ready. Sources: `tasks/G-09.md`, CRM_DESIGN_SPEC §7–§8, FIELD_DICTIONARY §7 / §9 / §13, DECISION_LOG C5 (2026-10-27), reports G-04 / G-05 / G-06 / G-10, M-12 / M-13. Full plan: `gad/reports/G-09_plan.md`.

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| Edit function | function (standalone, `String quote_id` → text) | `qte_edit_after_accept` | `src/deluge/qte_edit_after_accept.dg` — **UNTESTED, not in the org** (waits Q1–Q4). Accepted only → blocked when SO + all POs Synced (T2) or when the quote's Service Agreement already bills in Books (Q3) → Edit copy first (reuses a Draft `-Edit-V` copy on a second click) → POs, SO, Agreement → `Cancel - Edited` → quote → `Edit After Accept` (only if all cancels OK) → Governance_Log `Quote_Edit_After_Accept` |
| Button | button (Quotes, Detail Page) | `BTN_Quotes_EditAfterAccept` (proposal, Q4) | not created — thin wrapper `return standalone.qte_edit_after_accept(quote_id.toString());` |
| Blueprints | Quotes / SO / PO / Service Agreements | `BP_Quotes_Status`, `BP_Sales_Orders_Status`, `BP_Purchase_Orders_Status`, `BP_Service_Agreements_Approval_Status` | not changed — wait Q2 / Q3 / Q4 |

## Facts used (from the sources — nothing invented)
| Item | Value | Source |
|---|---|---|
| Quote status value | `Edited` (`Quote_Stage`, stored = label) | FIELD_DICTIONARY §7, M-10 rework |
| SO / PO status value | `Cancelled - Edited` — already in both picklists, not used by the Blueprints yet ("→ G-09") | FIELD_DICTIONARY §9, G-04 / G-05 reports |
| Edit copy | `<parent subject>-Edit-V<n>`, n = children of the parent + 1; clone rules (M-13); acceptance fields empty | FIELD_DICTIONARY §7, spec §8, DECISION_LOG C5 |
| Sync field | `Books_Sync_Status` (Pending · Synced · Partial · Failed) on SO and PO | FIELD_DICTIONARY §9 |
| Links | SO `Source_Quote` · PO `Related_Sales_Order` · Service Agreement `Source_Quote` (G-10 Round 4) | FIELD_DICTIONARY §9, G-10 report |
| Agreement per quote | `agr_create_draft(quote_id)` is live (SA-0008 / SA-0009 have `Source_Quote`); Approve can activate at once (Books recurring) | G-10 report, org 2026-11-12 |
| Service_Agreements `Approval_Status` | Draft · Pending Approval · Approved — **no `Cancelled - Edited`** | FIELD_DICTIONARY §13 |
| Status change on a Blueprint field | only through `shr_bp_transition` (direct update = RECORD_IN_BLUEPRINT) | A-16 |

## Deviations from the task
- None built yet. Proposed (Q5): the button is always shown and the function blocks after sync (Zoho custom buttons cannot be hidden by a field value — Not Verified).

## Tests
Test data (Gad, UI, 2026-11-11 14:32; checked again 2026-11-12 — unchanged):
| Record | Name | ID | State |
|---|---|---|---|
| Deal | TEST G09 Deal 1 (TEST G04 Account 2, Telecom & Cabling Infrastructure, ITSM) | 7668347000001420059 | Solution Design |
| BoM | BOM-0013 (Goods 1 ×2 waste 10 % → 2.2, A 100 · Goods 2 ×3, B 50) | 7668347000001420087 | Completed |
| Quote | QT-2026-0062-V1 (owner GNetworkx, 100% Advance, Sub Total 518, Signed Quote, Acceptance flag ✔) | 7668347000001430010 | Accepted |
| SO | QT-2026-0062-V1 ("Sales Order ready (CREATED), Purchase Orders: 2") | 7668347000001482001 | Waiting for POs |
| PO | QT-2026-0062-V1 - A (Goods 1, 2.2 × 100 = 220) | 7668347000001483001 | Draft |
| PO | QT-2026-0062-V1 - B (Goods 2, 3 × 50 = 150) | 7668347000001484001 | Draft |

Test data 2 — quote with a Recurring line → Agreement (Gad, UI, 2026-11-12 11:57–12:01):
| Record | Name | ID | State |
|---|---|---|---|
| Deal | TEST G09 Deal 2 (TEST G04 Account 2, Telecom & Cabling Infrastructure, ITSM) | 7668347000001583108 | Solution Design |
| BoM | BOM-0014 (Goods 1 ×1 waste 10 % → 1.1, A 100 = 110 · Service 1 ×1, A 100 = 100; Total 210) | 7668347000001583136 | Completed |
| Quote | QT-2026-0075-V1 (Goods 1 One-time 154 · Service 1 **Recurring** 140; Grand Total 294; 100% Advance; Signed Quote, flag ✔; Margin Reduction 0, Effective 40) | 7668347000001610001 | Accepted |
| SO | QT-2026-0075-V1 ("Sales Order ready (CREATED), Purchase Orders: 1"; 1 line Goods 1 × 1 = 154 — the Recurring line is not on the SO) | 7668347000001616001 | Waiting for POs |
| PO | QT-2026-0075-V1 - A (Goods 1, 1.1 × 100 = 110) | 7668347000001617001 | Draft |
| Service Agreement | SA-0010 (made by `agr_create_draft`: Source_Quote QT-2026-0075-V1, Fee 140, Account / Deal of the quote, owner GNetworkx = quote owner, Contract Document OK ✔, no Books recurring) | 7668347000001571003 | Approval Status Draft, Contract Status empty |

| Test ID | Result | Note |
|---|---|---|
| G09-T1 Edit before sync | NOT RUN | waits Q1–Q4; record QT-2026-0062-V1 |
| G09-T2 After sync → hidden/blocked | NOT RUN | record QT-2026-0045-V1 (SO-00002 + PO-00003/4/5 Synced, G-06) |
| G09-T1c Agreement cancelled | NOT RUN | waits Q3; record QT-2026-0075-V1 (SO …616001, PO …617001, SA-0010) |

Observed (for G-10, not G-09): the **End Agreement** button is shown on SA-0010 while it is Draft (`agr_end` refuses non-Active agreements, so nothing happens — the button has no criteria).
Observed while preparing: **Accept** appears only after Edit → Acceptance Document Type + file → Save (flag set by `qte_set_acceptance_flag`, G-03). As Administrator the SO shows `POs Approved` and the quote `Supersede` / `Close Lost` — not clicked.

## Questions / blockers (for Eid)
| # | Question | Proposal |
|---|---|---|
| Q1 | The Edit copy needs the same copy logic as `qte_create_negotiation_clone` (Marwan, M-13) with suffix `-Edit-V`. One function = one job (NAMING_STANDARD) → no copy-paste. | Marwan moves the body to `qte_copy_quote(quote_id, suffix)`; `qte_create_negotiation_clone` stays a one-line wrapper (`-Clone-V`) → no caller changes. G-09 calls `qte_copy_quote(qid, "-Edit-V")`. |
| Q2 | G-09 needs state `Edited` + a transition in `BP_Quotes_Status` (Marwan's Blueprint, M-12). May Gad add it? | Transition **Edit After Accept** Accepted → Edited, owner = users Ahmed marwan + GNetworkx (same as `Supersede`), run only by the function. |
| Q3 | G-10 now makes a real Service Agreement per quote (`Source_Quote`). `Approval_Status` has no `Cancelled - Edited` value. | Add value `Cancelled - Edited` to `Approval_Status` (FIELD_DICTIONARY §13) + common transition `Cancel - Edited` (from Draft / Pending Approval / Approved) in `BP_Service_Agreements_Approval_Status`. Agreement already billing in Books (`Books_Recurring_ID` filled) → the quote edit is **blocked** (stopping a running recurring = End Agreement, not an edit). |
| Q4 | Names (proposal) | Common transition `Cancel - Edited` on `BP_Sales_Orders_Status` (from Waiting for POs / Draft / Pending Sales Manager / Pending Accountant / Confirmed) and `BP_Purchase_Orders_Status` (from Draft / Pending Approval / Approved), no After · quote transition `Edit After Accept` · Governance_Log event `Quote_Edit_After_Accept` · button `BTN_Quotes_EditAfterAccept`. |
| Q5 | "Button visible until SO + all POs Synced": Zoho custom buttons cannot be hidden by a field value (Not Verified). | Button always shown; the function blocks (task T2 accepts "hidden/blocked"). No Client Script. |
| Q6 | SO **Partial** (SO in Books, a PO failed) → per task the edit is still allowed and the Books SO stays in Books. | Build per task; the Books record is not touched (accountant handles it). |
| Q7 | Who sees the button? (task does not say) | Same profiles as `Create Sales Order`. |
| Q8 | Credit Override Request is per quote → the Edit copy needs a new one if the credit gate fails again. | Accept as is (gate unchanged). |

## Placeholders still open
- None (no Books / Creator call in G-09).
