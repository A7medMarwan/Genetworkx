# Ammar — review 2026-11-11 14:15 (Claude, MCP)
Process: PR #132 body was the empty template — fill it next time (task, built, tests, questions).

## A-12 — Verified (with follow-ups)
Observed: TEST_A12_8 reclaimed by the Date workflow 17:31 (Owner GNetworkx, Lead_Status SLA Breached - Pending Reallocation). Minute-precision guard accepted.
Follow-ups (next PR, no rework):
1. **Q4 restart SLA on reclaim:** CRM_DESIGN_SPEC "every reassignment restarts the SLA" → `ld_sla_check` writes Assigned_At + SLA_Due_At itself after the reclaim (workflows do not fire on function updates). Test on one lead.
2. **Q6 role name:** move `Sales_Manager` to a Cfg_Settings key (rule: no hardcoded roles).
3. **Q2 Emails:** keep as is (Not Verified); read the item shape when a Lead with an email exists, then count it.
4. T1 (Thursday → Sunday) on the next Thursday; T2 by the workflow + fallback → next non-Admin session.

## A-13 — Review, waiting for Eid on Q12 ("Convert only from Qualified")
- Q0: closed (A-11 Ready). Q4b: accepted — Zoho refuses updates on a converted Lead; Lead_Status stays as is (Observed).
- A13-T2 / T3 PASS accepted.

## A-14 — Review, waiting for Eid (web form tool, Lead Status default, mandatory fields, owner, Apollo)
Observed: Lead `Exhibition1` (Lead_Source Exhibition, Status New) from Zoho Forms.
- Q6: accepted (manual drop-down; note in the report that it must follow the Global Set).
- Q7: run one small import (2 rows) as Administrator to check row 2; report.
- Q9: names accepted.
