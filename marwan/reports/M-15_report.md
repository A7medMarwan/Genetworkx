# Report — M-15 — Tender Additional Costs on Quote
Developer: Marwan · Date: 2026-11-09 · Status: Review

## First step (Clarification): 2nd subform on Quotes + shown only for Tender
| Check | Result (Observed 2026-11-08) |
|---|---|
| A 2nd subform on Quotes next to Quoted Items | **Allowed** — Quotes › Layouts › Standard › New Fields › Subform opens "Subform Properties" (Standard type, row limit 1–100). Not saved ("Don't save this subform"). |
| A layout rule showing it only for Tender | **Not possible** — Quotes layout rule primary fields are Quote fields only; search "oppo" → no results, "deal" → only **Deal Name** (lookup). The Opportunity Type lives on the Deal, not on the Quote. |

Nothing built (task: "If not allowed → stop and ask Eid").

## Questions / blockers
1. **How should Additional Costs appear only on Tender quotes?** Options:
   - **(a)** a second Quotes layout **"Tender"** with the subform; the quote-creating functions (`qte_create_from_boms` M-11, `qte_create_negotiation_clone` M-13) pick that layout when the Deal's Opportunity Type is Tender;
   - **(b)** subform on the Standard layout for every quote; the uplift runs only when the Deal is Tender, and a non-Tender quote with Additional Costs gets a warning / is ignored;
   - **(c)** an Opportunity Type field on Quotes (copied from the Deal) + layout rule — a field not in FIELD_DICTIONARY §7.
   Recommendation: (a) — matches "Tender layout only" in FIELD_DICTIONARY / UX_LAYOUT_STANDARD.
2. **Which line field gets the uplift?** The task says "line Unit_Cost × (1 + uplift)", but FIELD_DICTIONARY §7 has no Unit_Cost line field: the line cost is **List Price** (BoM cost) and Vendor_Unit_Price stays for the PO. Proposal: uplift written into List Price (so Selling Unit Price / Amount follow), Vendor_Unit_Price unchanged. Also: uplift recalculated on every Draft save from the BoM cost, so it is not applied twice — OK?

## Answers received (marwan/reviews/M-15_answers-2026-11-08.md)
Q1 → (a) Tender layout · Q2 → uplift on List Price, recalculated from the BoM cost on every Draft save.

## New finding before building (Observed 2026-11-09) → Q3
- **A Blueprint belongs to one layout:** `BP_Quotes_Status` shows "Module: Quotes | Layout: Standard | Field: Quote Stage" with no way to add a layout. Zoho's way to cover another layout is **More › Clone** onto that layout ([Zoho help: Clone Blueprint](https://help.zoho.com/portal/kb/articles/cloning-blueprint)); a Blueprint attached to several layouts at once is not documented.
- So a quote on a "Tender" layout would be **outside BP_Quotes_Status** (no Submit / Approve / Send / Negotiate / Accept / Supersede / Close Lost) unless we add, on the Tender layout:
  1. a clone of BP_Quotes_Status (all transitions, criteria, owners, During, After),
  2. copies of the Client Scripts `qte_validate_lines` (Create / Edit / Clone) and `qte_submit_gate`,
  3. the layout rules LRQuotesAcceptance and LRQuotesCustomerPO,
  4. the Tender layout on the buttons (Add Item via BoM),
  5. the layout choice in `qte_create_from_boms` and `qte_create_negotiation_clone`.
- Every later Blueprint change (as in M-12, M-13, M-16) would have to be done **twice**.

3. **Q3 — keep (a) with the cloned Blueprint and copies above, or switch to (b)?** **(b) — Marwan's proposal:** Additional Costs subform on the **Standard** layout, **shown / hidden by a Client Script** (Create / Edit / Clone / Detail pages, on load and when Deal Name changes) from the Deal's Opportunity Type — visible only for Tender. Server side: the uplift runs only when the Deal is Tender (rows on a non-Tender quote are ignored). One Blueprint, no copies. Not Verified: hiding a **subform** with ZDK (`ZDK.Page.getField(...).setVisibility`) — first build step = small test, report before the uplift. API / import do not run Client Scripts, but the server check covers the price. Recommendation: **(b)**.

### Q3 feasibility test — hiding a subform with a Client Script (Observed 2026-11-09, test script on Quotes Edit page, onLoad)
| Call | Result |
|---|---|
| `ZDK.Page.getSubform("Quoted_Items").setVisibility(false)` | Error "setVisibility is not a function" |
| `ZDK.Page.getField("Quoted_Items").setVisibility(false)` | Error **"visibility action cannot be applied for subform"** |
| `ZDK.Page.getSubform("Quoted_Items").getField("Markup_Percent").setVisibility(false)` | **Works** — the Markup % column is hidden |

→ A whole subform **cannot** be hidden; only its **columns** can. Option (b) with a Client Script therefore hides every Additional Costs column on non-Tender quotes, but the subform title and an empty grid stay visible (put it in its own section "Additional Costs (Tender only)"). Still one Blueprint. The test script was removed after the test.

### Q3 answered — Eid (to Marwan, 2026-11-09): option (c)
"هننقل الفيلد بتاع تايب الديل جوه الكوتيشن ونعمل ال layout rule" → copy the Deal's **Opportunity Type** onto the Quote and show Additional Costs with a **layout rule** (Opportunity Type = Tender). One layout, one Blueprint. (New Quote field — to be added to FIELD_DICTIONARY §7 by Eid.)

### Build plan
1. Quotes field **Opportunity Type** (`Opportunity_Type`, Pick List from the same Global Set as Deals, RO for non-Admin, section System Info).
2. Subform **Additional Costs** (`Additional_Costs`) in its own section: Cost Type (Lookup → Cfg_Cost_Types, Req) · Amount (Currency, Req) · Notes (Single Line 255).
3. Layout rule: Opportunity Type is Tender → show the Additional Costs section.
4. `qte_create_from_boms` writes Opportunity_Type from the Deal; `qte_create_negotiation_clone` copies Opportunity_Type + Additional_Costs.
5. Uplift on every Draft save (in `qte_evaluate_approval`, after the clone guard): base line cost = Vendor_Unit_Price × Purchase_Qty ÷ Quantity (= BoM Line_Cost ÷ Qty, FIELD_DICTIONARY §7 "List Price = effective unit cost incl. waste + tender uplift"); uplift % = Σ Amount ÷ Σ (base × Quantity); List Price = base × (1 + uplift). Recomputed from the base each time → never applied twice.

## Built (2026-11-09)
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| Opportunity Type | field (Quotes, Pick List, same Global Set as Deals) | `Opportunity_Type` | Section System Info, RO for non-Admin. Written by `qte_create_from_boms` from the Deal; copied by `qte_create_negotiation_clone`. |
| Additional Costs | subform (Quotes, own section) | `Additional_Costs` | Cost Type (Lookup → Cfg_Cost_Types, Req) `Cost_Type` · Amount (Currency, Req) `Amount` · Additional Notes (Single Line 255) `Additional_Notes`. Max rows 10; Quoted Items max rows 200 → 190 (Zoho: max 200 rows over all subforms of a module — Observed). |
| LRQuotesTender | layout rule (Quotes) | `LRQuotesTender` | Opportunity Type is Tender → show section Additional Costs. Works (Observed). |
| qte_apply_tender_uplift | function (standalone, `string quote_id`) | `qte_apply_tender_uplift` | Tender only. base = Vendor_Unit_Price × Purchase_Qty ÷ Quantity; uplift = Σ Amount ÷ Σ (base × Quantity); List_Price = base × (1 + uplift), round 2; PUT v6 with `"trigger": []`. Vendor_Unit_Price unchanged. Code: `src/deluge/qte_apply_tender_uplift.dg`. |
| qte_evaluate_approval | function — changed | | Tender quote → `qte_apply_tender_uplift` after the clone guard, quote read again, then margins. |
| qte_create_from_boms / qte_create_negotiation_clone | functions — changed | | Opportunity_Type written / copied; the clone also copies the Additional_Costs rows. |
| qte_clone_guard / qte_validate_lines | function / Client Script — changed | | On a Tender quote List Price is not compared with the parent (it is set by the uplift from the locked vendor fields). |

## Deviations from the task
- **Opportunity Type field on Quotes** (not in FIELD_DICTIONARY §7) — Eid's Q3 decision; to be added to the dictionary.
- **Notes column = `Additional_Notes`** — Zoho refuses the reserved label "Notes" (as on BoMs).
- **Quoted Items row limit 190** (was 200) — Zoho allows 200 rows over all subforms of a module; Additional Costs = 10. Numbers to confirm (Q4).

## Tests
| Test ID | Result | Note |
|---|---|---|
| M15-T1 | PASS | TEST M12 Tender Deal → BoM Switch 10 × 2,650 + Cable 10 (waste 10 %) × 100 → `QT-2026-0042-V2`, Opportunity Type Tender, Additional Costs shown. Additional Costs: Customs 2,760 (= 10 % of 27,600 item cost) → Switch List Price 2,650 → **2,915.00**, Cable 110 → **121.00** (+10 % each); Selling 4,081.00 / 169.40 (Markup 40); Margin Reduction 0, Effective Margin 40. |
| Clone copies costs | PASS | `QT-2026-0042-V2` → Submit → Send → Negotiate → `QT-2026-0042-V2-Clone-V1`: Opportunity Type Tender, Additional Costs Customs 2,760, List Price 2,915 / 121, Grand Total 42,504. |
| M15-T2 | PASS | Clone → Submit → Send → acceptance (Signed Quote + file → flag set by G-03 `qte_set_acceptance_flag`) → Accept → Convert › Sales Order: Ordered Items = 2 lines (Switch, Cable), **no additional-cost line and no Additional Costs section**. |

4. **Q4 — row limits:** Quoted Items 190 + Additional Costs 10 (Zoho max 200 per module). OK?

## Finding for Eid / Gad (Observed 2026-11-09, not an M-15 change)
The native **Convert › Sales Order** copies the line **List Price** (= cost incl. tender uplift: Switch 2,915, Cable 121) and the SO **Amount = Qty × List Price** (29,150 / 1,210) — i.e. the SO shows the **cost**, not the selling price (quote Selling 4,081 / 169.40, Grand Total 42,504). Selling Unit Price / Markup are quote-only fields. Whoever owns the SO (G-03 / G-04, Gad) should decide how the SO gets the selling price; POs keep using Vendor_Unit_Price (unchanged).

## Test records (not deleted)
Deal `TEST M12 Tender Deal`, its BoM (Switch + Cable), `QT-2026-0042-V1/V2` (Tender), `QT-2026-0042-V2-Clone-V1` (Accepted), its Sales Order (Waiting for POs).
