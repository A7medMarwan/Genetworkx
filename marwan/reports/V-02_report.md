# Report — V-02 — Visits form + subforms + Blueprint
Developer: Marwan · Date: 2026-11-15 → 2026-11-16 · Status: Done (Review) — T7 blocked (offline, Question 5)

## Docs read (2026-11-15) — Creator Blueprint / Schedules / offline
| Fact | Source | Evidence |
|---|---|---|
| Blueprint: Workflow → Blueprints → New Blueprint (form, name, condition) → stages + transitions. Transition = Before (owners, criteria, confirmation) / During (None · Update fields · Open new form) / After (actions incl. **Deluge script**). | [Understand](https://help.zoho.com/portal/en/kb/creator/developer-guide/workflows/blueprints/articles/understand-blueprint) · [Create](https://help.zoho.com/portal/en/kb/creator/developer-guide/workflows/blueprints/articles/create-a-blueprint) | Documented |
| **No "before" validation script** that blocks a transition is documented. During "Update fields": "only on successful execution of those on-edit workflows will the stage be changed". | Create a blueprint 4.3.2 | Documented / blocking by script **Not Stated** |
| Deluge: `thisapp.blueprint.executeTransition(form, blueprint, transition, id)`, `thisapp.blueprint.changeStage(form, blueprint, stage, id)`; usable in On Success, schedules, functions — **not** in On Load / On Validate / On User Input. Stage readable as `input.Blueprint.Current_Stage`. | [Deluge blueprint tasks](https://www.zoho.com/deluge/help/creator-blueprint-tasks.html) · [attributes](https://www.zoho.com/deluge/help/creator-blueprint-tasks/blueprint-attributes.html) | Documented |
| Blueprint on mobile / offline | — | **Not Stated** |
| Common transitions max 5 per blueprint; 12 transitions per stage. | Understand blueprint §7 | Documented |
| Custom schedule: Workflow → Schedules → New Workflow → Daily → Deluge script action. | [Schedules](https://help.zoho.com/portal/en/kb/creator/developer-guide/workflows/schedule-workflows/articles/create-and-manage-schedule-workflows) | Documented |
| Offline is **not available** for a form with a formula field that depends on other inputs. | [Offline access](https://help.zoho.com/portal/en/kb/creator/developer-guide/mobile/articles/understanding-offline-access) | Documented |

## Built
| Item | Type | Actual link name | Notes |
|---|---|---|---|
| Visits | form | | |
| Requested_Tasks / Equipment_Check / Checklist / Photos | subforms | | |
| vst_on_create_copy_templates | form workflow (Visits, Created, On Success) | `vst_on_create_copy_templates` | `creator/src/field-visits/vst_on_create_copy_templates.dg`. Works (Observed 2026-11-15): visit on TEST V02 Contract (Site Health Audit) got 14 Checklist rows; Equipment_Check empty (no Equipment template). |
| Visit_Process | Blueprint (Visits) | `Visit_Process` | Stages: Scheduled, Dispatched, In Progress, Pending Sign-off, Completed, Cancelled, Missed (not connected yet). Transitions (link names): `Dispatch` (Scheduled → Dispatched; During: Assigned Engineer, Equipment Check), `Check_In` (Dispatched → In Progress), `Complete` (In Progress → Completed; During: Checklist, Requested Tasks, Photos, Engineer Signature, Customer Signatory Name, Customer Signature), `Complete_Pending_Sign_off` (In Progress → Pending Sign-off; During: Checklist, Requested Tasks, Photos, Engineer Signature, Remarks), `Customer_Sign_off` (Pending Sign-off → Completed), `Cancel` (Scheduled → Cancelled), `Cancel1` (Dispatched → Cancelled); Cancel During: Remarks. Added 2026-11-16 (re-created after a wrong direction, Creator numbered the link names): `Reassign3` (Dispatched → Scheduled, criteria Backup_Engineer is not null), `Missed3` (Scheduled → Missed), `Missed4` (Dispatched → Missed), `Auto_Close1` (Pending Sign-off → Completed); Missed / Auto Close owners = gnetworkx + Marwan only. "Skip on-edit workflows" off everywhere. |
| Missing Items | field (Visits, section Check Result, Multi Line, Show field to: Admin Only) | `Missing_Items` | Gate text read by the transition criteria. |
| vst_check_dispatch / vst_check_complete | functions | `vst_check_dispatch`, `vst_check_complete` | `creator/src/field-visits/*.dg`. Return "Ready to dispatch" / "Ready to complete" / "Ready to complete - customer signature missing" / "Missing: …". |
| vst_compute_checks | form workflow (Visits, Created or Edited, On Success) | `vst_compute_checks` | Scheduled → dispatch check; In Progress / Pending Sign-off → completion check; writes Missing_Items. |
| Check_In After | Blueprint After → Deluge | (vst_after_check_in.dg) | recomputes Missing_Items with the completion check. |
| Transition criteria | Blueprint | | Dispatch: Missing Items is "Ready to dispatch" · Complete + Customer_Sign_off: "Ready to complete" · Complete_Pending_Sign_off: "Ready to complete - customer signature missing" (During None, except Pending = Remarks, Cancel = Remarks). |

## Probe P1 (2026-11-15) — can a check block a Blueprint transition?
Setup: Blueprint `TEST_P1` on Visits (Stage1 → `go` → Stage2), During = Update fields (Remarks), "Skip on-edit workflows" **off**; form workflow `test_p1_validate` (Visits, Edited, Validations on form submission): `if(input.Remarks == "block") { alert "P1: blocked by On Validate"; cancel submit; }`.
| Step | Result |
|---|---|
| go + Remarks "block" | **Blocked** — alert "P1: blocked by On Validate", record stays Stage1 (go still shown after refresh) (Observed) |
| go + Remarks "ok" | moved to Stage2 (Observed) |
| Transition buttons | shown only in live mode, record detail view (not in the builder) |
→ **PASS: an On Validate (Edited) workflow with `cancel submit` blocks a transition and shows the message**, when the transition uses During = Update fields. This is how Complete / Dispatch checks will be built. Probe objects to be deleted after P2.

## Probe P2 (2026-11-15) — is Visits offline-capable? → **NO** (Observed)
iPhone app → Settings → Offline Components → Field Visits → Visits: "This form is not offline compatible" (Settings, Checklist_Templates, Service_Contracts are compatible).
| Isolation step | Result |
|---|---|
| Delete `test_p1_validate` (On Validate) + Blueprint `TEST_P1` | still not compatible → **not** the On Validate / Blueprint |
| Disable `vst_on_create_copy_templates` (On Success) | still not compatible → **not** the workflows (re-enabled after) |
| Test form `TEST_V02_Offline` (Auto Number, Time, File Upload, Date-Time, subform with Image) | compatible → **not** these field types |
| Duplicate of Visits `TEST_V02_Copy` (fields only, no workflows) | not compatible → the cause is a field / field setting of Visits; not isolated further |
→ Stopped by Marwan 2026-11-15: **work online for now**, offline question to Eid (Question 5). V02-T7 blocked.

## Probe P3 (2026-11-15) — does On Validate know which transition runs?
Workflow `test_p3_stage` (Visits, Edited, On Validate): alert `input.Blueprint.Current_Stage` + `input.Blueprint.Status`, cancel submit. Visit No 3 (Scheduled).
| Step | Message |
|---|---|
| (a) normal Edit, Remarks = p3 | `P3 stage=Scheduled | status=Active` |
| (b) Blueprint `Cancel` popup, Remarks = p3 | `P3 stage=Scheduled | status=Active` |
→ During a transition On Validate sees the **old** stage, the same as a normal edit (Observed) → it **cannot tell a transition from an edit**. A check on "stage = Scheduled" would also block every normal edit of a scheduled visit. Also Observed: subforms can be shown in a transition popup (Equipment Check in `Dispatch`).

## Gate smoke test (2026-11-16, visit No 3, Marwan) — PASS
1. Edit + Save → Missing Items "Missing: Assigned Engineer", no Dispatch button. 2. Assigned Engineer set → "Ready to dispatch", Dispatch button shown. 3. Dispatch → Check In → After script → "Missing: Not done: Site Access Clearance; … No reading: Ambient Temperature; … No reading: UPS Health & Battery Runtime; … No status: item; Photos 0 of 2; Engineer Signature" (Observed). On Success can read `input.Blueprint.Current_Stage`; criteria on a text field hide / show the buttons.

## Deviations from the task
- **Pending Sign-off is reached by its own transition `Complete_Pending_Sign_off`**, not by an automatic move: the Blueprint refuses to save a stage with no incoming transition ("Unreachable Stages", Observed 2026-11-15). The server check refuses `Complete` when the customer signature is missing and tells the engineer to use `Complete_Pending_Sign_off`. Same outcome as the task.
- Time_On_Site = Number (not formula) until Question 1 is answered.
- **Gate = helper field + criteria** (Marwan 2026-11-16, after P3): a failed check hides the transition button and Missing Items names what is missing, instead of a refusal message. One field (`Missing_Items`) not in design §2.

## Tests
| Test ID | Result | Note (record IDs) |
|---|---|---|
| V02-T1 required checklist item empty → refused, names the item | PASS | Visit No 3: Done removed from Rack Cabling Hygiene → Missing Items "Missing: Not done: Rack Cabling Hygiene", no Complete button (Marwan 2026-11-16) |
| V02-T2 number outside Min / Max → refused | PASS | UPS Health & Battery Runtime = 150 (Max 100) → "Missing: Above maximum 100: UPS Health & Battery Runtime (150)", no Complete button (run on UPS: Ambient Temperature has no Min / Max — Question 3) |
| V02-T3 1 photo (Min 2) → refused | PASS | 1 photo → "Missing: Photos 1 of 2", no Complete button |
| V02-T4 no customer signature → Pending Sign-off | PASS | All done, no customer signature → "Ready to complete - customer signature missing", only Complete_Pending_Sign_off shown → stage Pending Sign-off; then customer signed → "Ready to complete" → Customer_Sign_off → **Completed** |
| V02-T5 auto-close after Auto_Close_Days | PASS | Auto_Close_Days = 0 (restored after) → visit in Pending Sign-off with Check Out Time → schedule `vst_daily_schedule` ran → Completed via `Auto_Close1`, reason in Remarks (Marwan 2026-11-16) |
| V02-T6 Dispatch with a mandatory equipment item unchecked → refused | PASS | Temporary template `TEST_V02 Equipment` (1 Required row `TEST tool`) → new visit got the row; "Missing: Equipment not checked: TEST tool", no Dispatch button; Checked → "Ready to dispatch", Dispatch shown. Template deleted after. |
| V02-T7 offline flow, synced → server checks applied | NOT RUN — blocked | Visits is not offline compatible (Probe P2); online for now (Marwan) |
| Extra A — Check In / Out | PASS | Check In → Check In Time set, Missing Items = completion list; Complete → Check Out Time + Time On Site (minutes) set, Completed. Location fields empty (Question 7). |
| Extra B — Reassign | PASS | Dispatched → `Reassign3` → Assigned / Backup swapped, back to Scheduled, note in Remarks. |
| Extra C — Missed | PASS | Visit dated 15-Nov-2026 left Scheduled → schedule → Missed (`Missed3`), "Missed: no check-in on 15-Nov-2026." in Remarks. |

## Questions / blockers
1. **Time_On_Site as a formula blocks offline** (Documented: a formula depending on other inputs makes the form not offline-capable) → T7 impossible. Proposal: Number field filled by the Check Out workflow (Check_Out − Check_In in minutes).
2. **How the Complete / Dispatch checks block a transition** — no documented "before" script. Probe P1 first (see below), then build the Blueprint.
3. **T2 / T6 test data:** Ambient Temperature has no Min / Max (Eid) → T2 run on "UPS Health & Battery Runtime" (0 / 100) with 150. No Equipment template → T6 needs a temporary test template `TEST_V02 Equipment` (1 mandatory row), deleted after the test.
4. Cancel reason / auto-close reason: written to **Remarks** (no new field in design §2) — OK?
5. **Visits is not offline compatible** (Probe P2). Not caused by On Validate, Blueprint, workflows, Auto Number, Time, File Upload, Date-Time or an Image in a subform; a field-only duplicate also fails, so it is a field / field setting of Visits (remaining suspects not tested: Users fields with lookup, Signature ×2 in one form, Capture Location + subforms, dropdowns inside subforms, number of fields). Marwan 2026-11-15: build and test online now. Eid: continue the isolation now, or accept online-only visits / a separate small offline form for the engineer?
6. **How to gate Dispatch / Complete (after P1 + P3)** — proposal, waiting for Marwan's go (2026-11-15 end of day): helper field **Missing Items** (Multi Line, visible) filled by an On Success workflow `vst_compute_checks` (Created + Edited): Scheduled → dispatch check (`OK` or the missing list); In Progress → completion check (`OK`, `OK - customer signature missing`, or the missing list). Transition criteria (Before → on condition): Dispatch / Complete when Missing Items = `OK`; Complete_Pending_Sign_off when = `OK - customer signature missing`. The button stays hidden and Missing Items names what is missing (instead of a refusal message) — deviation from "refused, message names the item" + one field not in design §2. Alternative: After script + `changeStage` back (record bounces, no message at the moment).


## Cleanup done (2026-11-16, Marwan)
Workflow `test_p3_stage`, report `TEST_V02_Offline_Report`, forms `TEST_V02_Offline` / `TEST_V02_Copy`, template `TEST_V02 Equipment` deleted. `Auto_Close_Days` restored to 3. Schedule `vst_daily_schedule` set to Daily 00:30.

## Test records kept (for the MCP check)
Contract `TEST V02 Contract` (CRM Agreement ID TEST-V02-1) and its test visits (No 2, No 3 and the visits of tests A, B, C, D, Missed). Delete after Verified.

## Code (exact copies of what runs) — `creator/src/field-visits/`
`vst_on_create_copy_templates.dg` · `vst_check_dispatch.dg` · `vst_check_complete.dg` · `vst_compute_checks.dg` · `vst_after_check_in.dg` (Check_In After) · `vst_after_complete.dg` (Complete + Complete_Pending_Sign_off After) · `vst_set_check_out.dg` · `vst_after_reassign.dg` (Reassign3 After) · `vst_daily_schedule.dg` (schedule).

## Rework 2026-11-16 (review `marwan/reviews/V-02_review-2026-11-16.md`)
| Item | Change | Code | Test | Result |
|---|---|---|---|---|
| R1 popup bypass | Complete During = **None**; Complete_Pending_Sign_off During = Remarks only (no subforms / signatures); After script re-runs `vst_check_complete` — not "Ready to complete…" → `vst_reopen_visit` (changeStage → In Progress, Missing_Items, note in Remarks), no check-out | `vst_after_complete.dg`, `vst_reopen_visit.dg` | two tabs: tab A shows Complete; tab B removes a photo and saves; tab A presses Complete → visit back In Progress | PASS — visit back In Progress, Missing Items updated, no check-out (Marwan 2026-11-16); `changeStage(...,"In Progress",...)` works with the stage **name** (space), as the Deluge docs say (Observed). Remarks note: on the 2nd line (report column shows the first line) — confirm. |
| R2 engineers see Missing Items | Missing Items: Show field to **Everyone**; On Load `disable Missing_Items;` (online only — Eid) | `vst_on_load_lock.dg` | non-Admin engineer opens a visit: sees Missing Items, cannot type | Not Verified — no non-Admin user in the app yet; Show field to = Everyone (only Everyone / Admin Only exist) |
| R3 empty equipment list | Settings `Equipment_Check_Required` = No (**Draft**, Claude); Yes + empty Equipment_Check → "Missing: Equipment checklist" | `vst_check_dispatch.dg` | set Yes → new visit without equipment → no Dispatch; set back No | PASS (Marwan 2026-11-16): Yes → "Missing: Equipment checklist", no Dispatch; back to No → "Ready to dispatch", Dispatch shown |
| R4 schedule query | `Visits[Scheduled_Date < today && (Blueprint.Current_Stage == "Scheduled" \|\| … "Dispatched")]` | `vst_daily_schedule.dg` | visit dated yesterday, Scheduled → Run → Missed | PASS (Marwan 2026-11-16): visits No 6 and No 9 (dated yesterday, Scheduled / Dispatched) → Missed; Completed / Missed visits untouched |
| Q7 location | Capture Location ON on Visits; `vst_compute_checks` (On Success): In Progress → Check_In_Location (first edit) + Check_Out_Location (every edit) from `input.Modified_Location` | `vst_compute_checks.dg` | Check In → edit on the phone → both locations filled | PASS (Marwan 2026-11-16): visit No 10 — after Check In, edits from the iPhone filled Check In Location (first edit) and Check Out Location (lat,lng); On Success reads `input.Modified_Location` on Visits once Capture Location is ON (Observed). |
| Cancel reason | Remarks mandatory in the Cancel / Cancel1 popup | Blueprint setting | Cancel with empty Remarks → refused | NOT RUN — blocked: the During "Update fields" list has **no Mandatory option** per field (Observed 2026-11-16). Question 8. |

## Rework questions
8. **For Eid (Marwan 2026-11-16: left to Eid).** **Cancel reason mandatory:** the Blueprint During "Update fields" has no per-field Mandatory option (Observed). Options: (a) During = **Open new form** — a tiny form `Visit_Cancellations` (Visit lookup + Reason, **mandatory** in that form); its On Success copies the reason into the visit Remarks (Remarks stays the record — Eid Q4) — one small form not in design §2, and "Open new form" blocking the stage until submit is Not Verified; (b) After script on Cancel / Cancel1: if Remarks is empty → changeStage back (weak: Remarks often already holds older notes, so a missing new reason is not detected); (c) accept Remarks as optional in the popup. Recommended (a). Without a decision Cancel stays as it is (reason not enforced).

## Follow-up 2026-11-16 (review `marwan/reviews/V-02-V05_review-2026-11-16.md`)
| Item | Change | Test | Result |
|---|---|---|---|
| C1 check-in location at Check In | `vst_compute_checks`: stage = Dispatched (old stage seen by On Success during the Check In popup) + Check_In_Location empty → take `input.Modified_Location`; Check_In During = Update fields (Travel Minutes) | Check In from the phone → Check_In_Location filled at that moment (before any edit in In Progress) | PASS (Marwan 2026-11-16) |
| Q8 cancel reason | Eid 14:07 = (c): Remarks stays optional — nothing built | — | closed |
Note C1: an edit by Ops on a **Dispatched** visit before the engineer's Check In would store the office location as Check-in (the field is still empty). Accepted risk for now; a fix would need to know the edit is the Check In popup (not possible — P3).
