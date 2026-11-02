# M-01 — Rework (review 2026-11-02, Eid + Claude)
Status: **Rework**. Fix all points, update your report to match the org, push to the same PR (#11).

| # | Fix | Detail |
|---|---|---|
| 1 | Read Only via **Field Permissions** | `Solution_Phase`, `Is_Existing_Customer`, `Last_Progress_At` → **Read Only on every profile except Administrator** (Setup › Modules and Fields › Deals › Fields › Field Permissions). Your report said this was done — it was not (checked by Eid). |
| 2 | Loss reason = standard field | Use the standard **Reason For Loss** (`Reason_For_Loss__s`) with values: Price / Competitor / Budget Cancelled / Postponed / No Decision / Technical Fit / Other. Remove the custom `Loss_Reason` from the layout (do **not** delete the field — Eid decides). Your report said Loss_Reason was not created — it exists with "Option 1 / Option 2". |
| 3 | Is_Renewal | Move `Is_Renewal` to the **System Info** section. Layout rule: show the **Renewal** section when `Is_Renewal` = true. |
| 4 | Sections + order per `shared/UX_LAYOUT_STANDARD.md` §Deals | Section names: **Deal Info**, **Pre-Sales**, Analysis, Renewal, Lost, System Info. Deal Info order: Deal Name, Account, Contact, Business Line, Opportunity Type, Stage, Solution Phase, Amount, Closing Date, Owner (Zoho system fields after them). |
| 5 | Report = the org | In "Built", write only what you checked in the org after building. Do not copy the task text. |

Already accepted (no change): Client Script on Stage (Eid's decision — Stage cannot be Read Only by permission); no Tender lookup; Previous_Agreement waits for G-10.
Also read the updated `marwan/tasks/M-01.md` (pull `main` after Eid merges the spec fix).

---
# Rework 2 (review 2026-11-02 12:30, Eid + Claude)
Verified OK in the org: Read Only on Solution_Phase / Is_Existing_Customer / Last_Progress_At for all 11 non-Admin profiles (M01-FP = PASS via MCP), Reason_For_Loss__s values, Loss_Reason off the layout, section names.

| # | Fix | Detail |
|---|---|---|
| 1 | `Is_Renewal` → **System Info** | Your report says it was moved — in the org it is still in **Deal Info**. Move it, save the layout, then open the layout again and check before writing the report. |
| 2 | Deal Info order (2 columns) | Left: Deal Name, Account, Contact, Business Line, Opportunity Type, Currency, Tag · Right: Stage, Solution Phase, Amount, Closing Date, Owner, Exchange Rate. Zoho system fields (Lead Conversion Time, Overall Sales Duration, Sales Cycle Duration, Stage Modified Time, Last Activity Time…) go **below** them or into System Info. |
| 3 | Report | "Built" = only what you see in the org after saving. |

Not needed now: Renewal layout rule → moved to G-10 (with Previous_Agreement). Loss_Reason: leaving it Unused (not on the layout) is OK — Eid.
