# Report — G-07 — Tenders module + sync
Developer: Gad · Date: 2026-11-03 · Status: Partial (module, subforms, deadline validation, Award layout rule done; permissions, blueprint and sync pending)

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| Tenders | module | `Tenders` | Label "Tenders" (singular "Tender"). Layout "Standard". Settings URL shows `CustomModule11`; API name confirmed `Tenders` |
| Tender Reference No | field (record name, single line) | `Name` | Section: Tender Info. Mandatory (Zoho record name) — see Q7 |
| Deal | field (lookup → Deals) | `Deals` | Section: Tender Info. Mandatory. Label "Deal", API name kept as CRM generated it |
| Issuing Authority | field (single line) | `Issuing_Authority` | Section: Tender Info |
| Booklet Cost | field (currency) | `Booklet_Cost` (to confirm in API Names) | Section: Tender Info |
| Estimated Value | field (currency) | `Estimated_Value` (to confirm in API Names) | Section: Tender Info |
| Tender Phase | field (pick list) | `Tender_Phase` | RFP Study, Go Decision, Envelopes Submitted, Technically Qualified, Awarded, Lost, Cancelled. Section: Tender Info |
| Technical Submission Deadline | field (date) | `Technical_Submission_Deadline` | Section: Dates (first) |
| Financial Opening Date | field (date) | `Financial_Opening_Date` | Section: Dates |
| GoNoGo | subform | `GoNoGo` | Own section. Fields: Criterion → `Criterion` (single line), Weight Percent → `Weight_Percent` (percent), Criterion Score → `Criterion_Score` (number) |
| GoNoGo Score | field (decimal) | `GoNoGo_Score` | Section: Go / No-Go |
| GM Decision | field (pick list) | `GM_Decision` | Go, No-Go (Draft — Q2). Section: Go / No-Go |
| Compliance Matrix | subform | `Compliance_Matrix` | Own section. Primary field = `Clause_No`. Fields: Clause No → `Clause_No` (single line), Required Spec → `Required_Spec` (multi-line small), Status → `Status` (pick list: Compliant / Non-Compliant / Alternative), Proposed Alternative → `Proposed_Alternative` (multi-line small), Datasheet → `Datasheet` (file upload) |
| Award Letter | field (file upload) | `Award_Letter` | Section: Award |
| Award Value | field (currency) | `Award_Value` | Section: Award |
| Award Date | field (date) | `Award_Date` | Section: Award |
| Award | layout rule | `Award` | When Tender Phase IS Technically Qualified, Awarded → Show Section Award (Q9 open: also after Lost/Cancelled?) |
| Default Zoho section | layout | — | "Tenders Information" kept with system fields Created By, Tenders Owner, Currency, Modified By, Exchange Rate (Currency/Exchange Rate needed by the currency fields). Tenders Image turned off. Email, Secondary Email, Email Opt Out, Connected To moved to Unused (not deleted) |
| Permissions on Tenders | profile permissions | n/a | Delete OFF on the 10 non-Administrator profiles; Export and Assignment Rules & Threshold checked off (Gad, 2026-11-03) |
| Deadline validation | validation rule (Validate using Function, Validate On: Field Verify and Save) | on `Technical_Submission_Deadline` | Calls `tnd_validate_deadline` |
| tnd_validate_deadline | function (validation rule) | `tnd_validate_deadline` | `src/deluge/tnd_validate_deadline.dg`. Argument `crmAPIRequest` = CRM-API-Request. Error when the deadline is today or earlier (spec §9: "> today"); empty deadline allowed (auto-created Tender); checked only on create or when the deadline changes |
| tnd_close_deal | function (standalone) | `tnd_close_deal` | `src/deluge/tnd_close_deal.dg` — UNTESTED. Blueprint After-action on GM No-Go Decision / Mark as Lost / Cancel Tender: Deal Stage → Closed Lost, logs `Deal_Lost_From_Tender`. **DRAFT values** (Q3 open): Reason_For_Loss__s = Other, Loss_Competitor empty. Does not close open quotes (logic in M-02 `dl_mark_as_lost`) |
| tnd_calc_gonogo_score | function (standalone) | `tnd_calc_gonogo_score` | `src/deluge/tnd_calc_gonogo_score.dg` — UNTESTED, not yet in the org. GoNoGo_Score = Σ(Weight_Percent × Criterion_Score) ÷ 100; writes only when the value changes. Called by workflow `WF_Tenders_CreateEdit_GoNoGoScore` |
| tnd_sync_from_deal | function (standalone) | `tnd_sync_from_deal` | `src/deluge/tnd_sync_from_deal.dg` — TESTED (see Tests), saved in the org. Replaces the M-02 stub (same signature, called by `dl_mark_as_lost`): Deal Lost → Tender_Phase = Lost (skips if already Lost/Cancelled), logs `Tender_Lost_From_Deal`. Updates only the Tender → no loop |
| tnd_validate_phase | function (validation rule on `Tender_Phase`) | `tnd_validate_phase` | `src/deluge/tnd_validate_phase.dg` — TESTED (G07-T3). Validation rule on Tender_Phase, Validate On = Save Only (needs the subform rows, which arrive on save). Blocks Envelopes Submitted when the Compliance Matrix has no rows or a row without Status / Datasheet (G07-T3). Sent-quote part not built (Q4) |
| BP_Tenders_Phase | blueprint (Draft — not published) | `BP_Tenders_Phase` | Tenders / Standard / Tender_Phase. States: RFP Study, Go Decision, Envelopes Submitted, Technically Qualified, Awarded + Lost, Cancelled. Transitions: RFP Study → Go Decision `GM Go Decision` (Owner: role Managing Director/GM; During/After empty until Q1/Q2), Go Decision → Envelopes Submitted `Submit Envelopes`, Envelopes Submitted → Technically Qualified `Mark as Technically Qualified`, Technically Qualified → Awarded `Award Tender` (During: Award Value, Award Date mandatory — Award Letter not offered, see Deviations). Other owners: Record Owner (Draft, Q13). Saved as Draft. Also RFP Study → Lost `Mark as Lost` and RFP Study → Cancelled `Cancel Tender` (from RFP Study only so far — to become Common Transitions; After-action Deal Lost pending Q3). Pending: GM Go/No-Go During (Q1/Q2), No-Go (Q10) |
| tnd_create_for_deal | function (standalone) | `tnd_create_for_deal` | `src/deluge/tnd_create_for_deal.dg` — UNTESTED. Creates the Tender of a Tender-type Deal; idempotent (returns the existing Tender); copies Criterion + Weight_Percent rows from `Cfg_GoNoGo_Criteria` into `GoNoGo` (no rows in config → no Tender + log line, no default in code); Tender_Phase = RFP Study; logs `Tender_Created` via `shr_gov_log_event` |

Pending in this task:
- `BP_Tenders_Phase` with GM decision, `tnd_sync_from_deal` (replaces Marwan's stub), Deal Lost on No-Go / Lost / Cancelled, Envelopes Submitted gate.

## Deviations from the task
- **Subforms are separate sections.** Zoho does not allow a subform inside a normal section, so "Go / No-Go" = subform `GoNoGo` + normal section "Go / No-Go" holding `GoNoGo_Score` and `GM_Decision`. Same for "Compliance Matrix".
- **`Score` → `Criterion_Score`.** Zoho refused the label "Score" in the GoNoGo subform: "This field label is a system keyword. Enter a different label." (Observed).
- **Deadline check = validation function, not criteria.** For a Date field the validation-rule criteria offer only is / isn't / is empty / is not empty — no "before today" (Observed). So the rule uses "Validate using Function" → `tnd_validate_deadline`. It checks only on create or when the deadline changes, so a Tender can still be edited after its deadline has passed. Deadline = today is blocked (spec §9 "> today").
- **Award Letter not mandatory in the Award Tender transition.** Blueprint "During" does not offer the File Upload field `Award_Letter` (Observed; Zoho note: "Notes and Attachments have been moved to +Add > Associated Items"). Only Award Value + Award Date are mandatory there — see Q14.
- **Built before Q3 was answered (Gad decision, to keep moving):** `tnd_close_deal` writes Reason_For_Loss__s = "Other" and no Loss_Competitor — Draft, one line to change when Eid answers.
- `tnd_sync_from_deal` now also skips a Tender in **No-Go** (it already closed its Deal), so a GM No-Go is not overwritten to Lost.
- **Field types chosen by me** (the spec gives none): dates = Date, values/costs = Currency, GoNoGo_Score = Decimal, Criterion_Score = Number, Required Spec / Proposed Alternative = Multi Line (Small).

## Observed while building (for the team)
- A subform cannot be saved without a primary field: "Layout cannot be saved: In order to save the layout, the subform primary field must be selected for - Compliance Matrix." Selecting `Clause_No` as primary worked after the subform fields were complete; layout saved.
- File Upload field inside a subform (`Datasheet`) is accepted and the layout saves. Uploading a file in a record: not tested yet.
- Max 2 subforms per module: Tenders uses both (`GoNoGo`, `Compliance_Matrix`).

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| G07-T1 | PASS | (a) New Tender with deadline before today → save refused with "Technical Submission Deadline must be after today." (b) Edit of `TEST G07 Tender 1` (Deal `test1`): deadline changed to Nov 2, 2026 → refused with the same message. Function logs: status 200 / Success; Failures tab empty (a returned validation error is not a function failure — Observed). Not yet checked: editing another field of a Tender whose deadline has already passed (must save) — possible from 2026-11-04 with a Tender whose deadline is 2026-11-04 |
| G07-T2 | NOT RUN | Deal sync not built yet |
| G07-T3 | PASS | Tender `TEST G07 Deal 2` (made by `tnd_create_for_deal` from Deal `TEST G07 Deal 2`), phase changed by Edit (blueprint not published): (1) empty Compliance Matrix → refused "Envelopes Submitted needs the Compliance Matrix filled." (2) row Clause 1 + Status, no Datasheet → refused "Compliance Matrix clause 1 needs a Status and a Datasheet." (3) Datasheet file uploaded → saved. (4) edit of another field while already Envelopes Submitted → saved. Re-test through the `Submit Envelopes` transition after the blueprint is published (Not Verified that validation rules fire on transitions) |
| tnd_create_for_deal | PASS (first run) | `TEST G07 Deal 1` (Type = Tender) → Tender `TEST G07 Deal 1` (id 7668347000000859001), Tender Phase = RFP Study, 4 GoNoGo rows from config: Profit Margin, Competitive Landscape, Cash Flow Impact, Technical Feasibility — 25 each. Observed: Created By / Tenders Owner = GNetworkx (org owner) when run from Execute. Governance_Log: one `Tender_Created` row (05:40 PM). Second run (same id, no duplicate): to confirm |
| tnd_sync_from_deal | PASS | `TEST G07 Deal 1` → Mark as Lost (Reason Competitor, Loss Competitor "TEST G07") → its Tender: Tender Phase RFP Study → **Lost**. Governance_Log: `Mark_as_Lost` (Deal) + `Tender_Lost_From_Deal` (Tender), both 05:47 PM. Observed: Tender_Phase can be changed by API (tested before BP_Tenders_Phase exists — re-test after the blueprint is published) |

## FIELD_DICTIONARY §12 alignment (binding since 2026-11-03 — dictionary wins over the task)
The module was built before FIELD_DICTIONARY was merged. Differences found and what is done about them:

| # | Dictionary says | Built | Action |
|---|---|---|---|
| D1 | Tender Phase values include **No-Go** (after Go Decision); Req; RO | No-Go missing | Add value No-Go; Req; RO in Field Permissions |
| D2 | Deal lookup API name `Deal`, unique (1:1) | `Deals` | Rename API name to `Deal` (+ update the 3 functions). 1:1 enforced by `tnd_create_for_deal` (returns the existing Tender) |
| D3 | Tender Reference No: Single Line (50), unique, Req | no unique | Length 50 + "Do not allow duplicate values" |
| D4 | Issuing Authority: Single Line (120), **Req** | optional | Req + length 120 — see Q15 |
| D5 | Technical Submission Deadline: **Date/Time**, > now, Req | Date | Needs delete + recreate (type change) → Eid's permission (Q16) |
| D6 | GoNoGo_Score RO = Σ(weight × score) ÷ 100 | no calc | `tnd_calc_gonogo_score` + workflow `WF_Tenders_CreateEdit_GoNoGoScore`; RO |
| D7 | **GM Exception Reason** (`GM_Exception_Reason`, Multi-line Small), Req when Go with score < GoNoGo_Pass_Score | missing | Add field to Go / No-Go section; the check waits for `shr_get_setting` (A-06) |
| D8 | GoNoGo.Criterion = **Lookup → Cfg_GoNoGo_Criteria**, Req | Single Line | Needs delete + recreate (type change) → Eid's permission (Q16) |
| D9 | GoNoGo Weight % RO; Score Integer 0–100, Req | `Criterion_Score` Number | Label stays "Criterion Score" (Zoho refuses "Score" — dictionary allows closest label); Req; Weight RO |
| D10 | Compliance_Matrix: Clause No (20, Req), Required Spec (Req), **Compliance Status** (Req), Datasheet (Req) | label "Status", not Req | Label → "Compliance Status"; Req flags |
| D11 | Remove Zoho default fields not listed (Currency, Exchange Rate…) → Unused | Currency + Exchange Rate on layout | Move to Unused |
| D12 | Data Sharing Private | not checked | Set / check Private |

## Questions / blockers
Answered by FIELD_DICTIONARY / Clarifications (2026-11-03): Q1 score = Σ(weight × score) ÷ 100, Score 0–100 · Q2 GM_Decision = Go / No-Go · Q4 quote status = standard `Quote_Stage` value **Sent** · Q6 bank-guarantee fields = G-08 · Q10 Tender_Phase has **No-Go** · Q13 Go/No-Go owner = role Managing_Director_GM.

Still open:
- **Q3 — Deal Lost from Tender:** when the Tender goes No-Go / Lost / Cancelled, which `Reason_For_Loss__s` and `Loss_Competitor` do we write? Observed: Mark as Lost refuses to save without Loss Competitor ("Loss Competitor cannot be empty.") even when there is no competitor (e.g. GM No-Go). Changing Deal `Stage` by API while BP_Deals_Stage controls it = Not Verified. **Blocks G07-T2.**
- **Q17 — Open quotes when a Tender closes the Deal:** `dl_mark_as_lost` (M-02) closes open quotes only when Mark as Lost runs from the Deal blueprint. When `tnd_close_deal` sets Closed Lost by API, quotes are not closed. Call M-02 logic from G-07, or is it not needed (no quotes before Go)?
- **Q5 — RFP Study blocks Deal → Solution Design:** this is a condition inside Marwan's BP_Deals_Stage (M-02). Who adds it?
- **Q7 — Tender Reference No** is Req + unique, but when the Tender is auto-created the booklet reference is not known. `tnd_create_for_deal` puts the Deal Name for now (marked DRAFT in code). OK?
- **Q8 — Manual Tender-type Deals:** calling `tnd_create_for_deal` needs a workflow on Deals (Marwan's module). Allowed?
- **Q9 — Award section:** show only for Technically Qualified / Awarded, or also when Lost / Cancelled after Technically Qualified?
- **Q11 — Compliance Matrix lock** after Envelopes Submitted is in spec §9 / DECISION_LOG but not in the G-07 build list. Build it in G-07?
- **Q12 — Tender Phase default:** a manually created Tender shows `-None-`. Set the field default = RFP Study?
- **Q14 — Award Letter on Awarded:** Blueprint cannot make the `Award_Letter` file field mandatory. Options: (a) extend `tnd_validate_phase` to block Awarded without Award_Letter, (b) Associated Items › Attachments, (c) leave it optional. Which one?
- **Q15 — Required fields vs auto-create:** dictionary makes Issuing Authority and Technical Submission Deadline Req, but `tnd_create_for_deal` creates the Tender at Lead conversion / Deal create when these are not known. Zoho layout-mandatory fields may refuse the API insert (Not Verified). Make them Req only in the UI / blueprint, or fill them later?
- **Q16 — Type changes (D5, D8):** Zoho does not change a field's type in place. OK to delete + recreate `Technical_Submission_Deadline` (Date → Date/Time) and `GoNoGo.Criterion` (Single Line → Lookup)? Only TEST records use them.
- Other transition owners (Submit Envelopes, Technically Qualified, Award, Lost, Cancel) = Record Owner (Draft, same as Deals CQ-37) — not in dictionary §1. OK?
- Interpretation: an empty Compliance Matrix (0 rows) also blocks Envelopes Submitted ("complete compliance matrix").
- `shr_get_setting` (A-06) not Ready → GM exception check (score < GoNoGo_Pass_Score) waits for it (same as M-03 F7).

## Placeholders still open
- (none)
