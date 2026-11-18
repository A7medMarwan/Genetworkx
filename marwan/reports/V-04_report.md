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

## Fix 2026-11-16 (review `marwan/reviews/V-02-V04_followup-2026-11-16.md`)
The follow-up deleted the **wrong** Settings row: `Working_Days` was removed and `Weekdays_Daily` kept (Observed by Claude via MCP) → Daily contracts would get "ERROR: Setting 'Working_Days' not found". Fix (Claude: keep the `Weekdays_*` naming): the Daily branch of `vst_generate_month` now reads **`Weekdays_Daily`**; no new Settings row.
| Test | Result |
|---|---|
| Daily TEST contract → one month → visits Sun–Thu only | PASS | TEST V04 Daily (TEST-V04-2, Active, Daily, Jan 2027): `Plan 2027-01: contracts 3, created 26, already there 0, holidays skipped 0` = 21 (Sun–Thu of Jan 2027, Daily) + 5 (SA-0012 Weekly, Sundays 3 / 10 / 17 / 24 / 31); TEST V04 3x ends 31-Dec-2026 → 0. No "Setting not found" (Marwan 2026-11-16) |
Test records added: contract `TEST V04 Daily` (TEST-V04-2) + its 21 visits (Jan 2027); 5 Jan-2027 visits on SA-0012. Delete after Verified.

## P1 — org copy checked 2026-11-18 (review V-05-V06-V08_review-2026-11-18)
- **Parentheses LOST in the org** (Observed, Marwan's paste): `in_contract = c.Start_Date == null || d >= c.Start_Date && c.End_Date == null || d <= c.End_Date;` = `Start null OR (d >= Start AND End null) OR d <= End` → a contract with an End_Date got visits **before its Start_Date** (any day up to End_Date). After End_Date it was still correct.
- v2 pasted: nested ifs, no mixed && / ||. The org header comment was also older (Daily -> Working_Days) — v2 has the current header.
- Retest V04-T1 (contract starting mid-month) and data check: see below.
| Test | Result | Note |
|---|---|---|
| V04-T1b (v2) contract starting mid-month → no visit before Start_Date | PASS | 2026-11-18 (Marwan): TEST V04 Daily Start_Date = 15-Feb-2027, `vst_generate_month(2027, 2)` → `Plan 2027-02: contracts 3, created 14, already there 0, holidays skipped 0` = TEST V04 Daily visits No 87–96 (15, 16, 17, 18, 21, 22, 23, 24, 25, 28 Feb — Sun–Thu from the 15th, none 1–14 Feb; with the lost parentheses 10 more would have been created) + SA-0012 Weekly No 97–100 (7, 14, 21, 28 Feb). Start_Date restored after the test. |

Data check of earlier runs: the bug only adds visits **before** Start_Date; earlier runs = Oct / Nov 2026 on TEST V04 3x (Start 01-Oct-2026) and Jan 2027 on TEST V04 Daily (21 = full Sun–Thu month) + SA-0012 → no visit before a Start_Date found in the test counts. V-07 data check: request 5015998000000038027 (17-Nov, old code) returned "Reassigned 4 visit(s)" = the 4 TEST V04 Daily visits only, so no other Dispatched visit existed / was touched.
Test records added: visits No 87–100 (Feb 2027). Delete one by one after Verified.
