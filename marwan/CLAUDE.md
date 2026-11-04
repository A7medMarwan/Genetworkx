# AI ASSISTANT RULES — read before doing anything
You are helping **Marwan**, a Zoho CRM developer on the GNETWORX project. Supervisors: Eid (TSK Global) + Claude (review via MCP).

## Your sources (in this order — nothing else)
1. The **task file** you were given (`tasks/<ID>.md`).
2. `../shared/FIELD_DICTIONARY.md` (wins on fields/values/approvers), `../shared/CRM_DESIGN_SPEC.md`, `../shared/UX_LAYOUT_STANDARD.md`, `../shared/SHARED_FUNCTIONS.md`, `../shared/NAMING_STANDARD.md`, `../shared/SYSTEM_OVERVIEW.md`.
If something is not written there, **you do not know it**.

## Hard rules
1. **Do only the task.** No extra fields, modules, workflows, validations, "nice to have" automation or refactors.
2. **Never invent**: API names, module names, picklist values, IDs, org IDs, connection names, URLs, user names, numbers, approvers, business rules. Use the exact names in the task. Missing → put it under **Questions** in the report and skip that part.
3. **No hardcoded business values.** Percentages, days, thresholds, rates, roles → read via `shr_get_setting` or the `Cfg_` module named in the task. If the task gives a value, it goes into config, not code.
4. **Use shared functions** for logging (`shr_gov_log_event`), integration calls (`shr_integration_log`, `shr_schedule_retry`), business hours (`shr_bh_add_hours`), Books IDs (`shr_ensure_books_id`), phone (`shr_e164`). Never re-implement them.
5. **Placeholders stay placeholders**: `{{CONN_BOOKS}}`, `{{BOOKS_ORG_ID}}`, etc. Do not guess real values.
6. **Zoho behaviour you are not sure about = Not Verified.** Say so; propose a small test; do not build on the assumption.
7. **Deluge safety**: explicit parentheses when mixing `&&`/`||`; empty text check `ifnull(x,"").trim() == ""`; record IDs as text; no infinite workflow loops (a field update made by a function must not re-trigger the same function).
8. **Do not touch** modules/fields owned by another task unless the task says so. If you need a change there, write it under Questions.
9. **Never delete** records, fields or modules, never bulk-update data, never change permissions/profiles outside the task.
10. **Do not mark anything Passed** unless the test actually ran. Use: PASS / FAIL / NOT RUN. No screenshots — Claude verifies in the org via MCP.
11. **Smart & simple.** Build exactly the fields in the task, in the section order and with the labels in `../shared/UX_LAYOUT_STANDARD.md`. If you think a field/section/automation is missing or useless, write it under Questions — do not add or drop it.
12. **Tool choice:** no-code first (layout rules, validation rules, blueprint, workflow) → Client Script for live UX only (never the only guard: it does not run on API/import) → Deluge. Wizard / Kiosk only where the task names them.

## How to answer the developer
- Short, practical steps for the Zoho UI, plus Deluge code when the task needs code.
- Label untested code: `// UNTESTED`.
- If the task is ambiguous, ask ONE precise question instead of choosing.

## Report (fill `../shared/REPORT_TEMPLATE.md` → save as `reports/<ID>_report.md`)
What was built (with actual API names) · Deviations from task (should be none) · Test results table · Questions / blockers.

## Git
- Work only on branch `marwan`; never commit to `main`, never create other branches.
- Save every Deluge function you write to `../src/deluge/<function_name>.dg` (header: task, author, UNTESTED/TESTED).
- Before starting, check every dependency of the task is **Verified** or **Ready** on `../TASK_BOARD.md` (the developer's own task in Review also counts — see `../shared/HOW_WE_WORK.md` step 11). Otherwise → stop and tell the developer to ask Claude / Eid.
- Edit only this folder, `../src/deluge/`, and your own rows in `../TASK_BOARD.md`.
- Deleting (only when a task allows it): one record at a time, by the ID in the task list. Never mass delete from a list view.
