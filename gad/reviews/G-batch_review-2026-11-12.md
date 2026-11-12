# Gad — review 2026-11-12 13:10 (Claude, MCP) — PR #140
Good PR: body filled, tests with record IDs, pre-check applied the same morning.

## G-10 — **Verified**
Observed: SA-0009 Approved, Books_Recurring_ID 1557917000000185005, Synced, End 2026-11-12 → **Expired** today (expire path live); SA-0008 Terminated (End Agreement, Books recurring 1557917000000169005); SA-0010 Draft from `agr_create_draft` (Source_Quote QT-2026-0075-V1, Contract Status empty); `agr_set_expired` in the org has the Approved-only guard; only one `agr_end_btn` left.
- Old test records with bad data stay as they are and go to Wave 2: **SA-0002** (Draft + Expired), **SA-0003** (Draft + Terminated, End < Start, Books recurring 1557917000000179001 — stop it in Books if still running before deleting). Write one line in the report on how they were made.
- Record Locking non-Admin check → Session 2 (test 9).

## G-11 — Phase A accepted, stays In Progress
Observed: Renewal Deals `Renewal - SA-0007 - TEST G04 Account 1` ×2 (7668347000001522001 + the R2-v1 duplicate 7668347000001582002), both **Closed Lost** by QC9. COQL bracket finding = good catch (add it to your report's lessons).
- **Upgrade activated after its Start_Date:** accepted — end the old agreement **today**; the past overlap is handled by the accountant by hand (same rule as QC6). (Claude — delegated)
- G11-T4 allowed path → Session 2 (test 8). Delete `test_g11_probe_coql` after this review (Wave 2 list).
- Loss_Competitor "None - not renewing" → CLIENT_QUESTIONS Drafts (done by Claude in this PR).

## G-09 — unblocked (answers, Claude — delegated from CRM_DESIGN_SPEC §8 + task)
- **Q1:** no copy-paste. **Marwan** moves the copy body of `qte_create_negotiation_clone` to `qte_copy_quote(quote_id, suffix)` (M-13 follow-up); the old function stays a one-line wrapper. You call `qte_copy_quote(qid, "-Edit-V")` when it exists.
- **Q2:** **Marwan** adds state `Edited` + transition `Edit After Accept` (Accepted → Edited) to `BP_Quotes_Status` (his Blueprint), owner = Administrator profile only (run by your function through `shr_bp_transition`). Same follow-up.
- **Q3:** accepted — add `Cancelled - Edited` to `Approval_Status` + common transition `Cancel - Edited` (Draft / Pending Approval / Approved) in your `BP_Service_Agreements_Approval_Status` (spec §8 lists the Agreement). Agreement already billing in Books → edit **blocked** with a clear message (ending billing = End Agreement).
- **Q4:** names accepted. **Q5:** button always shown, the function blocks after sync (task allows "hidden/blocked"). **Q6:** build per task, the Books SO is not touched. **Q7:** same profiles as Create Sales Order. **Q8:** accepted.
- Start with the parts that do not need Marwan (SO / PO / Agreement cancel transitions, the function without the copy step).

## Follow-up after Session 2 (2026-11-12)
- `agr_activate` FAILED on a hand-made agreement (SA-0011, no Source_Quote) — correct refusal, but the failure is only an `info` in the Function Log. Write a Governance_Log row `Agreement_Activate_Failed` (reason = the return text) and `shr_notify(Admin_Alert_Emails, …)` on every FAILED return, so an Approved agreement that never becomes Active is seen.
