# Report — G-07 — Tenders module + sync
Developer: Gad · Date: 2026-11-05 · Status: Ready (Eid, rating 4) — follow-up 2026-11-05 (Sent quote before Submit Envelopes) done and tested, own PR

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
| GM Exception Reason | field (multi-line small) | `GM_Exception_Reason` | Section: Go / No-Go. Optional in `GM Go Decision`; **mandatory** in `GM Go Decision Exception` (round 4 fix 4) |
| Below Pass Score | field (checkbox) | `Below_Pass_Score` | Section: System Info. Read Only on the 10 non-Administrator profiles. Set by `tnd_calc_gonogo_score` = GoNoGo_Score < `shr_get_setting("GoNoGo_Pass_Score")` (= 70 in Cfg_Settings) — round 4 fix 4 |
| Compliance Matrix | subform | `Compliance_Matrix` | Own section. Primary field = `Clause_No`. Clause No → `Clause_No` (max 20), Required Spec → `Required_Spec`, Compliance Status → `Status` (label changed, D10; Compliant / Non-Compliant / Alternative), Proposed Alternative → `Proposed_Alternative`, Datasheet → `Datasheet` (file upload). Clause No, Required Spec, Compliance Status, Datasheet mandatory (D10) |
| Award Letter / Award Value / Award Date | fields (file upload / currency / date) | `Award_Letter`, `Award_Value`, `Award_Date` | Section: Award |
| Compliance Complete | field (checkbox) | `Compliance_Complete` | Section: System Info. Read Only on the 10 non-Administrator profiles. Set by `tnd_set_phase_flags`; Before criteria of Submit Envelopes (round 3 B2) |
| Award Letter Uploaded | field (checkbox) | `Award_Letter_Uploaded` | Section: System Info. Read Only on the 10 non-Administrator profiles. Set by `tnd_set_phase_flags`; Before criteria of Award Tender (round 3 B2) |
| Award | layout rule | `Award` | Tender Phase IS Technically Qualified, Awarded → Show Section Award (Q9: as built) |
| System Info | section (last) | — | Currency + Exchange Rate (D11); Compliance Complete + Award Letter Uploaded (round 3 B2). "Tenders Information": Created By, Tenders Owner, Modified By. Tenders Image off. Email, Secondary Email, Email Opt Out, Connected To → Unused (not deleted) |
| Permissions on Tenders | profile permissions | n/a | Delete OFF on the 10 non-Administrator profiles; Export and Assignment Rules & Threshold off. Data Sharing: Tenders = Private (D12) |
| Deadline validation | validation rule (function, Field Verify and Save) | on `Technical_Submission_Deadline` | Calls `tnd_validate_deadline`. Re-associated after the field was recreated |
| Phase validation | validation rule (function, Save Only) | on `Tender_Phase` | Calls `tnd_validate_phase` (Save Only: needs the subform rows, which arrive on save) |
| BP_Tenders_Phase | blueprint (published 2026-11-04) | `BP_Tenders_Phase` | Tenders / Standard / Tender_Phase. `GM Go Decision` RFP Study → Go Decision (owner role Managing Director/GM; During: Technical Submission Deadline + Issuing Authority mandatory (Q15), GM Exception Reason optional; After: field update `GMDecision` → GM Decision = Go — missing until 2026-11-04 round 3, added and TESTED on `TEST G07 Deal 8`) · Before criteria `Below Pass Score IS false` (round 4) · `GM Go Decision Exception` RFP Study → Go Decision (round 4 fix 4: owner GM role; Before criteria `Below Pass Score IS true`; During: Technical Submission Deadline, Issuing Authority, GM Exception Reason all mandatory; After: `GMDecision`) · `GM No-Go Decision` RFP Study → No-Go (owner GM; After: GM Decision = No-Go + `tnd_close_deal`) · `Submit Envelopes` Go Decision → Envelopes Submitted (Before criteria: Compliance Complete IS true — B2) · `Mark as Technically Qualified` · `Award Tender` (Before criteria: Award Letter Uploaded IS true — B2; During: Award Value, Award Date mandatory) · Common `Mark as Lost` → Lost and `Cancel Tender` → Cancelled from RFP Study, Go Decision, Envelopes Submitted, Technically Qualified (Go Decision onward added 2026-11-04 — before, only RFP Study; Awarded not included, see Questions) (After: `tnd_close_deal`). Non-GM owners = Record Owner (Draft, Eid OK) |
| WF_Deals_Create_Tender | workflow | `WF_Deals_Create_Tender` | Deals, on Create, Opportunity Type is Tender → `tnd_create_for_deal_wf` (Q8). Only workflow on Deals |
| WF_Tenders_CreateEdit_GoNoGoScore | workflow | `WF_Tenders_CreateEdit_GoNoGoScore` | Tenders, Create or Edit (repeat on every edit), all Tenders → `tnd_calc_gonogo_score` (D6) |
| WF_Tenders_CreateEdit_PhaseFlags | workflow | `WF_Tenders_CreateEdit_PhaseFlags` | Tenders, Create or Edit (repeat on every edit), all Tenders → `tnd_set_phase_flags` (round 3 B2). Own workflow: Zoho greys out a 2nd Function action in `WF_Tenders_CreateEdit_GoNoGoScore` |
| tnd_set_phase_flags | function (automation) | `tnd_set_phase_flags` | `src/deluge/tnd_set_phase_flags.dg` — TESTED. Argument tender_id = Tenders › Tender Id. Compliance_Complete = ≥ 1 row and every row has Compliance Status + Datasheet; Award_Letter_Uploaded = Award_Letter not empty; writes only when a flag changes |
| Record locking | config (Record Locking Configuration) | rule `LockTendersFromEnvelopesSubmitted` | Tried 2026-11-04 (B3): Tender Phase IS Envelopes Submitted, Technically Qualified, Awarded; All Profiles; Restricted Edit; all 20 normal fields allowed. **Automatically turned OFF** — locked record hides all Blueprint buttons (see Questions). Round 4: Manually could not be turned OFF (Update greyed out) — stays Enabled; rule not deleted |
| tnd_create_for_deal | function (standalone) | `tnd_create_for_deal` | `src/deluge/tnd_create_for_deal.dg`. Creates the Tender of a Tender-type Deal; idempotent (returns the existing Tender); GoNoGo rows from `Cfg_GoNoGo_Criteria` (v2: Criterion = criterion id for the Lookup — TESTED); Tender_Phase = RFP Study; v3: Below_Pass_Score = true on create (round 5 fix 2, TESTED); logs `Tender_Created` |
| tnd_create_for_deal_wf | function (automation) | `tnd_create_for_deal_wf` | `src/deluge/tnd_create_for_deal_wf.dg` — TESTED. Argument deal_id = Deals › Deal Id. Only forwards to `tnd_create_for_deal` (workflows accept Automation functions only) |
| tnd_validate_deadline | function (validation rule) | `tnd_validate_deadline` | `src/deluge/tnd_validate_deadline.dg`. v1 (Date) and v2 (Date/Time, > now with `zoho.currenttime`) TESTED. Checks only on create or when the deadline changes; empty allowed (auto-created Tender) |
| tnd_validate_phase | function (validation rule) | `tnd_validate_phase` | v3 (round 4 fix 1) adds a Compliance Matrix lock — the rule does not run on a normal Edit (Observed), kept as harmless; the lock now lives in the Client Script `tnd_lock_compliance_matrix` (round 5). `src/deluge/tnd_validate_phase.dg`. Envelopes Submitted needs ≥ 1 Compliance row, each with Compliance Status + Datasheet; Awarded needs `Award_Letter` (Q14 option a). Works on Edit; does not run on Blueprint transitions — kept for normal Edit (round 3 B2), transitions use the flags. Sent-quote part (`Quote_Stage` = Sent) not built yet |
| tnd_lock_compliance_matrix | Client Script (UX only) | `tnd_lock_compliance_matrix` | Tenders, Standard, Edit Page, Page Event onSave. `gad/client_scripts/tnd_lock_compliance_matrix.js` — TESTED. Blocks a Compliance Matrix change once the phase is Envelopes Submitted / Technically Qualified / Awarded (round 5 fix 1). API / function writes not covered |
| tnd_calc_gonogo_score | function (automation) | `tnd_calc_gonogo_score` | `src/deluge/tnd_calc_gonogo_score.dg` — TESTED. Made Automation (workflows accept Automation only). Argument tender_id = Tenders › Tender Id. GoNoGo_Score = Σ(Weight_Percent × Criterion_Score) ÷ 100; v2 (round 4) also sets `Below_Pass_Score`; writes only when a value changes. TESTED |
| tnd_sync_from_deal | function (standalone) | `tnd_sync_from_deal` | `src/deluge/tnd_sync_from_deal.dg` — TESTED (v2). Replaces the M-02 stub (called by `dl_mark_as_lost`, After-action of the Deal transition Mark as Lost): Deal Lost → `shr_bp_transition("Tenders", tender_id, "Mark as Lost", {})` (B1); skips a Tender already No-Go / Lost / Cancelled; checks the return = "OK"; logs `Tender_Lost_From_Deal` |
| tnd_close_deal | function (automation) | `tnd_close_deal` | `src/deluge/tnd_close_deal.dg` — TESTED (v2). Argument tender_id (Int) = Tenders › Tender Id. First Standalone version (used nowhere) deleted by Gad in round 2, recreated as Automation. Tender No-Go / Lost / Cancelled → `shr_bp_transition("Deals", deal_id, "Mark as Lost", {Reason_For_Loss__s, Loss_Competitor: "N/A – Tender"})` (B1). Draft reasons (CQ-38): No-Go → Other, Lost → Competitor, Cancelled → Budget Cancelled. Skips a Deal already Closed Lost / Won; checks the return = "OK"; logs `Deal_Lost_From_Tender`. `// TODO M-16` kept (see Questions) |

## Deviations from the task
- **Subforms are separate sections.** Zoho does not allow a subform inside a normal section, so "Go / No-Go" = subform `GoNoGo` + normal section "Go / No-Go". Same for "Compliance Matrix".
- **`Score` → `Criterion_Score`.** Zoho refused the label "Score": "This field label is a system keyword. Enter a different label." (Observed). Dictionary allows the closest label.
- **Deadline check = validation function.** Date criteria offer only is / isn't / is empty / is not empty (Observed) → `tnd_validate_deadline`.
- **Award Letter not in the Award Tender transition.** Blueprint "During" does not offer File Upload fields (Observed) → Award Tender Before criteria on the RO flag `Award_Letter_Uploaded` (round 3 B2).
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
- Record Locking Configuration has no option to lock one subform. "Fields allowed to be modified" lists only normal fields — no subform appears, so on a locked record both subforms (Compliance Matrix and GoNoGo) are always locked.
- **A locked record hides all its Blueprint buttons** (2026-11-04, `TEST G07 Deal 6` in Envelopes Submitted): no transitions shown and no Edit button, although Tender Phase was in "Fields allowed to be modified". Allowed fields stay editable (Booklet Cost saved). The lock applied when the phase was changed by the Submit Envelopes transition.
- Turning **Automatically** OFF unlocked the auto-locked record at once (buttons came back) and the rule section disappeared from the page (whether the rule is kept: Not Verified).
- A workflow allows only one Function action: a 2nd one is greyed out (`WF_Tenders_CreateEdit_GoNoGoScore`).
- The Tenders edit workflow fires when only a subform row is added / deleted or only a file is uploaded (B2 Not Verified → verified).
- Common transitions are offered only from the states ticked under "Include all states"; `Mark as Lost` / `Cancel Tender` were available from RFP Study only until 2026-11-04.
- Administrator keeps Read and Write on the RO flags, so an Administrator can tick them by hand and pass a Before criteria; the next save resets them through the workflow.
- Read Only on a subform field (Weight Percent) is set from the field's Set Permission in the layout.

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| G07-T1 | PASS | v1 (Date) 2026-11-03. v2 (Date/Time) 2026-11-04: `TEST G07 Tender 2` with today 07:30 AM → "Technical Submission Deadline must be in the future." |
| G07-T2 | PASS | Round 3 B1 (2026-11-04): `TEST G07 Deal 9` → GM No-Go Decision → Tender No-Go, GM Decision No-Go; Deal Closed Lost, Reason For Loss = Other, Loss Competitor = N/A – Tender. (Round 2: NOT RUN — RECORD_IN_BLUEPRINT) |
| G07-T3 | PASS | Round 3 (B2), through the transition: `TEST G07 Deal 6` in Go Decision with an empty matrix → Submit Envelopes not shown ("View configured actions" lists it, hidden by the criteria). `TEST G07 Deal 7` with a complete matrix → Submit Envelopes shown and passed. (Round 2: FAIL — validation rule does not run on transitions) |
| Awarded needs Award Letter (Q14) | PASS | Round 3 (B2): `TEST G07 Deal 7` Technically Qualified without Award Letter → Award Tender not shown; Award Letter uploaded → Award_Letter_Uploaded ✓ → Award Tender shown → Award Value + Award Date → Awarded. (Round 2: FAIL) |
| B2 flags follow edits | PASS | Row with Status + Datasheet added → Compliance_Complete ✓; row deleted → ✗; Award Letter uploaded → Award_Letter_Uploaded ✓. Removing only the Datasheet is refused by the layout (Datasheet mandatory, D10) |
| GM Go Decision sets GM Decision | PASS | After-action was missing (Deal 6 / Deal 7 have GM Decision empty); added 2026-11-04 → `TEST G07 Deal 8` → GM Decision = Go |
| B3 record locking | FAIL — stopped | `TEST G07 Deal 6`: Submit Envelopes → Envelopes Submitted + locked ✓; Compliance Matrix not editable (no Edit button) ✓; Booklet Cost saved ✓; **Mark as Technically Qualified not shown — all Blueprint buttons hidden** ✗. Award Letter upload / Award Tender NOT RUN. Automatically turned OFF → record unlocked, buttons back |
| Close-deal tests (4) | PASS | Round 3 B1, after A-16 Ready: (1) = G07-T2 (`TEST G07 Deal 9`) · (2) Tender Cancel Tender → Tender Cancelled, Deal Closed Lost, Budget Cancelled, N/A – Tender (`TEST G07 Deal 10`) · (3) Tender Mark as Lost → Tender Lost, Deal Closed Lost, Competitor, N/A – Tender (`TEST G07 Deal 11`) · (4) Deal Mark as Lost (by hand, Competitor) → Tender Lost, modified by GNetworkx through the API (`TEST G07 Deal 12`). No loop: every Deal shows Stage History = 2 (one closing transition) |
| tnd_create_for_deal | PASS | v1: `TEST G07 Deal 1`. v2: `TEST G07 Deal 5` → 4 rows, Criterion = link to Cfg_GoNoGo_Criteria (Profit Margin, Competitive Landscape, Cash Flow Impact, Technical Feasibility), Weight 25. `TEST G07 Deal 6` → created after Criterion Score became mandatory |
| WF_Deals_Create_Tender (Q8) | PASS | New Tender-type Deal created by hand → its Tender created automatically |
| GoNoGo Score (D6) | PASS | Scores 80, 60, 70, 90 (weights 25) → GoNoGo_Score = 75 |
| tnd_sync_from_deal | PASS | v1 (updateRecord, before the blueprint): `TEST G07 Deal 1`. v2 (shr_bp_transition): `TEST G07 Deal 12` |
| Matrix lock (round 4 fix 1) | FAIL | `TEST G07 Deal 6`: Required Spec edit saved (a); Booklet Cost saved (b, OK); transitions shown (c, OK) |
| GM Go Decision, score ≥ pass (round 4 fix 4) | PASS | `TEST G07 Deal 13`: scores 80 ×4 → only `GM Go Decision` shown; passed with GM Exception Reason empty → Go Decision |
| GM Go Decision Exception, score < pass (round 4 fix 4) | PASS | `TEST G07 Deal 14`: scores 50 ×4 → GoNoGo_Score 50, only `GM Go Decision Exception` shown; empty reason → "GM Exception Reason cannot be empty."; with a reason → Go Decision, GM Decision = Go |
| Matrix lock — Client Script (round 5 fix 1) | PASS | `TEST G07 Deal 6` (Envelopes Submitted): (a) Required Spec changed → "Compliance Matrix is locked after Envelopes Submitted.", not saved; (b) Booklet Cost only → saved (after v2); (c) Mark as Technically Qualified / Mark as Lost / Cancel Tender shown. (d) `TEST G07 Deal 15` (RFP Study): matrix row added → saved |
| Unscored Tender (round 5 fix 2) | PASS | `TEST G07 Deal 15` auto-created → Below_Pass_Score ✓, only `GM Go Decision Exception` shown; scores 80 ×4 → GoNoGo_Score 80, Below_Pass_Score ✗, only `GM Go Decision` shown |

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
| Q14 | Awarded needs Award_Letter | Round 3 B2: Award Tender Before criteria on Award_Letter_Uploaded — PASS |
| Q11 | Record Locking Configuration from Envelopes Submitted | Round 3 B3: tried, locked record hides Blueprint buttons → Automatically OFF, stopped (see Questions) |
| Q8 | `WF_Deals_Create_Tender` (Deals, Create, Opportunity_Type = Tender) | Done, TESTED |
| Q3 | Draft reasons (CQ-38); test Stage by API | API refused (round 2) → round 3 B1: via `shr_bp_transition`, TESTED (G07-T2 + 4 close-deal tests PASS) |
| Q17 / Q5 | Marwan M-16 | `// TODO M-16` in `tnd_close_deal` |

## Round 4 (review 2026-11-04 18:25) — what is applied

| # | Fix | What I did | Result |
|---|---|---|---|
| 1 | B3: Compliance Matrix lock in `tnd_validate_phase` + untick Manually | v3 pasted in the org. Tests on `TEST G07 Deal 6` (Envelopes Submitted): (a) Required Spec changed → **saved** ✗; (b) Booklet Cost only → saved ✓; (c) Mark as Technically Qualified / Mark as Lost / Cancel Tender shown ✓. No function log since 2026-11-04 16:40. Manually: Update greyed out, stays Enabled | **FAIL — stopped and reported** (Questions) |
| 2 | Admin can tick RO flags | No change | Accepted |
| 3 | Open quotes | Comment in `tnd_close_deal` updated, `// TODO M-16` kept, no extra call | Done |
| 4 | GM exception | Field `Below_Pass_Score` (Boolean, System Info, RO); `tnd_calc_gonogo_score` v2; `GM Go Decision` criteria Below Pass Score = false; new `GM Go Decision Exception` (criteria = true, GM Exception Reason mandatory, same After) | **PASS** (Tests) |
| 5 | Org header of `tnd_close_deal` | Pasted the repo version (TESTED) in the org | Done |
| 6 | Report + TASK_BOARD | This section; G-07 → Review | Done |
| Q2 | Lost / Cancel from Awarded | Stay off (Draft, CQ-40) | No change |
| Q5 | Sent-quote condition | Follow-up after M-12 | Follow-ups |

## Round 5 (review 2026-11-05 12:40) — what is applied

| # | Fix | What I did | Result |
|---|---|---|---|
| 1 | Compliance Matrix lock as a Client Script | Client Script `tnd_lock_compliance_matrix` (Tenders, Standard, Edit Page, Page Event onSave), code in `gad/client_scripts/tnd_lock_compliance_matrix.js`. Page Tender_Phase (RO) in Envelopes Submitted / Technically Qualified / Awarded → reads the saved record with `ZDK.Apps.CRM.Tenders.fetchById` → compares the rows (count, Clause No, Required Spec, Compliance Status, Datasheet) → blocks with "Compliance Matrix is locked after Envelopes Submitted.". v1 compared the Datasheet by `File_Id__s` (saved) vs `id` (page) and blocked every save; v2 compares by `id`. UI only — API / function writes are not blocked. **`tnd_validate_phase` keeps its lock part** (v3): harmless, runs only if Tender_Phase is in an edit request | **PASS** (Tests) |
| 2 | Unscored Tender | `tnd_create_for_deal` v3 sets `Below_Pass_Score = true` on create; `tnd_calc_gonogo_score` resets it on the first Edit | **PASS** (Tests) |
| 3 | Record Locking config | Nothing done — delete = Eid | Waiting |
| 4 | Report + TASK_BOARD | This section; G-07 → Review | Done |

## Questions / blockers
- **DONE — A-16 / B1.** Deal ↔ Tender closing now runs the "Mark as Lost" transition through `shr_bp_transition` (both directions TESTED). Correction kept: `conn_crm` has `ZohoCRM.modules.ALL` + `ZohoCRM.settings.ALL`, not `ZohoCRM.users.READ` only as I wrote in round 2.
- **DONE — Compliance Matrix lock** (round 4 fix 1 BLOCKER): moved to the Client Script `tnd_lock_compliance_matrix` in round 5, TESTED.
- **WAITING — Record Locking config `LockTendersFromEnvelopesSubmitted`:** Manually cannot be turned OFF (Update greyed out when both are OFF), so it stays Enabled; a manual lock would hide the Blueprint buttons. Delete = Eid (round 5 fix 3) — nothing done.

## Follow-ups
- ~~Sent-quote condition for Submit Envelopes~~ — **done in the follow-up below** (M-12 Ready).
- `// TODO M-16` kept in `tnd_close_deal` (round 4 fix 3: `dl_mark_as_lost` already closes open Quotes).
- `LockTendersFromEnvelopesSubmitted` stays on `project/CLEANUP_LIST.md` (Eid).

## Follow-up 2026-11-05 (review `gad/reviews/G-07_followup-2026-11-05.md`) — own PR
| # | Item | What I did | Result |
|---|---|---|---|
| 1 | Envelopes Submitted needs a Sent quote (task Build line 5) | `tnd_set_phase_flags` v2: `Compliance_Complete` = matrix complete **and** the Deal has at least one Quote (`Deal_Name`) with `Quote_Stage = "Sent"`. No new field; Submit Envelopes Before criteria unchanged (`Compliance Complete IS true`). Stored value "Sent" = label: confirmed by Marwan in M-10 (`qte_check_quote_stage_values`), not run again | **PASS** (Tests) |
| 2 | `// TODO M-16` | Kept | — |
| 3 | Record Locking config | Nothing done (Eid, CLEANUP_LIST) | — |

| Test | Result | Note |
|---|---|---|
| No Sent quote | PASS | `TEST G07 Deal 15` in Go Decision, matrix complete, no quote → after a Tender save Compliance_Complete empty, Submit Envelopes not shown |
| Sent quote | PASS | Quote "Quotes TEST G07 Deal 15" moved to Sent → Tender saved → Compliance_Complete ✓, Submit Envelopes shown |
| Button before the Tender save | NOT RUN | Not checked. Expected hidden: a Quote turning Sent does not edit the Tender, so the flag refreshes only on the next Tender save |

**Question:** the flag refreshes only when the Tender is saved. Is "save the Tender after sending the quote" acceptable, or should the Quote side (Marwan, `qte_after_transition` on Sent) call `tnd_set_phase_flags`? (Not mine to change.)

**Question (not built, found while checking the task before this PR):** task Build line 4 also says "Awarded → enables Quote Accept with Award Letter". Quote Accept is the Quote Blueprint (Marwan, M-12/M-13) and G-07 must not change another task's module, so nothing was built for it in G-07. Today a Tender in Awarded has `Award_Letter` + `Award_Letter_Uploaded` ✓, which the Quote side could read. Who builds the link — a Marwan task, or a G-07 follow-up with your OK to touch the Quote Accept transition?

## Placeholders still open
- (none)
