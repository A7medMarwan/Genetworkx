# Report — M-16 — Deal ↔ Tender hooks (dl_close_open_quotes + RFP gate)
Developer: Marwan · Date: 2026-11-08 · Status: Review

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| Close Lost | blueprint common transition (BP_Quotes_Status) | `Close Lost` | From Draft · Pending Approval · Approved · Sent · Accepted → Closed Lost (state added to the canvas). Owners as `Supersede` (system user of conn_crm). No During / After. Run only by functions via `shr_bp_transition` (M-12 review: Mark as Lost closes quotes in M-16). |
| dl_close_open_quotes | function (standalone, `string deal_id`) | `dl_close_open_quotes` | The quote-closing rule moved out of `dl_mark_as_lost` (same rule: every quote not Closed Lost / Rejected / Superseded / Negotiated / Edited). Each one → `shr_bp_transition("Quotes", id, "Close Lost")` (never updateRecord on Quote_Stage); A-16 logs one `BP_Transition` row per closed quote. Returns the number closed as text; a quote outside the Blueprint (NOT_AVAILABLE) is not counted and goes to info. Code: `src/deluge/dl_close_open_quotes.dg`. For Gad: call it from `tnd_close_deal`. |
| dl_mark_as_lost | function (automation) — changed | `dl_mark_as_lost` | Step 1 = `dl_close_open_quotes(deal_id)` (one copy of the logic); the Mark_as_Lost log has `Quotes_Closed`. Code: `src/deluge/dl_mark_as_lost.dg`. |
| Supersede (fix) | blueprint common transition (BP_Quotes_Status) | `Supersede` | From states reset to Draft · Pending Approval · Approved · Sent (after Closed Lost was added to the canvas, Supersede showed on a Closed Lost quote). |
| dl_rfp_gate | Client Script (Deals, Standard, Detail Page, Blueprint beforeTransition) | `dl_rfp_gate` | Transition `Move to Solution Design` (Discovery → Solution Design) refused while a Tender of the Deal (`Tenders.Deals` = Deal) has Tender_Phase = RFP Study. Search by `ZDK.Apps.CRM.Tenders.searchByCriteria`; any error blocks with the reason. Code: `marwan/client_scripts/dl_rfp_gate.js`. |

## First step (Clarification): criteria on a related module?
**No (Observed 2026-11-08):** the transition criteria field list of BP_Deals_Stage has no Tenders fields ("ten" → "No options found."). → Before check = Client Script `beforeTransition` (same pattern as M-07 `bom_submit_gate`).

## Deviations from the task
- **RFP gate is UI only** (Client Script): Blueprint criteria cannot read Tenders and there is no Deluge step before a transition. A transition run through the API is not covered.

## Tests
| Test ID | Result | Note |
|---|---|---|
| M16-T1 | PASS | Deal `TEST M12 F ITSM` (1 Draft quote `TEST M12 F ITSM`) → Mark as Lost → Deal Closed Lost; quote **Closed Lost** (Blueprint state Closed Lost, locked); Governance_Log Mark_as_Lost After `{"Stage":"Closed Lost","Reason_For_Loss__s":"Price","Loss_Competitor":"test","Quotes_Closed":"1"}`. |
| M16-T2 | PASS | `dl_close_open_quotes` Execute on a Deal with no quotes → "0", no error. |
| M16-T3 | PASS | `TEST M12 Tender Deal` (Tender, Discovery; its Tender in RFP Study) → Move to Solution Design → "The Tender TEST M12 Tender Deal is still in RFP Study. Finish the RFP study (Go Decision) before moving the Deal to Solution Design." |
| M16-T4 | PASS | Same Tender → GM Go Decision Exception (deadline, Issuing Authority TEST, reason test) → Go Decision; Deal → Move to Solution Design → Stage Solution Design, Solution Phase BoM in Progress. |
| Supersede fix | PASS | Closed Lost quote `TEST M12 F ITSM` shows no transition after the fix. |

## Questions / blockers
1. **Accepted quotes are closed too** — the old rule (kept as "no new rule") closes every quote except Closed Lost / Rejected / Superseded / Negotiated / Edited, so an Accepted quote becomes Closed Lost on Mark as Lost. OK, or should Accepted be kept?

## Test records (not deleted)
Deal `TEST M12 F ITSM` (Closed Lost), quote `TEST M12 F ITSM` (Closed Lost), Deal `TEST M12 Tender Deal` (Solution Design) + its Tender (Go Decision).
