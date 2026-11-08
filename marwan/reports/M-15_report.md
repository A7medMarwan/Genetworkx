# Report — M-15 — Tender Additional Costs on Quote
Developer: Marwan · Date: 2026-11-08 · Status: In Progress — **stopped after the first step (question for Eid)**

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
