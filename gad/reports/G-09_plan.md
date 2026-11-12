# G-09 — build plan (Quotation Edits After Accept)
Developer: Gad · Date: 2026-11-11 · Status: **plan, send the questions to Eid before step B**
Sources: `gad/tasks/G-09.md`, CRM_DESIGN_SPEC §7–§8, FIELD_DICTIONARY §7/§9/§13, DECISION_LOG C5 (2026-10-27), reports G-04/G-05/G-06, M-12/M-13.

## Dependencies
| Task | Status | OK? |
|---|---|---|
| G-06 | Review (own task, HOW_WE_WORK step 11) | yes |
| M-13 | Ready | yes |

## Facts from the sources (nothing invented)
| Item | Value | Source |
|---|---|---|
| Quote status value | `Edited` (in `Quote_Stage`, stored = label) | FIELD_DICTIONARY §7, M-10 rework |
| SO / PO status value | `Cancelled - Edited` (normal hyphen) — already in both picklists | FIELD_DICTIONARY §9, G-04 report |
| Edit copy name | `<parent subject>-Edit-V<n>`, n = existing children of the parent + 1 | FIELD_DICTIONARY §7 |
| Edit copy content | Clone rules of M-13; acceptance fields empty, `Acceptance_Document_Uploaded` = false | spec §8, DECISION_LOG C5 |
| Sync field | `Books_Sync_Status` on SO and PO: Pending · Synced · Partial · Failed | FIELD_DICTIONARY §9 |
| SO ↔ Quote | SO `Source_Quote`; PO `Related_Sales_Order` | FIELD_DICTIONARY §9 |
| Status change on a Blueprint field | only through `shr_bp_transition` (direct update = RECORD_IN_BLUEPRINT) | A-16 |
| Quotes Record Locking | already locks `Edited` (M-12) | M-12 report |
| `BP_Quotes_Status` | owned by Marwan (M-12); `Edited` state **not** used yet | M-12 report |
| `BP_Sales_Orders_Status` / `BP_Purchase_Orders_Status` | `Cancelled - Edited` not used yet ("→ G-09") | G-05 report |
| Agreement creation | G-10 Round 4: `agr_create_draft(quote_id)` is live in the org (SA-0008 / SA-0009 have `Source_Quote`); one Agreement per quote; Approve can activate at once (Books recurring) | G-10 report, org 2026-11-12 |
| Service_Agreements `Approval_Status` | Draft · Pending Approval · Approved — **no `Cancelled – Edited` value** | FIELD_DICTIONARY §13 |

## Questions for Eid (send before step B)
| # | Question | Proposal |
|---|---|---|
| Q1 | The Edit copy needs the same copy logic as `qte_create_negotiation_clone` (Marwan, M-13) with suffix `-Edit-V`. One function = one job (NAMING_STANDARD) → no copy-paste. | Marwan moves the body to `qte_copy_quote(quote_id, suffix)`; `qte_create_negotiation_clone` stays as a one-line wrapper (`-Clone-V`) → no caller changes. G-09 calls `qte_copy_quote(qid, "-Edit-V")`. |
| Q2 | G-09 needs a new state `Edited` + transition in `BP_Quotes_Status` (Marwan's Blueprint). May Gad add it? | Gad adds only: transition **Edit After Accept** Accepted → Edited, owner = the `conn_crm` user (same as `Supersede`), run only by the function. |
| Q3 (updated 2026-11-12) | G-10 now creates a real Agreement per quote (`Source_Quote`). `Approval_Status` has no `Cancelled - Edited` value. | Add value `Cancelled - Edited` to `Approval_Status` (FIELD_DICTIONARY §13) + common transition `Cancel - Edited` (Draft / Pending Approval / Approved) in `BP_Service_Agreements_Approval_Status`. Agreement already billing in Books (`Books_Recurring_ID` filled) → the edit is **blocked** (stopping a running recurring = End Agreement, not an edit). |
| Q4 | Transition names (proposal): SO + PO **Cancel - Edited** (common transition), Quote **Edit After Accept**. Log event `Quote_Edit_After_Accept`. | Accept as named. |
| Q5 | "Button visible until synced": Zoho custom buttons cannot be hidden by a field value (**Not Verified**). | Button always shown; the function blocks (task T2 accepts "hidden/blocked"). No Client Script. |
| Q6 | SO **Partial** (SO in Books, a PO failed) → the button still works (task: until SO + all POs Synced) and the Books SO stays in Books. OK? | Build per task; Books record is not touched (report it). |
| Q7 | Who sees the button? (task does not say) | Same profiles as `Create Sales Order`. |
| Q8 | Credit Override Request is per quote → the Edit copy needs a new one if credit fails again. OK? | Yes, accepted as is (gate unchanged). |

## Step A — prepare test data (no build, can start now)
1. Deals → New: `TEST G09 Deal 1` (Account `TEST G02 Account` or any test Account with Books_ID, Opportunity_Type = Trading).
2. Move Deal → Solution Design → BoM `TEST G09` with 2 Goods lines, **2 different Vendors** (one Recurring Service line optional) → Completed.
3. Ready for Quotation → Create Quote (Kiosk) → `QT-…-V1` → Submit → Send to Customer → **Accept** (Acceptance Document Type = Signed Quote, upload a file).
4. Quote button **Create Sales Order** → expect SO `Waiting for POs` + 2 POs `Draft`, all `Books_Sync_Status` empty/Pending.
5. Write down the IDs (quote, SO, 2 POs) in the report.
6. For T2: use `QT-2026-0045-V1` (SO-00002 + PO-00003/4/5, all Synced — G-06 report). Do not change it.

### Step A — DONE 2026-11-11 14:32 (Gad, UI)
| Record | Name | ID | State |
|---|---|---|---|
| Deal | TEST G09 Deal 1 (TEST G04 Account 2, Telecom & Cabling Infrastructure, ITSM) | 7668347000001420059 | Solution Design |
| BoM | BOM-0013 (Goods 1 ×2, waste 10 % → 2.2, A 100 · Goods 2 ×3, B 50) | 7668347000001420087 | Completed |
| Quote | QT-2026-0062-V1 (owner GNetworkx, 100% Advance, Sub Total 518, Margin Reduction 0, Effective 40) | 7668347000001430010 | Accepted (Signed Quote, flag ✔) |
| SO | QT-2026-0062-V1 — "Sales Order ready (CREATED), Purchase Orders: 2" | 7668347000001482001 | Waiting for POs |
| PO | QT-2026-0062-V1 - A (Goods 1, 2.2 × 100 = 220) | 7668347000001483001 | Draft |
| PO | QT-2026-0062-V1 - B (Goods 2, 3 × 50 = 150) | 7668347000001484001 | Draft |
Observed: Accept appears only after Edit → Acceptance Document Type + file → Save (flag set by `qte_set_acceptance_flag`). Admin sees `POs Approved` on the SO and `Supersede` / `Close Lost` on the quote — not clicked.

## Step B — Blueprints (no code; after Q2 + Q4)
**B1. Quotes** — Setup → Process Management → Blueprint → `BP_Quotes_Status` → Edit:
1. Drag state **Edited** onto the canvas.
2. Transition **Edit After Accept**: from Accepted → Edited. Before: Who = the users `Ahmed marwan` + `GNetworkx` (same as `Supersede`). During: nothing. After: nothing.
3. Save → Publish.

**B2. Purchase Orders** — `BP_Purchase_Orders_Status`:
1. Add state **Cancelled - Edited**.
2. **Common transition** `Cancel - Edited` from Draft, Pending Approval, Approved → Cancelled - Edited. Who = same 2 users. No During, **no After** (`ord_po_after_transition` must not run).
3. Save → Publish.

**B3. Sales Orders** — `BP_Sales_Orders_Status`:
1. Add state **Cancelled - Edited**.
2. Common transition `Cancel - Edited` from Waiting for POs, Draft, Pending Sales Manager, Pending Accountant, Confirmed → Cancelled - Edited. Who = same 2 users. No During, **no After**.
3. Save → Publish.
4. Check Record Locking rule `SO Waiting for POs` = "All Profiles except Administrator" (already, G-05) → the API can pass.

## Step C — Function
1. Setup → Developer Hub → Functions → New → Standalone, name `qte_edit_after_accept`, argument `quote_id` (String).
2. Paste the body of `src/deluge/qte_edit_after_accept.dg` (UNTESTED). It calls `qte_copy_quote` (Q1) — change only that line if Eid answers differently.
3. Save. Execute with an empty id → expect `ERROR: no quote.`

What it does: Accepted only → finds SO (`Source_Quote`) + POs (`Related_Sales_Order`), ignoring `Cancelled - Edited` → **blocks** if SO + all POs Synced → makes the Edit copy first (reuses an existing Draft `-Edit-V` copy) → cancels POs, then SO → quote → Edited only if all cancels returned OK → one Governance_Log row `Quote_Edit_After_Accept`.

## Step D — Button
1. Quotes → Links and Buttons → New Button: name `BTN_Quotes_EditAfterAccept`, label **Edit After Accept**, place **Detail Page**, action Function → new function, argument `quote_id` = Quotes – Quote Id.
2. Body (thin wrapper, like `ord_create_sales_order_btn`):
```
return standalone.qte_edit_after_accept(quote_id.toString());
```
3. Profiles: per Q7.

## Step E — Tests
| Test | Steps | Expected |
|---|---|---|
| G09-T1 | Step A quote → click **Edit After Accept** | Old quote `Edited`; SO + 2 POs `Cancelled - Edited`; new quote `<subject>-Edit-V1` Draft, Parent_Quote = old, lines + vendors same, acceptance fields empty; 1 Governance_Log row |
| G09-T1b | Edit-V1 → Submit → Send → Accept (new document) → Create Sales Order | new SO (Source_Quote = Edit-V1) + new POs; old SO/POs unchanged |
| G09-T2 | `QT-2026-0045-V1` → click the button | Message "Blocked: … already synced"; nothing changes |
| Extra | Click again on a non-Accepted quote (e.g. Edit-V1 Draft) | "Only an Accepted quote can be edited" |

## Step F — Report + PR
1. `shared/REPORT_TEMPLATE.md` → `gad/reports/G-09_report.md` (IDs, results, Q1–Q8 answers).
2. Mark the `.dg` file TESTED with the test record names.
3. TASK_BOARD G-09 → **Review**. Separate PR for G-09 (not inside the G-06 PR).
