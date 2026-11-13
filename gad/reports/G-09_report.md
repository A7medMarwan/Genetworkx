# Report — G-09 — Quotation Edits After Accept
Developer: Gad · Date: 2026-11-13 · Status: **Review** — Phase 1 + Phase 2 built and all task tests PASS (G09-T1, T1b, T1c, T2 + retry + dry runs)

Dependencies: G-06 Ready (Eid 2026-11-11), M-13 Ready. Sources: `tasks/G-09.md`, CRM_DESIGN_SPEC §7–§8, FIELD_DICTIONARY §7 / §9 / §13, DECISION_LOG C5 (2026-10-27), reports G-04 / G-05 / G-06 / G-10, M-12 / M-13. Full plan: `gad/reports/G-09_plan.md`.

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| Edit function | function (standalone, `String quote_id` → text) | `qte_edit_after_accept` | `src/deluge/qte_edit_after_accept.dg`. Phase 1 dry run TESTED 2026-11-12 (P1–P4, G09-T2). **Phase 2 code (full run) UNTESTED:** blocked checks (not Accepted / SO + POs Synced / agreement billing) → quote `Edit After Accept` **first** (NOT_AVAILABLE → nothing changes) → `qte_copy_quote(qid, "-Edit-V")` (an existing -Edit-V child is reused) → POs, SO, Agreement `Cancel - Edited` → Governance_Log `Quote_Edit_After_Accept`. Retry: an Edited quote runs the remaining steps again |
| Button | button (Quotes, In Record → Details, layout Standard) + button function | `Edit After Accept` (Description `BTN_Quotes_EditAfterAccept`) · `qte_edit_after_accept_btn` (argument `quote_id` = Quotes - Quote Id) | created 2026-11-12; profiles = Create Sales Order's (Q7): Administrator, Sales Representative, Managing Director/GM, Commercial Manager, Sales Manager, Pre-Sales Engineer. `src/deluge/qte_edit_after_accept_btn.dg` |
| Agreement value | picklist value (Service_Agreements) | `Approval_Status` = `Cancelled - Edited` | added 2026-11-12 (Q3); default stays Draft |
| SA cancel | Blueprint common transition | `BP_Service_Agreements_Approval_Status` › **Cancel - Edited** (Draft / Pending Approval / Approved → Cancelled - Edited) | owners users GNetworkx + Ahmed marwan, no During / After — 2026-11-12 |
| PO cancel | Blueprint common transition | `BP_Purchase_Orders_Status` › **Cancel - Edited** (Draft / Pending Approval / Approved → Cancelled - Edited) | same owners, no After (`ord_po_after_transition` not attached) — 2026-11-12 |
| SO cancel | Blueprint common transition | `BP_Sales_Orders_Status` › **Cancel - Edited** (Waiting for POs / Draft / Pending Sales Manager / Pending Accountant / Confirmed → Cancelled - Edited) | same owners, no After — 2026-11-12. Seen on SO 7668347000001482001, PO 7668347000001483001, SA-0010 (not clicked) |
| Quote Edited state | Blueprint (Marwan, M-13 follow-up Verified 2026-11-12 14:55) | `BP_Quotes_Status` › state Edited + `Edit After Accept` (Accepted → Edited, Administrator profile) · `qte_copy_quote(quote_id, suffix)` returns `OK: <subject>` / `ERROR: …` | done by Marwan |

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
- Cancel transition owners = **users GNetworkx + Ahmed marwan** (same as `Supersede` on Quotes): the Blueprint owner picker offers only Users / Roles / Groups — no Profiles, so "Administrator profile" (Q2 wording) cannot be chosen (Observed 2026-11-12). Administrators still see every transition button (Observed G-05).
- Button always shown, the function blocks after sync (Q5 accepted — Zoho custom buttons cannot be hidden by a field value, Not Verified).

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

Test data 3 — accepted **after** `Edit After Accept` was published (Gad, UI, 2026-11-12 15:44–15:45; seen by review 15:55):
| Record | Name | ID | State |
|---|---|---|---|
| Deal | TEST G09 Deal 3 (TEST G04 Account 2, Telecom & Cabling Infrastructure, ITSM) | (see org) | Solution Design |
| BoM | BOM-0016 (Goods 1 ×2 A 100 · Goods 2 ×3 B 50 · Service 1 ×1 A 100) | 7668347000001583436 | Completed |
| Quote | QT-2026-0078-V1 (Goods 1 + Goods 2 One-time, Service 1 Recurring) | 7668347000001649001 | Accepted 15:44 → **Edited** |
| SO | QT-2026-0078-V1 (Goods 1 2 × 154, Goods 2 3 × 70) | 7668347000001640014 | Waiting for POs → **Cancelled - Edited** |
| PO | QT-2026-0078-V1 - A (Goods 1, 2.2 × 100 = 220) | 7668347000001576032 | Draft → **Cancelled - Edited** |
| PO | QT-2026-0078-V1 - B (Goods 2, 3 × 50 = 150) | 7668347000001650001 | Draft → **Cancelled - Edited** |
| Service Agreement | SA-0013 (Source_Quote QT-2026-0078-V1) | 7668347000001619005 | Draft → **Cancelled - Edited** |

| Test ID | Result | Note |
|---|---|---|
| G09-T1 Edit before sync | **PASS** | 2026-11-13 16:08, button on QT-2026-0078-V1 (7668347000001649001): quote **Edited**; SO 7668347000001640014 + POs 7668347000001576032 / 7668347000001650001 **Cancelled - Edited**; copy **QT-2026-0078-V1-Edit-V1** (7668347000001656001) Draft, Parent = V1, same 3 lines, acceptance empty; Governance_Log `Quote_Edit_After_Accept` 16:08 + 5 × `BP_Transition` 16:08 |
| Retry (second click) | **PASS** | 16:10 on the Edited V1 → `Done: QT-2026-0078-V1 is Edited; its SO / POs / Agreement are Cancelled - Edited. Work on the Edit copy: QT-2026-0078-V1-Edit-V1 (existing, Draft)`; one copy only (Negotiation Clones = 1); Governance_Log `Quote_Edit_After_Accept` 16:10, no new `BP_Transition` |
| G09-T1b Edit copy → normal cycle → new SO / POs | **PASS** | 16:26–16:27: -Edit-V1 Submit → Send → Signed Quote → Accept (in the Blueprint: `Edit After Accept` shown) → Create Sales Order `Sales Order ready (CREATED), Purchase Orders: 2` → SO **7668347000001660001** (QT-2026-0078-V1-Edit-V1, Waiting for POs), POs **7668347000001576041** (- A, 220) + **7668347000001649016** (- B, 150) Draft; old SO / POs stay Cancelled - Edited. New Service Agreement **SA-0014** (7668347000001571010) Draft, Account TEST G04 Account 2, Deal TEST G09 Deal 3 (made by agr_create_draft for -Edit-V1) |
| G09-T2 After sync → hidden/blocked | **PASS** | 2026-11-12, quote **7668347000001242028** (QT-2026-0045-V1, G-04 rework) → SO 7668347000001242047 = SO-00002 + PO-00003/4/5 Synced (G-06) → `Blocked: the Sales Order and all its Purchase Orders are already synced to Books. QT-2026-0045-V1 cannot be edited.` (first try was on the other QT-2026-0045-V1, see P1) |
| F1 Books_Void_Needed (review 2026-11-13 follow-up 1) | **PASS** | 2026-11-13 17:53, test data 4: TEST G09 Deal 4, QT-2026-0079-V1 (7668347000001625015) → SO 7668347000001665001 + PO - A 7668347000001666001 (one vendor: both lines took A), PO Approved → SO Confirmed → both **Synced** with Books_ID; PO Books_Sync_Status set to Failed by hand (Books_ID kept) → button → `Done: … Work on the Edit copy: QT-2026-0079-V1-Edit-V1`; quote Edited, SO + PO Cancelled - Edited; Governance_Log **7668347000001637004** Reason `…` + `Books_Void_Needed: PO PO-00006 (Books id 1557917000000213009, CRM 7668347000001666001); SO SO-00003 (Books id 1557917000000213002, CRM 7668347000001665001)` + After key `Books_Void_Needed`. Accountant mail: NOT RUN (shr_notify Pending). Books SO-00003 / PO-00006 stay open (Q6) |
| G09-T1c Agreement cancelled | **PASS** | SA-0013 (7668347000001619005, Source_Quote QT-2026-0078-V1) Draft → **Cancelled - Edited** (16:08) |
| P1 dry run — agreement billing → blocked | **PASS** | 2026-11-12, quote 7668347000001251001 (QT-2026-0045-V1, G04-T1 — its SO 7668347000001241002 is not synced; SA-0009 Books_Recurring_ID 1557917000000185005) → `Blocked: Service Agreement SA-0009 is already billing in Books. QT-2026-0045-V1 cannot be edited.` |
| P2 dry run — SO + 2 POs, no agreement | **PASS** | QT-2026-0062-V1 → `WAIT (phase 1 dry run): … Would cancel: SO 7668347000001482001, 2 PO(s) 7668347000001484001,7668347000001483001, agreement . …` |
| P3 dry run — SO + PO + agreement | **PASS** | QT-2026-0075-V1 → `WAIT … Would cancel: SO 7668347000001616001, 1 PO(s) 7668347000001617001, agreement 7668347000001571003. …` |
| P4 not Accepted | **PASS** | QT-2026-0026-V4 (7668347000001072001, Superseded) → `Only an Accepted quote can be edited. QT-2026-0026-V4 is Superseded.` |

Observed (for G-10, not G-09): the **End Agreement** button is shown on SA-0010 while it is Draft (`agr_end` refuses non-Active agreements, so nothing happens — the button has no criteria).
Observed while preparing: **Accept** appears only after Edit → Acceptance Document Type + file → Save (flag set by `qte_set_acceptance_flag`, G-03). As Administrator the SO shows `POs Approved` and the quote `Supersede` / `Close Lost` — not clicked.

## Answers (review 2026-11-12 13:10 — `gad/reviews/G-batch_review-2026-11-12.md`, Claude — delegated)
- Q1 / Q2 → Marwan follow-up (`marwan/reviews/M-13_followup-2026-11-12.md`): `qte_copy_quote(quote_id, suffix)` returns the **new quote id** or `ERROR: …`; `BP_Quotes_Status` state Edited + transition `Edit After Accept`, owner **Administrator profile only**. G-09 copy step waits for it (function = PHASE 1 dry run until then).
- **M-13 report Q7 (review 14:55, Claude — delegated):** G-09 is for quotes accepted **through the Blueprint after `Edit After Accept` was published** (2026-11-12 ~13:30). Accepted was an end state, so older Accepted quotes are outside the process (`NOT_AVAILABLE`, Observed by Marwan on QT-2026-0045-V1) → **QT-2026-0062-V1 and QT-2026-0075-V1 (accepted before) cannot be used for G09-T1 / T1c** → new test data accepted after the publish. The function therefore runs the quote transition first, so such a quote stays untouched.
- Q3 accepted (new value `Cancelled - Edited` in `Approval_Status` + transition; billing agreement → blocked). FIELD_DICTIONARY §13 still lists Draft · Pending Approval · Approved → **please add the value** (shared/ is not Gad's to edit).
- Q4 names accepted · Q5 button always shown, function blocks · Q6 Books SO not touched · Q7 same profiles as Create Sales Order · Q8 accepted.

## Questions / blockers (for Eid — answered, kept for the record)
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

## Cleanup list (Eid decides — nothing deleted)
- Test data 1: TEST G09 Deal 1, BOM-0013, QT-2026-0062-V1 (accepted before the publish → outside the Blueprint), SO 7668347000001482001, POs 7668347000001483001 / 7668347000001484001.
- Test data 2: TEST G09 Deal 2, BOM-0014, QT-2026-0075-V1 (same), SO 7668347000001616001, PO 7668347000001617001, SA-0010.
- Test data 3: TEST G09 Deal 3, BOM-0016, QT-2026-0078-V1 (Edited) + -Edit-V1 (Accepted), old SO / POs / SA-0013 (Cancelled - Edited), new SO 7668347000001660001 + POs 7668347000001576041 / 7668347000001649016 + SA-0014 (7668347000001571010).
- Marwan's test copy `QT-2026-0045-V1-Edit-V1` (Draft, on quote 7668347000001251001) — M-13 cleanup.
- Test data 4: TEST G09 Deal 4, QT-2026-0079-V1 (Edited) + -Edit-V1 (Draft), SO 7668347000001665001 + PO 7668347000001666001 (Cancelled - Edited); **Books SO-00003 (1557917000000213002) + PO-00006 (1557917000000213009) to void in Books** (Accountant / Wave 2).
