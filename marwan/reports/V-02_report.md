# Report — V-02 — Visits form + subforms + Blueprint
Developer: Marwan · Date: 2026-11-15 · Status: Partial (in progress)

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
| Visit_Process | Blueprint (Visits) | `Visit_Process` | Stages: Scheduled, Dispatched, In Progress, Pending Sign-off, Completed, Cancelled, Missed (not connected yet). Transitions (link names): `Dispatch` (Scheduled → Dispatched; During: Assigned Engineer, Equipment Check), `Check_In` (Dispatched → In Progress), `Complete` (In Progress → Completed; During: Checklist, Requested Tasks, Photos, Engineer Signature, Customer Signatory Name, Customer Signature), `Complete_Pending_Sign_off` (In Progress → Pending Sign-off; During: Checklist, Requested Tasks, Photos, Engineer Signature, Remarks), `Customer_Sign_off` (Pending Sign-off → Completed), `Cancel` (Scheduled → Cancelled), `Cancel1` (Dispatched → Cancelled); Cancel During: Remarks. "Skip on-edit workflows" off everywhere. |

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

## Deviations from the task
- **Pending Sign-off is reached by its own transition `Complete_Pending_Sign_off`**, not by an automatic move: the Blueprint refuses to save a stage with no incoming transition ("Unreachable Stages", Observed 2026-11-15). The server check refuses `Complete` when the customer signature is missing and tells the engineer to use `Complete_Pending_Sign_off`. Same outcome as the task.
- Time_On_Site = Number (not formula) until Question 1 is answered.
- (pending — see Questions)

## Tests
| Test ID | Result | Note (record IDs) |
|---|---|---|
| V02-T1 required checklist item empty → refused, names the item | NOT RUN | |
| V02-T2 number outside Min / Max → refused | NOT RUN | |
| V02-T3 1 photo (Min 2) → refused | NOT RUN | |
| V02-T4 no customer signature → Pending Sign-off | NOT RUN | |
| V02-T5 auto-close after Auto_Close_Days | NOT RUN | |
| V02-T6 Dispatch with a mandatory equipment item unchecked → refused | NOT RUN | |
| V02-T7 offline flow, synced → server checks applied | NOT RUN — blocked | Visits is not offline compatible (Probe P2); online for now (Marwan) |

## Questions / blockers
1. **Time_On_Site as a formula blocks offline** (Documented: a formula depending on other inputs makes the form not offline-capable) → T7 impossible. Proposal: Number field filled by the Check Out workflow (Check_Out − Check_In in minutes).
2. **How the Complete / Dispatch checks block a transition** — no documented "before" script. Probe P1 first (see below), then build the Blueprint.
3. **T2 / T6 test data:** Ambient Temperature has no Min / Max (Eid) → T2 run on "UPS Health & Battery Runtime" (0 / 100) with 150. No Equipment template → T6 needs a temporary test template `TEST_V02 Equipment` (1 mandatory row), deleted after the test.
4. Cancel reason / auto-close reason: written to **Remarks** (no new field in design §2) — OK?
5. **Visits is not offline compatible** (Probe P2). Not caused by On Validate, Blueprint, workflows, Auto Number, Time, File Upload, Date-Time or an Image in a subform; a field-only duplicate also fails, so it is a field / field setting of Visits (remaining suspects not tested: Users fields with lookup, Signature ×2 in one form, Capture Location + subforms, dropdowns inside subforms, number of fields). Marwan 2026-11-15: build and test online now. Eid: continue the isolation now, or accept online-only visits / a separate small offline form for the engineer?
6. **How to gate Dispatch / Complete (after P1 + P3)** — proposal, waiting for Marwan's go (2026-11-15 end of day): helper field **Missing Items** (Multi Line, visible) filled by an On Success workflow `vst_compute_checks` (Created + Edited): Scheduled → dispatch check (`OK` or the missing list); In Progress → completion check (`OK`, `OK - customer signature missing`, or the missing list). Transition criteria (Before → on condition): Dispatch / Complete when Missing Items = `OK`; Complete_Pending_Sign_off when = `OK - customer signature missing`. The button stays hidden and Missing Items names what is missing (instead of a refusal message) — deviation from "refused, message names the item" + one field not in design §2. Alternative: After script + `changeStage` back (record bounces, no message at the moment).

## Open probe objects (delete before the PR)
- Workflow `test_p3_stage` (Visits, On Validate).
- Report `TEST_V02_Offline_Report` (left from the P2 test form — seen by Claude 2026-11-15) + forms `TEST_V02_Offline` / `TEST_V02_Copy` if still there.
- Visits No 2 / No 3 on TEST V02 Contract (test records — keep for the tests or delete at the end).
