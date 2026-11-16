# Report — V-04 — Monthly visit plan generator
Developer: Marwan · Date: 2026-11-16 · Status: Done (Review)

## Built (app Field Visits)
| Item | Type | Actual link name | Notes |
|---|---|---|---|
| Holidays | form | `Holidays` | Holiday Date (Date, mandatory, no duplicates), Holiday Name. Empty until CQ-36. |
| Working_Days | Settings row | `Working_Days` = Sun,Mon,Tue,Wed,Thu | task value (Daily frequency) |
| vst_generate_month(year, month) | function | `vst_generate_month` | `creator/src/field-visits/vst_generate_month.dg` |
| vst_prepare_visit(visit_id) | function | `vst_prepare_visit` | copies templates + sets Missing_Items on a visit made by `insert into` (form On Success may not run for Deluge inserts — Not Verified) |
| vst_plan_schedule | custom schedule, Daily | `vst_plan_schedule` | acts only when day of month = `Plan_Generate_Day`; generates next month |

## Deviations from the task
(none yet)

## Tests
| Test ID | Result | Note (record IDs) |
|---|---|---|
| V04-T1 3x/Week contract, October 2026 → 13 visits (Sun/Tue/Thu) | PASS | contract TEST V04 3x (Active, 3x/Week, 01-Oct → 31-Dec-2026): `Plan 2026-10: contracts 1, created 13, already there 0, holidays skipped 0` (Marwan 2026-11-16) |
| V04-T2 same month again → 0 new | PASS | second run: created 0 |
| V04-T3 contract ending on the 15th → none after the 15th | PASS | End Date 15-Nov-2026: `Plan 2026-11: contracts 1, created 7` = 1, 3, 5, 8, 10, 12, 15 Nov (Sun/Tue/Thu up to the 15th) |
| V04-T4 holiday on a planned date → skipped | PASS | End Date back to 31-Dec, Holidays row 17-Nov-2026 (Tue): `Plan 2026-11: contracts 1, created 5, already there 7, holidays skipped 1` (19, 22, 24, 26, 29 created; 17 skipped) |
| V04-T5 On-demand contract → 0 visits | PASS | contract set to On-demand: `Plan 2026-12: contracts 0, created 0, already there 0, holidays skipped 0` |

## Questions / blockers
1. Only `Contract_Status = Active` contracts get a plan (task). An **Under Renewal** contract is still running until its End Date — include it too?

## Placeholders still open
- none

## Not covered by the acceptance tests
- `vst_plan_schedule` (daily, acts on day = Plan_Generate_Day) was not run on its day — it only calls `vst_generate_month`, which is tested.

## Test records kept
Contract `TEST V04 3x` (CRM Agreement ID TEST-V04-1, now On-demand) + its 25 visits (13 in Oct, 12 in Nov 2026); Holidays row 17-Nov-2026 "TEST V04 holiday". Delete after Verified.

## Follow-up 2026-11-16 (review `marwan/reviews/V-02-V05_review-2026-11-16.md` + Eid 14:31)
| Item | Change | Test | Result |
|---|---|---|---|
| Under Renewal planned | `vst_generate_month`: `Service_Contracts[Contract_Status == "Active" \|\| Contract_Status == "Under Renewal"]` | contract set to Under Renewal (3x/Week) → generate a month with no visits yet → visits created on Sun / Tue / Thu | PASS (Marwan 2026-11-16) |
| Duplicate Settings row | delete `Weekdays_Daily` (keep `Working_Days`, used by the code) | row gone | PASS (Marwan 2026-11-16) |
