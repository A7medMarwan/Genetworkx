# Report — G-11 — Renewals + On-demand balance
Developer: Gad · Date: 2026-11-12 · Status: **Review** — Phase A + Phase B built + tested; all 4 acceptance tests PASS (G11-T1, G11-T2, G11-T3, G11-T4)

Sources: `tasks/G-11.md`, CRM_DESIGN_SPEC §10, FIELD_DICTIONARY §1/§2/§6/§13, `reports/G-11_prep_plan.md`, `reviews/G-10_review-2026-11-11.md` (G-11 answers PA2–PB4 + Eid PA1), `reviews/G-10_precheck-2026-11-12.md` + Eid message 2026-11-12 (Approved + Active only).

## Dependencies
G-10 = In Progress. **Eid PA1 (2026-11-11 14:24): build the G-11 parts that do not depend on open G-10 items now** (G-10 precedent). Built on G-10 parts already in the org: `Prepaid_Visits`, `Allow_On_Credit`, On-Demand rule, `agr_end`, expire workflow, Deals `Is_Renewal` / `Previous_Agreement`.

## Built
| Item | Type | API name | Notes |
|---|---|---|---|
| Dispatch_Override_Role | Cfg_Settings row | `Dispatch_Override_Role` = `Operations_Manager` (id 7668347000001420144) | FIELD_DICTIONARY §2, Draft. Role API name checked: `shr_role_emails("Operations_Manager")` finds the role (no users) |
| agr_check_dispatch | standalone (`agreement_id`, `override_user_id`) | `src/deluge/agr_check_dispatch.dg` | Active AND (Prepaid_Visits > 0 OR Allow_On_Credit) → `ALLOWED`; else override user in role `Dispatch_Override_Role` (via `shr_role_emails`) → `ALLOWED_OVERRIDE` + Governance_Log `Dispatch_Override` (Reason "billable", After `Billable: true`); else `BLOCKED: <reason>` + `Dispatch_Blocked` (PA2, PA4 accepted) |
| agr_consume_visit | standalone (`agreement_id`) | `src/deluge/agr_consume_visit.dg` | Prepaid_Visits − 1 when > 0; at 0 → `NO_BALANCE`, never negative (PA3). For Creator later (C8) |
| agr_renewal_check | standalone () | `src/deluge/agr_renewal_check.dg` | Reads `Renewal_Days_Before_End` (60, A-04); COQL `(Contract_Status = 'Active' and Approval_Status = 'Approved') and End_Date <= today + X` → `agr_start_renewal` each (PB1) |
| agr_start_renewal | standalone (`agreement_id`) | `src/deluge/agr_start_renewal.dg` | Approved + Active only → Contract_Status Under Renewal + Renewal Deal: Deal_Name `Renewal - <SA No> - <Account>`, Account, Owner = Account Owner, Opportunity_Type ITSM, Is_Renewal, Previous_Agreement, Stage Discovery, Closing_Date = End_Date, Business_Line + Contact from the old Deal, Is_Existing_Customer (PB2). Duplicate guard: open Renewal Deal of the agreement → kept, no second Deal (PB3). Governance_Log `Renewal_Started` |
| agr_renewal_check_daily | schedule function | `src/deluge/agr_renewal_check_daily.dg` | Written inside the Schedule (Observed: "From existing functions" lists no Standalone function; Functions has no Schedule category) |
| SCH_Service_Agreements_Daily_R | Schedule (id 7668347000001420410) | name cut by Zoho at 30 characters (asked: `SCH_Service_Agreements_Daily_RenewalCheck`) | Daily 01:00 AM Africa/Cairo, Ends Never → `agr_renewal_check_daily`. The only renewal schedule |
| agr_close_renewal_deals | standalone (`agreement_id`, `reason`) | `src/deluge/agr_close_renewal_deals.dg` | G-10 QC9 → G-11: open Renewal Deals of the agreement → Deals Blueprint `Mark as Lost` via `shr_bp_transition` with `Reason_For_Loss__s` = Other, `Loss_Competitor` = `None - not renewing` (**Draft**, PB4) + Governance_Log `Renewal_Deal_Closed` |
| agr_end (G-10) | standalone | `src/deluge/agr_end.dg` | + calls `agr_close_renewal_deals` on both paths; + ERROR when not Approved (pre-check) |
| agr_set_expired (G-10) | automation | `src/deluge/agr_set_expired.dg` | + no change when not Approved (pre-check) |
| WF_Service_Agreements_DateEnd_Expire (G-10) | workflow (id 7668347000001289345) | — | Condition now (1) Contract Status IS Active, Under Renewal AND (2) Approval Status IS Approved (Observed) |

## Deviations from the task
- **Renewal trigger = daily schedule**, not a date workflow (a date-workflow offset is typed in the UI = hardcoded 60) — PB1 accepted.
- **Schedule name cut** to `SCH_Service_Agreements_Daily_R` (Zoho 30-character limit).
- **Renewal Deal fields not in the task** (Deal_Name, Stage, Closing_Date, Business_Line, Contact, Is_Existing_Customer) — PB2 accepted.

## Tests
All as Administrator (Mohamed Gad). Records: SA-0006 `7668347000001420173` (On-demand), SA-0007 `7668347000001420186` (Weekly, Deal TEST G04 Deal 1), Account TEST G04 Account 1 `7668347000001238001` (Account Manager Mohamed Gad).

### Task acceptance tests
| Test | Result | Evidence |
|---|---|---|
| **G11-T1** Agreement ends in 60 days → Renewal Deal | **PASS** | Real Schedule run 2026-11-11 17:46 (start moved to today for the test, back to Nov 12 01:00 AM after; no Failures). SA-0007 → Under Renewal. Deal `7668347000001522001` "Renewal - SA-0007 - TEST G04 Account 1" (Deal No 0069): Owner Mohamed Gad, ITSM, Discovery (Blueprint), Closing Jan 10 2027, Business Line Telecom & Cabling Infrastructure (from TEST G04 Deal 1), Contact empty (empty on TEST G04 Deal 1), Is Renewal ✔, Is Existing Customer ✔, Previous Agreement SA-0007. Governance_Log `7668347000001440008` Renewal_Started (Actor GNetworkx = schedule runs as org owner). Run on v1 code, before the Approved rule — the agreement was Draft (see Pre-check) |
| **G11-T2** Upgrade agreement Active → old End_Date = day before, recurring stops | **PASS** | See Phase B tests: SA-0012 approved 2026-11-12 15:34 → Active + Books recurring 1557917000000205001 → SA-0007 Terminated, End Nov 12, 2026 (Start − 1 in the past → today, review rule), reason "Replaced by upgrade SA-0012" |
| **G11-T3** On-demand, Prepaid 0, no credit → blocked + log | **PASS** | `agr_check_dispatch(SA-0006, "")` → `BLOCKED: Prepaid Visits = 0 and Allow On Credit is off`; Governance_Log `7668347000001443006` Dispatch_Blocked, before {Active, 0, false} |
| **G11-T4** Same with manager override → allowed, billable, logged | **PASS** | Refused path: override `7668347000000726009` (Mohamed Gad, role Manager) → `BLOCKED: … not in role Operations_Manager`; Governance_Log `7668347000001432012`. Allowed path: Non-Admin Session 2 (test 8, 2026-11-12 14:06): Ammar with role Operations_Manager → `ALLOWED_OVERRIDE` (Eid, Observed) |

### Extra tests
| Test | Result | Evidence |
|---|---|---|
| D1 Prepaid 2, no credit | PASS | `ALLOWED`, no log row |
| D2 consume 2 → 1 | PASS | `OK: 1`; record = 1 |
| D3 consume 1 → 0 | PASS | `OK: 0`; record = 0 |
| D4 consume at 0 | PASS | `NO_BALANCE`; record stays 0 |
| D5 Prepaid 0 + Allow On Credit | PASS | `ALLOWED` |
| D6 Contract Status Expired | PASS | `BLOCKED: Contract Status is 'Expired' (not Active)`; Governance_Log `7668347000001588001` |
| R1 second run, nothing new | PASS | `agr_renewal_check()` → `agreements: 0` |
| R2 duplicate guard v1 | **FAIL → fixed** | v1 created a **second** Renewal Deal `7668347000001582002`: the guard COQL answered HTTP 400 and v1 read any non-data answer as "no open Deal" |
| COQL probe `test_g11_probe_coql` | PASS (finding) | Run 1: 2 conditions OK (lookup `Previous_Agreement = '<id>'`, `.id`, boolean `= true`, `Stage not in (…)`); **3 conditions without brackets → `SYNTAX_ERROR` near "where"** (Observed). Run 2: `(a and b) and c` → HTTP 200, both open Renewal Deals; SA query → SA-0009 only |
| N1 Draft + Active → no renewal | PASS | v2 `agr_start_renewal(SA-0007 Draft)` → `SKIP: SA-0007 Approval Status is 'Draft' (only Approved + Active starts a renewal)` |
| N2 Draft → agr_end refused | PASS | `ERROR: only an Approved agreement can be ended (Approval Status = Draft)` |
| N3 Draft not picked | PASS | v2 `agr_renewal_check()` → `Window End_Date <= 2027-01-11 \| agreements: 0` |
| R2 duplicate guard v2 | PASS | SA-0007 Submit → Approve (Approved, Contract Status Active; `agr_activate` SKIP because the status was not empty) → `agr_start_renewal` → `OK: SA-0007 Under Renewal, open Renewal Deal kept 7668347000001522001`; still 2 Renewal Deals |
| R1 v2 | PASS | `agreements: 0` (SA-0007 Under Renewal; SA-0009 End 2027-11-12 outside the window) |
| **QC9** agr_end closes open Renewal Deals | PASS | `agr_end(SA-0007, 2026-12-31, "Customer not renewing")` → `OK: End Date set to 2026-12-31 - expires then \| renewal deals CLOSED: 2`. Deals 1522001 + 1582002: Closed Lost, Reason For Loss Other, Loss Competitor "None - not renewing". SA-0007: End Dec 31 2026, Approved, Under Renewal. Governance_Log `7668347000001603004` Agreement_End after {"End_Date":"2026-12-31","renewal_deals":"CLOSED: 2"} |

## Pre-check 2026-11-12 (Eid + `reviews/G-10_precheck-2026-11-12.md`)
- **Rule applied:** expire / end / renewal act only on **Approved + Active** agreements (Contract_Status stays empty until Active, FIELD_DICTIONARY §13): `agr_renewal_check` COQL, `agr_start_renewal` SKIP, `agr_end` ERROR, `agr_set_expired` no change, expire workflow criteria. N1 / N2 / N3 PASS. `agr_set_expired` guard + workflow criteria: NOT RUN (date workflow; next End_Date).
- **Why SA-0006 / SA-0007 had a Contract Status while Draft:** G-11 test data. Contract Status was set **by hand** (Administrator) to test before G-10 activation existed (SA-0006 Active then Expired for D6; SA-0007 Active for G11-T1). SA-0006 Contract Status cleared back to empty 2026-11-12 11:03. SA-0007 was then approved through the Blueprint (Submit → Approve) for the v2 tests — it is Approved now. SA-0002 / SA-0003 = G-10 tests (C-T6 / C-T5) — explained in the G-10 report.
- **Schedules:** one schedule (`SCH_Service_Agreements_Daily_R` → `agr_renewal_check_daily`, daily 01:00 AM). Standalone `agr_renewal_check_sch` (created by mistake while looking for a Schedule category, never used) — **deleted** 2026-11-12 (search in Functions: "No Matching Function Found").

## Observed (for the team)
- Zoho COQL: **more than 2 conditions need brackets** (`(a and b) and c`), else `SYNTAX_ERROR` near "where". Lookup compare `Lookup = '<id>'` works. An empty result = HTTP 204 (no body).
- Schedules → "From existing functions" lists no Standalone function; the schedule function is written inside the Schedule ("Write your own"). Functions has no Schedule category. Schedule name max 30 characters.
- A schedule runs as the org owner (Actor / Modified By GNetworkx).
- `shr_bp_transition` "Mark as Lost": after the move, the verification GET `…/actions/blueprint` answers HTTP 400 on the Closed Lost Deal (end state) — the function still returns OK and the Deal is Closed Lost.

## Lessons
- **COQL: more than 2 conditions → brackets.** v1 read a COQL error as "no data" and created a duplicate Renewal Deal. Every COQL caller now stops on an error answer (`code` present) and treats only HTTP 204 as "none" (review 2026-11-12: "good catch").

## Review 2026-11-12 13:10 (`reviews/G-batch_review-2026-11-12.md`) + Session 2
- Phase A **accepted**; G-10 **Ready** (Eid, 5) → Phase B unblocked.
- **G11-T4 allowed path: PASS** in Non-Admin Session 2 (test 8, 2026-11-12 14:06, Eid screenshot): `agr_check_dispatch(SA-0006, Ammar)` with Ammar's role = Operations_Manager → `ALLOWED_OVERRIDE`.
- Upgrade activated after its Start_Date → **end the old agreement today**; past overlap by the accountant by hand (Claude — delegated, same rule as QC6).
- `test_g11_probe_coql` → delete after the review (Wave 2 list).
- Loss_Competitor "None - not renewing" added to CLIENT_QUESTIONS Drafts by Claude.

## Phase B (built + tested 2026-11-12)
| Item | Type | API name | Notes |
|---|---|---|---|
| Renewal start date | change in `agr_create_draft` (G-10) | `src/deluge/agr_create_draft.dg` | Deal `Is_Renewal` + `Previous_Agreement` → new Draft `Start_Date` = old `End_Date` + 1 day; logged in `Agreement_Draft_Created` after `Start_Date_renewal` |
| agr_end_on_upgrade | standalone (`agreement_id`) | `src/deluge/agr_end_on_upgrade.dg` | New agreement's Deal has `Previous_Agreement` and is **not** a renewal → `agr_end(old, Start_Date − 1, "Replaced by upgrade <SA No>")`; date in the past → today (review). Renewal Deal / no Previous Agreement → `NONE` |
| Upgrade call | change in `agr_activate` (G-10) | `src/deluge/agr_activate.dg` | After a successful activation → `agr_end_on_upgrade`; return `ACTIVATED` or `ACTIVATED \| old agreement: <agr_end result>` (callers only log the text) |

### Phase B tests
Test data: Deal `TEST G11 Upgrade Deal` 7668347000001583299 (Deal No 0077, ITSM, Previous Agreement SA-0007) → MOM attachment → Move to Solution Design → BOM-0015 (TEST G04 Service 1 ×1, Vendor A 100, Completed) → Ready for Quotation → Create Quote → **QT-2026-0077-V1** 7668347000001640001, line Service / **Recurring**, Amount 140. Old agreement SA-0007 (Approved, Under Renewal, End 2026-12-31). Deal `TEST G11 Renewal Deal` 7668347000001583286 (Deal No 0076) made but not used.
| Test | Result | Evidence |
|---|---|---|
| B1 Renewal Deal → Start = old End + 1 | **PASS** | Deal with Is Renewal ✔ → `agr_create_draft(7668347000001640001)` 15:17 → `CREATED` **SA-0012** 7668347000001609020: **Start Date Jan 1, 2027** (SA-0007 End Dec 31, 2026), Fee 140, Source Quote QT-2026-0077-V1, Draft, Contract Status empty, Contract Document OK ✔ |
| B4 Renewal → no end of the old agreement | **PASS** | `agr_end_on_upgrade(SA-0012)` 15:24 → `NONE: Renewal Deal - the old agreement expires on its End Date`; SA-0007 End still Dec 31, 2026 |
| B2 Upgrade starting later → old End = new Start − 1 | **PASS** | Deal Is Renewal unticked (Previous Agreement **kept** — Observed), SA-0012 Start Dec 1 2026 / End Nov 30 2027 / Monthly / Weekly / ITSM: Remote Only → `agr_end_on_upgrade(SA-0012)` 15:31 → `OK: End Date set to 2026-11-30 - expires then \| renewal deals CLOSED: 1` (the open `TEST G11 Renewal Deal` 0076 of SA-0007 closed Lost — expected: an ended agreement has no open renewal); Governance_Log Agreement_End reason "Replaced by upgrade SA-0012" |
| **G11-T2** full chain | **PASS** | SA-0012 Start → Nov 12 2026, Submit → Approve 15:34 → `agr_activate`: SA-0012 **Active**, Approved, Books_Recurring_ID **1557917000000205001**, Synced → `agr_end_on_upgrade`: Start − 1 (Nov 11) in the past → today → **SA-0007 Terminated, End Date Nov 12, 2026**, reason "Replaced by upgrade SA-0012" (SA-0007 had no Books recurring → stop SKIP) |

## Questions / blockers
- **QB-1 — how does Sales set `Previous_Agreement` on an upgrade Deal?** The field is in the Deals section **Renewal**, shown only when `Is_Renewal` is ticked (layout rule `Show renewal section`, M-01/G-10). An upgrade Deal is not a renewal (task: "Deal with Previous_Agreement (not renewal)") → the field is hidden. Proposal: change the rule to show the Renewal section when `Is_Renewal` is ticked **or** `Opportunity_Type` = ITSM; or move `Previous_Agreement` to Deal Info. For the test the field was set while `Is_Renewal` was ticked, then unticked — the value is **kept** (Observed, B2), but a user cannot do this on purpose.

## Drafts for project/CLIENT_QUESTIONS
- `Loss_Competitor` = **"None - not renewing"** when a Renewal Deal is closed by End Agreement (same pattern as G-07 "N/A – Tender") — PB4.

## Cleanup list (Eid decides — nothing deleted)
- Deals `7668347000001522001` (Deal No 0069) and `7668347000001582002` (Deal No 0074, made by the R2 v1 bug) — both Closed Lost.
- SA-0006, SA-0007 (TEST G04 Account 1).
- Function `test_g11_probe_coql` (probe).
- Governance_Log rows of the tests above.
