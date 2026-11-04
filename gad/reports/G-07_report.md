# Report — G-07 — Tenders module + sync
Developer: Gad · Date: 2026-11-04 · Status: Partial (mid-check 2026-11-03 applied; Deal-closing tests stopped; phase checks fail through Blueprint — see Questions / blockers)

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| Tenders | module | `Tenders` | Label "Tenders" (singular "Tender"). Layout "Standard". Settings URL shows `CustomModule11` |
| Tender Reference No | field (record name, single line) | `Name` | Section: Tender Info. Max 50, Do not allow duplicate values (D3). Deal Name at auto-create (Draft, Q7 OK); user changes it when the booklet arrives |
| Deal | field (lookup → Deals) | `Deals` | Section: Tender Info. Mandatory. API name `Deals` kept (Eid, D2) |
| Issuing Authority | field (single line) | `Issuing_Authority` | Section: Tender Info. Max 120 (D4). Not mandatory in layout (Q15); mandatory in the GM Go Decision During |
| Booklet Cost | field (currency) | `Booklet_Cost` | Section: Tender Info |
| Estimated Value | field (currency) | `Estimated_Value` | Section: Tender Info |
| Tender Phase | field (pick list) | `Tender_Phase` | RFP Study, Go Decision, No-Go, Envelopes Submitted, Technically Qualified, Awarded, Lost, Cancelled. Section: Tender Info. Default RFP Study (Q12). Read Only on the 10 non-Administrator profiles |
| Technical Submission Deadline | field (date/time) | `Technical_Submission_Deadline` | Section: Dates (first). Recreated as Date/Time 2026-11-04 (Q16); same API name |
| Financial Opening Date | field (date) | `Financial_Opening_Date` | Section: Dates |
| GoNoGo | subform | `GoNoGo` | Own section. Criterion → `Criterion` (Lookup → Cfg_GoNoGo_Criteria, recreated 2026-11-04, Q16; mandatory), Weight Percent → `Weight_Percent` (percent; Read Only on the 10 non-Administrator profiles), Criterion Score → `Criterion_Score` (number; mandatory, D9) |
| GoNoGo Score | field (decimal) | `GoNoGo_Score` | Section: Go / No-Go. Read Only on the 10 non-Administrator profiles |
| GM Decision | field (pick list) | `GM_Decision` | Go, No-Go. Section: Go / No-Go |
| GM Exception Reason | field (multi-line small) | `GM_Exception_Reason` | Section: Go / No-Go. Shown (optional) in GM Go Decision; "Req when score < GoNoGo_Pass_Score" waits for A-06 |
| Compliance Matrix | subform | `Compliance_Matrix` | Own section. Primary field = `Clause_No`. Clause No → `Clause_No` (max 20), Required Spec → `Required_Spec`, Compliance Status → `Status` (label changed, D10; Compliant / Non-Compliant / Alternative), Proposed Alternative → `Proposed_Alternative`, Datasheet → `Datasheet` (file upload). Clause No, Required Spec, Compliance Status, Datasheet mandatory (D10) |
| Award Letter / Award Value / Award Date | fields (file upload / currency / date) | `Award_Letter`, `Award_Value`, `Award_Date` | Section: Award |
| Award | layout rule | `Award` | Tender Phase IS Technically Qualified, Awarded → Show Section Award (Q9: as built) |
| System Info | section (last) | — | Currency + Exchange Rate (D11). "Tenders Information": Created By, Tenders Owner, Modified By. Tenders Image off. Email, Secondary Email, Email Opt Out, Connected To → Unused (not deleted) |
| Permissions on Tenders | profile permissions | n/a | Delete OFF on the 10 non-Administrator profiles; Export and Assignment Rules & Threshold off. Data Sharing: Tenders = Private (D12) |
| Deadline validation | validation rule (function, Field Verify and Save) | on `Technical_Submission_Deadline` | Calls `tnd_validate_deadline`. Re-associated after the field was recreated |
| Phase validation | validation rule (function, Save Only) | on `Tender_Phase` | Calls `tnd_validate_phase` (Save Only: needs the subform rows, which arrive on save) |
| BP_Tenders_Phase | blueprint (published 2026-11-04) | `BP_Tenders_Phase` | Tenders / Standard / Tender_Phase. `GM Go Decision` RFP Study → Go Decision (owner role Managing Director/GM; During: Technical Submission Deadline + Issuing Authority mandatory (Q15), GM Exception Reason optional; After: GM Decision = Go) · `GM No-Go Decision` RFP Study → No-Go (owner GM; After: GM Decision = No-Go + `tnd_close_deal`) · `Submit Envelopes` Go Decision → Envelopes Submitted · `Mark as Technically Qualified` · `Award Tender` (During: Award Value, Award Date mandatory) · Common `Mark as Lost` → Lost and `Cancel Tender` → Cancelled (After: `tnd_close_deal`). Non-GM owners = Record Owner (Draft, Eid OK) |
| WF_Deals_Create_Tender | workflow | `WF_Deals_Create_Tender` | Deals, on Create, Opportunity Type is Tender → `tnd_create_for_deal_wf` (Q8). Only workflow on Deals |
| WF_Tenders_CreateEdit_GoNoGoScore | workflow | `WF_Tenders_CreateEdit_GoNoGoScore` | Tenders, Create or Edit (repeat on every edit), all Tenders → `tnd_calc_gonogo_score` (D6) |
| tnd_create_for_deal | function (standalone) | `tnd_create_for_deal` | `src/deluge/tnd_create_for_deal.dg`. Creates the Tender of a Tender-type Deal; idempotent (returns the existing Tender); GoNoGo rows from `Cfg_GoNoGo_Criteria` (v2: Criterion = criterion id for the Lookup — TESTED); Tender_Phase = RFP Study; logs `Tender_Created` |
| tnd_create_for_deal_wf | function (automation) | `tnd_create_for_deal_wf` | `src/deluge/tnd_create_for_deal_wf.dg` — TESTED. Argument deal_id = Deals › Deal Id. Only forwards to `tnd_create_for_deal` (workflows accept Automation functions only) |
| tnd_validate_deadline | function (validation rule) | `tnd_validate_deadline` | `src/deluge/tnd_validate_deadline.dg`. v1 (Date) and v2 (Date/Time, > now with `zoho.currenttime`) TESTED. Checks only on create or when the deadline changes; empty allowed (auto-created Tender) |
| tnd_validate_phase | function (validation rule) | `tnd_validate_phase` | `src/deluge/tnd_validate_phase.dg`. Envelopes Submitted needs ≥ 1 Compliance row, each with Compliance Status + Datasheet; Awarded needs `Award_Letter` (Q14 option a). Works on Edit; **does not stop Blueprint transitions** (see Tests / Questions). Sent-quote part (`Quote_Stage` = Sent) not built yet |
| tnd_calc_gonogo_score | function (automation) | `tnd_calc_gonogo_score` | `src/deluge/tnd_calc_gonogo_score.dg` — TESTED. Made Automation (workflows accept Automation only). Argument tender_id = Tenders › Tender Id. GoNoGo_Score = Σ(Weight_Percent × Criterion_Score) ÷ 100; writes only when the value changes |
| tnd_sync_from_deal | function (standalone) | `tnd_sync_from_deal` | `src/deluge/tnd_sync_from_deal.dg`. Replaces the M-02 stub (called by `dl_mark_as_lost`): Deal Lost → Tender_Phase = Lost (skips No-Go / Lost / Cancelled), logs `Tender_Lost_From_Deal`. TESTED before the blueprint was published; after publishing the same refusal as Deals is expected (not run) |
| tnd_close_deal | function (automation) | `tnd_close_deal` | `src/deluge/tnd_close_deal.dg`. Argument tender_id (Int) = Tenders › Tender Id. First Standalone version (used nowhere) deleted by Gad, recreated as Automation. Tender No-Go / Lost / Cancelled → Deal Stage = Closed Lost with Draft reason (CQ-38): No-Go → Other, Lost → Competitor, Cancelled → Budget Cancelled; Loss_Competitor empty; `// TODO M-16` for `dl_close_open_quotes`. **Refused by Zoho** (see Questions / blockers) |

## Deviations from the task
- **Subforms are separate sections.** Zoho does not allow a subform inside a normal section, so "Go / No-Go" = subform `GoNoGo` + normal section "Go / No-Go". Same for "Compliance Matrix".
- **`Score` → `Criterion_Score`.** Zoho refused the label "Score": "This field label is a system keyword. Enter a different label." (Observed). Dictionary allows the closest label.
- **Deadline check = validation function.** Date criteria offer only is / isn't / is empty / is not empty (Observed) → `tnd_validate_deadline`.
- **Award Letter not in the Award Tender transition.** Blueprint "During" does not offer File Upload fields (Observed) → checked in `tnd_validate_phase` instead (Q14 option a) — which does not run on transitions (see Questions).
- **Blueprint actions need Automation functions.** Blueprint After (and workflows) list Automation functions only (Observed) → `tnd_close_deal` and `tnd_calc_gonogo_score` are Automation; `tnd_create_for_deal_wf` forwards the workflow call to the Standalone `tnd_create_for_deal` used by A-13.
- **Field types chosen by me** where the spec had none: Booklet Cost / Estimated Value / Award Value = Currency, Award Date / Financial Opening Date = Date, Criterion Score = Number, Required Spec / Proposed Alternative = Multi Line (Small).

## Observed while building (for the team)
- A subform cannot be saved without a primary field ("the subform primary field must be selected for - Compliance Matrix").
- File Upload inside a subform (`Datasheet`) works: layout saves, files upload, the validation reads it.
- Max 2 subforms per module: Tenders uses both.
- A returned validation error shows as status 200 / Success in the function logs; the Failures tab stays empty.
- **A record inside a Blueprint refuses an API update of the blueprint field:** `zoho.crm.updateRecord("Deals", …, Stage = Closed Lost)` → `{"code":"RECORD_IN_BLUEPRINT","details":{"api_name":"Stage"},"message":"Stage cannot be updated as it is in blueprint"}` (Execute of `tnd_close_deal` on Tender `TEST G07 Deal 3`, 2026-11-04 10:46).
- Functions run from Execute create records as GNetworkx (org owner).
- **A function validation rule on `Tender_Phase` does not stop a Blueprint transition** (2026-11-04): `Submit Envelopes` with an empty Compliance Matrix and `Award Tender` without Award Letter both went through; the same rule refuses a normal Edit (G07-T3, 2026-11-03).
- A mandatory subform field (`Criterion_Score`) is not enforced on API create: `tnd_create_for_deal` still creates the 4 rows without a score (`TEST G07 Deal 6`).
- Record Locking Configuration has no option to lock one subform. It has "Fields allowed to be modified" (fields left editable on a locked record).
- Read Only on a subform field (Weight Percent) is set from the field's Set Permission in the layout.

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| G07-T1 | PASS | v1 (Date) 2026-11-03. v2 (Date/Time) 2026-11-04: `TEST G07 Tender 2` with today 07:30 AM → "Technical Submission Deadline must be in the future." |
| G07-T2 | NOT RUN — blocked | `TEST G07 Deal 3` → GM No-Go Decision: Tender = No-Go, GM Decision = No-Go (OK), Deal stayed Discovery: Zoho refuses Stage by API (RECORD_IN_BLUEPRINT). Stopped and reported per mid-check Q3 |
| G07-T3 | FAIL | By Edit (2026-11-03, before the blueprint): empty matrix refused; row without Datasheet refused; with Datasheet saved. Through the `Submit Envelopes` transition (2026-11-04): empty matrix **went through** — the rule does not stop Blueprint transitions |
| Awarded needs Award Letter (Q14) | FAIL | `Award Tender` without Award Letter went through (same cause) |
| Close-deal tests (4) | NOT RUN — blocked | (1) GM No-Go → Deal Closed Lost (= G07-T2) · (2) Deal Mark as Lost → Tender Lost after publishing · (3) Tender Mark as Lost → Deal Closed Lost · (4) Cancel Tender → Deal Closed Lost. Blocked by the RECORD_IN_BLUEPRINT refusal (Eid's decision needed) and by M-16 (`dl_close_open_quotes`, Marwan — Not Started) |
| tnd_create_for_deal | PASS | v1: `TEST G07 Deal 1`. v2: `TEST G07 Deal 5` → 4 rows, Criterion = link to Cfg_GoNoGo_Criteria (Profit Margin, Competitive Landscape, Cash Flow Impact, Technical Feasibility), Weight 25. `TEST G07 Deal 6` → created after Criterion Score became mandatory |
| WF_Deals_Create_Tender (Q8) | PASS | New Tender-type Deal created by hand → its Tender created automatically |
| GoNoGo Score (D6) | PASS | Scores 80, 60, 70, 90 (weights 25) → GoNoGo_Score = 75 |
| tnd_sync_from_deal | PASS (before publishing) | `TEST G07 Deal 1` Mark as Lost → Tender Lost, logs `Mark_as_Lost` + `Tender_Lost_From_Deal` |

## Mid-check (2026-11-03) — what is applied
| Item | Decision (Eid) | Status |
|---|---|---|
| D1 | No-Go value | Done in org |
| D2 | Keep `Deals` | No change |
| D3 | Name length 50, unique | Done in org |
| D4 | Issuing Authority length 120, not mandatory in layout | Done in org |
| D6 | Score calc + RO | Done: Automation function + workflow, TESTED (75) |
| D7 | GM Exception Reason | Done in org; Req rule waits for A-06 |
| D9 | Criterion Score Req, Weight RO | Done in org (API create still works, see Observed) |
| D10 | "Compliance Status" label + Req flags | Done in org |
| D11 | Currency + Exchange Rate → System Info section | Done in org |
| D12 | Data Sharing Private | Done in org |
| Q16 | Recreate deadline (Date/Time) + Criterion (Lookup), one at a time | Done: both recreated, same API names; v2 code TESTED |
| Q15 | Deadline + Issuing Authority mandatory in During of RFP Study → Go Decision | Done in blueprint |
| Q12 | Tender_Phase default = RFP Study | Done in org |
| Q14 | Awarded needs Award_Letter | Code in org — **FAIL through Blueprint** (see Questions) |
| Q11 | Record Locking Configuration from Envelopes Submitted | No single-subform lock (Observed); see Questions |
| Q8 | `WF_Deals_Create_Tender` (Deals, Create, Opportunity_Type = Tender) | Done, TESTED |
| Q3 | Draft reasons (CQ-38); test Stage by API | Applied in code; **API refused → stopped** |
| Q17 / Q5 | Marwan M-16 | `// TODO M-16` in `tnd_close_deal` |

## Questions / blockers
- **BLOCKER — Deal Stage cannot be set by API while BP_Deals_Stage is active (Observed, RECORD_IN_BLUEPRINT).** Per mid-check Q3 the work on Tender → Deal closing is stopped here. The same refusal is expected for Deal → Tender (`tnd_sync_from_deal`) now that BP_Tenders_Phase is published. Possible way (needs Eid): run the other record's "Mark as Lost" transition through the Blueprint API (`PUT /{module}/{id}/actions/blueprint`) — needs a connection with module scopes (`conn_crm` has `ZohoCRM.users.READ` only) and a value for the mandatory Loss Competitor. Which way?
- **QUESTION — phase checks do not run on Blueprint transitions (Q14 + G07-T3 FAIL).** `tnd_validate_phase` refuses Envelopes Submitted / Awarded on Edit, but not when the phase changes through `Submit Envelopes` / `Award Tender`. Blueprint During cannot show the file field (Award Letter). Which way for these two checks?
- **QUESTION — Q11 record locking:** Zoho cannot lock one subform alone. It can lock the whole record (criteria Tender Phase = Envelopes Submitted) and leave chosen fields editable ("Fields allowed to be modified"). Lock the record and leave every field except the Compliance Matrix editable? Not Verified: whether a locked record still allows the next Blueprint transitions and the Award Letter upload. Automatic locking not saved yet.
- **M-16 (Marwan, Not Started):** `dl_close_open_quotes` must be Ready before `tnd_close_deal` can close open quotes.
- **A-06:** GM exception rule (score < `GoNoGo_Pass_Score` → GM Exception Reason required) waits for `shr_get_setting`.

## Placeholders still open
- (none)
