# Report — G-07 — Mid-check round (answers of 2026-11-03 applied)
Developer: Gad · Date: 2026-11-04 · Status: Partial
Full task report: `gad/reports/G-07_report.md` (updated the same day). This file lists exactly what was done for each mid-check item, what was tested, and what still needs a decision.

## Summary
- **Done and tested:** Q16 (both fields recreated, v2 code passed), D3, D4, D9, D10, D11, D12, Q12, Q15, Q8 workflow, D6 workflow + score.
- **Failed:** Q14 and G07-T3 through the Blueprint buttons. The phase validation rule works on Edit, but Zoho does not run it when the phase changes through a transition.
- **Needs your decision:** Q14 / G07-T3 (how to check on transitions) · Q11 (Zoho cannot lock one subform) · Q3 (RECORD_IN_BLUEPRINT, from the previous report).
- **Waiting on others:** M-16 (Marwan, Not Started) · A-06 (GM exception rule).

## Item by item
| # | Your decision | What I did | Result |
|---|---|---|---|
| D1 | No-Go value | Added before the mid-check | Done |
| D2 | Keep `Deals` | No change | — |
| D3 | Name 50, unique | Tender Reference No: 50 characters, "Do not allow duplicate values" ✓ | Done. Note: two Deals with the same name → the second auto-created Tender is refused (name = Deal Name) |
| D4 | Issuing Authority 120 | 120 characters, Required off | Done |
| D6 | Score calc + RO | Function `tnd_calc_gonogo_score` made **Automation** (workflows list Automation only). Workflow `WF_Tenders_CreateEdit_GoNoGoScore`: Tenders, Create or Edit, repeat on every edit, all Tenders, argument tender_id = Tenders › Tender Id. GoNoGo Score Read Only (see RO row) | Done — PASS (80, 60, 70, 90 → 75) |
| D7 | GM Exception Reason | Added before the mid-check | Done; Req rule waits for A-06 |
| D9 | Criterion Score Req, Weight RO | Criterion Score mandatory. Weight Percent Read Only on the 10 non-Administrator profiles via the field's Set Permission | Done. Observed: a mandatory subform field is **not** enforced on API create — `tnd_create_for_deal` still creates rows without a score (`TEST G07 Deal 6`), so auto-create is not broken |
| D10 | "Compliance Status" + Req | Label Status → **Compliance Status** (API name stays `Status`). Clause No (20), Required Spec, Compliance Status, Datasheet mandatory | Done |
| D11 | Currency + Exchange Rate → System Info | New last section **System Info** with Currency + Exchange Rate. Other default fields stay Unused | Done |
| D12 | Data Sharing Private | Data Sharing Settings → Tenders = **Private** | Done |
| RO | Tender_Phase, GoNoGo_Score, Weight_Percent | Read Only on the 10 non-Administrator profiles (Administrator stays Read and Write) | Done |
| Q16 | Recreate deadline + Criterion, one at a time | 1) Deadline validation rule removed → field deleted → recreated as **Date/Time** (first in Dates) → rule re-associated with `tnd_validate_deadline` v2. 2) GoNoGo Criterion deleted → recreated as **Lookup → Cfg_GoNoGo_Criteria**, mandatory, first column. `tnd_create_for_deal` v2 pasted | Done. **API names unchanged:** `Technical_Submission_Deadline` (Date/Time), `Criterion` (Lookup). v2 code PASS (see Tests) |
| Q15 | Deadline + Issuing Authority mandatory only in During of RFP Study → Go Decision | Not mandatory in the layout. `GM Go Decision` During: Technical Submission Deadline Mandatory, Issuing Authority Mandatory, GM Exception Reason Optional | Done |
| Q7 | Name = Deal Name (Draft) | No change | — |
| Q12 | Default RFP Study | Tender Phase default value = RFP Study | Done |
| Q9 | Award section as built | No change | — |
| Q14 | Option (a): block Awarded without Award_Letter | `tnd_validate_phase` v2 pasted (adds the Awarded check) | **FAIL** — `Award Tender` without Award Letter went through. See Questions |
| Q11 | Record Locking from Envelopes Submitted | Opened Record Locking Configuration on Tenders | **Zoho has no option to lock one subform.** It locks the whole record; "Fields allowed to be modified" leaves chosen fields editable. Automatic locking **not turned on yet**. See Questions |
| Q8 | `WF_Deals_Create_Tender` | Workflow on Deals: Create, Opportunity Type is Tender → Automation function `tnd_create_for_deal_wf` (argument deal_id = Deals › Deal Id), which only calls the Standalone `tnd_create_for_deal` (workflows list Automation only; A-13 keeps calling the Standalone). Only workflow on Deals | Done — PASS |
| Q3 | Draft reasons; test Stage by API | Draft reasons in `tnd_close_deal`. Tested: refused (RECORD_IN_BLUEPRINT) → stopped (previous report) | Blocked — your decision |
| Q17 / Q5 | Marwan M-16 | `// TODO M-16` line in `tnd_close_deal` | Waiting for M-16 (Not Started) |
| Other owners | Record Owner (Draft) | No change | — |
| Empty matrix | 0 rows blocks Envelopes Submitted | Kept in `tnd_validate_phase` | Works on Edit; not on the transition (Q14 row) |
| GM exception | Waits for A-06 | Not built | Waiting |

## Tests (2026-11-04)
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| G07-T1 (v2, Date/Time) | PASS | `TEST G07 Tender 2`, deadline today 07:30 AM → "Technical Submission Deadline must be in the future." |
| tnd_create_for_deal v2 | PASS | `TEST G07 Deal 5` → Tender with 4 rows; Criterion = link (Profit Margin, Competitive Landscape, Cash Flow Impact, Technical Feasibility); Weight 25 each |
| Auto-create after D9 | PASS | `TEST G07 Deal 6` → Tender created with no error while Criterion Score is mandatory |
| WF_Deals_Create_Tender (Q8) | PASS | New Tender-type Deal created by hand → its Tender created automatically |
| GoNoGo Score (D6) | PASS | Scores 80, 60, 70, 90 (weights 25) → GoNoGo_Score = 75 |
| Q15 During | NOT RUN | Set up: GM Go Decision During has the two fields as Mandatory. Button not pressed yet (owner = GM role) |
| Awarded without Award Letter (Q14) | FAIL | `Award Tender` went through without Award Letter |
| G07-T3 through `Submit Envelopes` | FAIL | Empty Compliance Matrix → transition went through. Same rule refused it on Edit (2026-11-03) |
| Q11 lock | NOT RUN | Waiting for your decision below |
| Close-deal tests (4) | NOT RUN — blocked | RECORD_IN_BLUEPRINT (your decision) + M-16 |

## Observed (new)
- A function validation rule on `Tender_Phase` does **not** stop a Blueprint transition. It only runs on Edit / API save.
- A mandatory field inside a subform is not enforced on API create.
- Record Locking Configuration: Manually / Automatically (criteria), lock for All Profiles or All Profiles except, Restricted actions (Edit), and "Fields allowed to be modified". No subform-only option.
- Read Only on a subform field is set from that field's Set Permission in the layout.
- Recreating a field with the same label gave back the same API name (both fields).

## Questions / blockers
1. **Q14 + G07-T3 — checks on transitions (FAIL).** `tnd_validate_phase` does not run when the phase changes through `Submit Envelopes` / `Award Tender`. Blueprint During cannot show a File Upload field (Award Letter) or check subform rows. How should these two checks be done on the transitions?
2. **Q11 — locking.** One subform alone cannot be locked. Possible way: Automatically lock when Tender Phase = Envelopes Submitted (and later phases), Restricted action Edit, and put every field except the Compliance Matrix in "Fields allowed to be modified". Not Verified: whether a locked record still allows the next transitions (Technically Qualified, Award Tender) and the Award Letter upload. Go ahead with this?
3. **Q3 — RECORD_IN_BLUEPRINT (from the previous report).** Deal Stage cannot be set by API while BP_Deals_Stage is active, so Tender → Deal closing is stopped. The same is expected for Deal → Tender (`tnd_sync_from_deal`). Which way?
4. **M-16** (Marwan, Not Started) and **A-06** (GM exception) — waiting.

## Code changed (`src/deluge/`)
| File | Change | Status |
|---|---|---|
| `tnd_validate_deadline.dg` | v2: Date/Time, compare with `zoho.currenttime` | TESTED |
| `tnd_create_for_deal.dg` | v2: Criterion = criterion id (Lookup) | TESTED |
| `tnd_create_for_deal_wf.dg` | New Automation entry for `WF_Deals_Create_Tender` | TESTED |
| `tnd_calc_gonogo_score.dg` | Standalone → Automation (`void`, Int tender_id) | TESTED |
| `tnd_validate_phase.dg` | v2: Awarded needs Award_Letter | TESTED — FAIL through Blueprint |
| `tnd_close_deal.dg` | Draft reasons (CQ-38), `// TODO M-16` | Refused by Zoho (Q3) |
| `tnd_sync_from_deal.dg` | Comment only (expected refusal after publishing) | NOT RUN |

## Placeholders still open
- (none)
