# G-07 — Mid-check (Eid approved 2026-11-03 18:58)
Org checked via MCP 18:30–18:55. Report matches the org. Your D1–D12 list is correct — very good work. Do D1, D3, D4, D6, D7, D9, D10, D12 as you wrote them, with these answers:

| # | Decision |
|---|---|
| D2 | **Keep `Deals`** (no rename). FIELD_DICTIONARY §12 updated. |
| D11 | **Keep** Currency + Exchange Rate (currency fields need them) — move them to **System Info**. Other default fields stay Unused. |
| Q16 | **Approved:** delete + recreate `Technical_Submission_Deadline` as **Date/Time** and `GoNoGo.Criterion` as **Lookup → Cfg_GoNoGo_Criteria** (Weight Read Only). Only TEST records use them. Delete each field one at a time; then update `tnd_validate_deadline` (compare with `zoho.currenttime`) and `tnd_create_for_deal` (Criterion = criterion **id**). |
| Q15 | Technical_Submission_Deadline and Issuing_Authority: **not** mandatory in the layout. Mandatory in the **During** of transition **RFP Study → Go Decision**. |
| Q7 | OK: Tender Reference No = Deal Name at auto-create (Draft); user changes it when the booklet arrives. |
| Q12 | Tender_Phase default = **RFP Study**. |
| Q9 | Award section only for Technically Qualified / Awarded (as built). |
| Q14 | Option **(a)**: `tnd_validate_phase` also blocks **Awarded** without `Award_Letter`. |
| Q11 | Build in G-07: **Record Locking Configuration** on Tenders — lock the Compliance Matrix (or the record, if Zoho cannot lock one subform — report) from **Envelopes Submitted** on. |
| Q8 | Allowed: workflow `WF_Deals_Create_Tender` on Deals (Create, Opportunity_Type = Tender) → `tnd_create_for_deal`. Only this workflow on Deals. |
| Q3 | **Draft until client answers CQ-38:** No-Go → `Other` · Lost → `Competitor` · Cancelled → `Budget Cancelled`; Loss_Competitor empty. Test and report: does setting Deal Stage = Closed Lost by API work while BP_Deals_Stage is active (Not Verified)? If refused → stop and tell Eid. |
| Q17 | Open quotes: Marwan moves the quote-closing part of `dl_mark_as_lost` into a Standalone `dl_close_open_quotes(deal_id)` (task **M-16**). After M-16 is Ready, `tnd_close_deal` calls it. Until then leave a `// TODO M-16` line, do not copy the logic. |
| Q5 | "RFP Study blocks Deal → Solution Design" = Marwan, task **M-16**. |
| Other owners | Submit Envelopes / Technically Qualified / Award / Lost / Cancel = Record Owner (Draft, like CQ-37). |
| Empty matrix | Yes, 0 rows blocks Envelopes Submitted. |
| GM exception | Waits for A-06 (`shr_get_setting`). |
