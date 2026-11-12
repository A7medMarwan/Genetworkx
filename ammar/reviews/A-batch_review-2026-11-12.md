# Ammar — review 2026-11-12 10:45 (Claude, MCP) — PR #137
Process (2nd time): the PR body was the empty template again. Next PR without a filled body is sent back.

## A-13 — **Verified**
Observed: Sales Representative profile `Crm_Implied_Convert_Leads` + `Crm_Implied_Mass_Convert_Leads` = **off** (Quotes / Sales Orders on); Cfg `Lead_Convert_Closing_Days` = 30; Deals `TEST_A13_R11_Co - Managed IT Services & Outtasking` (Discovery, Closing 2026-12-12, Competitor Info copied), `TEST_A13_R9_Co - Managed IT Services & Outtasking` (Tender path) exist. Good root-cause work (old code inside `ld_after_conversion`, guard in `ld_conversion_snapshot`).
- Deviations 1, 2, 4 accepted (REST convert, post-steps inside `ld_convert_lead`, Mass Convert off too).
- Q14: accepted — Administrator keeps native Convert (admins only; the snapshot still logs it).
- Q16: accepted.
- **Follow-up (no rework):** Q15 — on any `Lead_Convert_Failed` also call `shr_notify(Admin_Alert_Emails, …)` with the Lead link, so a Lead left "Converted but not converted" is seen.
- Q13 (Closing days): with Eid; 30 stays Draft until he answers.
- Test (a) Sales Rep view → Session 2.
- Q17: TEST_A13_R1 … R12 records → add them (with IDs) to your Wave 2 list in project/CLEANUP_TASK_2026-11-10.md in your next PR.

## A-14 — **Verified**
Observed: TEST_A14 Exhibition1 (Exhibition, +201000014001), Web1 (Website Form, New), Web2 (Duplicate), Mob1, Imp1 ×2 / Imp2 ×2 (Apollo.io) in the org. Assignment Rule distribution Not Verified (no rep users) → Session 2 / first real users.
Answers (Claude — delegated):
1. Template: **one header row** (API names only). The import reads row 2 as data (Observed) → keeping it causes a bad record on every import.
2. Add an `Apollo_Contact_ID` column (task: Apollo leads map it).
3. Imports use "Assign owner based on assignment rules" = `AR_Leads_RoundRobin_SalesReps` (same rule as the forms, Eid decision d).
4. Dedup race: accepted as a known limit for now; write in the template note "one row per e-mail, run one import at a time". Re-check when real Apollo files arrive.
5. Embed code → Eid (website).
