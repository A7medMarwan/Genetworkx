# Report — G-12 — Sales Targets + KPI data + Incentives
Developer: Gad · Date: 2026-11-04 · Status: Partial (all built and tested; Incentives blocked — Question 1)

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| Sales Targets | Module (custom) | `Sales_Targets` | Label has a space (Zoho does not accept an underscore in a module name) |
| Target No | Field (primary, Auto-Number) | `Name` | Prefix `ST-`, starts 0001. The default "Sales Targets Name" field was converted; hidden on create/edit (Zoho) |
| Sales Rep | Field (User), Req | `Sales_Rep` | Data type shown by Zoho: UserLookup |
| Year | Field (Number / Integer), Req | `Year` | |
| Quarter | Field (Pick List), Req | `Quarter` | Q1 · Q2 · Q3 · Q4. Tooltip: "One target per Sales Rep + Year + Quarter" |
| Revenue Target | Field (Currency), Req | `Revenue_Target` | |
| Net Profit Target | Field (Currency), Req | `Net_Profit_Target` | |
| Avg Deal Size Target | Field (Currency) | `Avg_Deal_Size_Target` | |
| Next Quarter Revenue Target | Field (Currency) | `Next_Quarter_Revenue_Target` | |
| Layout | Layout (Standard) | n/a | Section "Sales Targets Information": Target No, Sales Rep, Year, Quarter, Revenue Target, Net Profit Target, Avg Deal Size Target, Next Quarter Revenue Target, then Zoho system fields (Owner, Created By, Modified By). Section **System Info**: Currency, Exchange Rate (see Deviations). Email, Secondary Email, Email Opt Out, Connected To → Unused (not deleted). Record image off |
| kpi_validate_target_unique | Function (Validation Rule, Deluge) | `kpi_validate_target_unique` | Validation rule on `Quarter`, Validate using Function, argument crmAPIRequest = CRM API Request. Refuses a second row for the same Sales Rep + Year + Quarter; own record excluded on Edit. Code in `src/deluge/kpi_validate_target_unique.dg` (TESTED) |
| Permissions on Sales Targets | Profile permissions | n/a | Sales Manager, Commercial Manager, Managing Director/GM: View, Create, Edit. The other 7 non-Administrator profiles: View. Delete off on all 10. Export, Mass Delete, Assignment Rules & Threshold off for the new module |
| Data Sharing | Data sharing config | n/a | Sales Targets = Public (Read Only) |
| Weekly_Target_Calls | Config row in Cfg_Settings | `Weekly_Target_Calls` | Value 10, Description "Draft — weekly target per rep (G-12)" |
| Weekly_Target_Meetings | Config row in Cfg_Settings | `Weekly_Target_Meetings` | Value 4, same Description |
| Weekly_Target_Demos | Config row in Cfg_Settings | `Weekly_Target_Demos` | Value 2, same Description |
| Weekly_Target_Followups | Config row in Cfg_Settings | `Weekly_Target_Followups` | Value 8, same Description |
| Weekly_Target_New_Leads | Config row in Cfg_Settings | `Weekly_Target_New_Leads` | Value 5, same Description |
| Weekly_Target_Proposals | Config row in Cfg_Settings | `Weekly_Target_Proposals` | Value 2, same Description |
| Weekly_Target_Deals | Config row in Cfg_Settings | `Weekly_Target_Deals` | Value 1, same Description. Cfg_Settings now has 22 rows; the 15 existing rows were not changed |
| Incentives for Zoho CRM | Extension | — | **NOT BUILT — not found in the org (Question 1).** No plans or rules (CQ-34) |

## Deviations from the task
1. **Year field added.** The task's field list has no Year; FIELD_DICTIONARY §14 has `Year` (Integer, Req) and makes the unique check Sales Rep + Year + Quarter. Dictionary wins → built as in the dictionary.
2. **Currency + Exchange Rate kept (System Info section).** FIELD_DICTIONARY §0 says remove them, but Zoho refuses: "Before removing the Exchange Rate field, please remove all the fields of type Currency…" (the 4 target fields are Currency per §14). Kept in a last section **System Info**, same as Tenders (G-07 D11).

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| G12-T1 step 1 — first target | PASS | ST-0001: Mohamed Gad, 2026, Q1, Revenue 1,000, Net Profit 100 → saved |
| G12-T1 step 2 — duplicate rep + year + quarter | PASS | Same rep, 2026, Q1 → refused: "A target already exists for this Sales Rep in Q1 2026." |
| G12-T1 step 3 — other quarter | PASS | ST-0002: same rep, 2026, Q2 → saved |
| G12-T1 step 4 — edit own record | PASS | ST-0001 Revenue 1,000 → 2,000 → saved (own record not matched) |
| G12-T1 step 5 — edit into a duplicate | PASS | ST-0002 Quarter Q2 → Q1 → refused with the same message |

Execution log: 5 runs, all 200. `Sales_Rep` arrives in crmAPIRequest as JSON text `{"full_name","name","id"}`.

## Questions / blockers
1. **Incentives for Zoho CRM not found (blocker).** Searched 2026-11-04: Marketplace › All Extensions for "Incentives" / "Incentives for" → only third-party apps (Commission Craft, Xoxoday rewards, Reward Rally), none installed. Installed tab: only Zoho Finance Suite and Build Custom Apps. Setup search "Incentive" → "No results match". DECISION_LOG C10 says it is available in the client's edition. Which extension / edition should be used? (Observed only, Not Verified: Setup › General has **Motivator** — not opened or changed.)
2. **Section order:** UX_LAYOUT_STANDARD §3 has no Sales Targets entry. Built one section in dictionary order + System Info. OK?
3. **CQ-34:** Incentives plans/rules not built (task: no commission rules until CQ-34).
4. Test rows ST-0001 and ST-0002 stay in the org (no-delete rule) — delete by ID later if Eid wants.

## Placeholders still open
- (none)
