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

## Eid decisions 2026-11-11 14:24
- **A-12:** Ready (rating 4 — set by Claude on Eid's instruction).
- **A-13 Q12 — Convert through the Blueprint (Eid):**
  1. Remove the **Convert** permission (Leads) from **every non-Administrator profile**.
  2. Add a transition **`Convert`** to `BP_Leads_Status`: **Qualified → Converted** (Lead_Status value `Converted`, already in the list — A-11). Owner: Record Owner.
  3. Transition **After** → new automation function `ld_convert_lead(lead_id)`: converts with `zoho.crm.convertLead` (Documented) — creates Account (or uses the matching one) + Contact + Deal, owner = Lead owner. The function runs as the org owner, so it works without the profile permission.
  4. Workflows may not fire on records made by a function (Observed for updates in A-12) → `ld_convert_lead` calls `ld_after_conversion(deal_id)` itself and schedules the snapshot the same way; test whether `WF_Deals_Create_AfterConversion` also fires and, if yes, guard against running twice.
  5. This also answers Q4b: Lead_Status = Converted is set by the transition **before** the conversion.
  6. Tests: (a) Sales Rep on a Lead in New → no Convert button and no Convert transition; (b) Qualify → Convert → Account / Contact / Deal created, Deal renamed, Governance_Log `Lead_Converted`, Lead_Status Converted; (c) A13-T1 second half PASS.
- **A-14 (Eid):**
  - (a) Web form = **Zoho Forms** (same tool as the Exhibition form); Eid puts its embed code in the website. Build `Website Lead Form` in Zoho Forms, hidden Lead_Source = Website Form → run A14-T1.
  - (b) Lead_Status = `New` for every channel.
  - (c) Mandatory in every form: **First Name, Email and phone number (map to `Mobile`, the second ld_dedup key)**.
  - (d) Owner of form Leads = the round-robin **Assignment Rule** (A-12). Check in the Zoho Forms → CRM integration whether an Assignment Rule can be selected (Not Verified); report.
  - (e) Apollo: Excel import with the template now; API later when `{{APOLLO_KEY}}` exists.
