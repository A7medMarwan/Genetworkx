# Report — M-16 — Deal ↔ Tender hooks (dl_close_open_quotes + RFP gate)
Developer: Marwan · Date: 2026-11-08 · Status: In Progress (draft)

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| Close Lost | blueprint common transition (BP_Quotes_Status) | `Close Lost` | From Draft · Pending Approval · Approved · Sent · Accepted → Closed Lost (state added to the canvas). Owners as `Supersede` (system user of conn_crm). No During / After. Run only by functions via `shr_bp_transition` (M-12 review: Mark as Lost closes quotes in M-16). |
| dl_close_open_quotes | function (standalone, `string deal_id`) | `dl_close_open_quotes` | The quote-closing rule moved out of `dl_mark_as_lost` (same rule: every quote not Closed Lost / Rejected / Superseded / Negotiated / Edited). Each one → `shr_bp_transition("Quotes", id, "Close Lost")` (never updateRecord on Quote_Stage); A-16 logs one `BP_Transition` row per closed quote. Returns the number closed as text; a quote outside the Blueprint (NOT_AVAILABLE) is not counted and goes to info. Code: `src/deluge/dl_close_open_quotes.dg`. For Gad: call it from `tnd_close_deal`. |
| dl_mark_as_lost | function (automation) — changed | `dl_mark_as_lost` | Step 1 = `dl_close_open_quotes(deal_id)` (one copy of the logic); the Mark_as_Lost log has `Quotes_Closed`. Code: `src/deluge/dl_mark_as_lost.dg`. |

## Tests
| Test ID | Result | Note |
|---|---|---|
| M16-T1 | PASS | Deal `TEST M12 F ITSM` (1 Draft quote `TEST M12 F ITSM`) → Mark as Lost → Deal Closed Lost; quote **Closed Lost** (Blueprint state Closed Lost, locked); Governance_Log Mark_as_Lost After `{"Stage":"Closed Lost","Reason_For_Loss__s":"Price","Loss_Competitor":"test","Quotes_Closed":"1"}`. |
| M16-T2 | PASS | `dl_close_open_quotes` Execute on a Deal with no quotes → "0", no error. |

## Questions / blockers
1. **Accepted quotes are closed too** — the old rule (kept as "no new rule") closes every quote except Closed Lost / Rejected / Superseded / Negotiated / Edited, so an Accepted quote becomes Closed Lost on Mark as Lost. OK, or should Accepted be kept?

## Test records (not deleted)
Deal `TEST M12 F ITSM` (Closed Lost), quote `TEST M12 F ITSM` (Closed Lost).
