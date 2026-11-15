# GNETWORX — Status report 2026-11-15 (Claude, from TASK_BOARD + MCP checks)

## CRM build (Phase "BUILD CRM", started 2026-11-01)
- Planned CRM tasks: **45** → **44 Ready (97.8%)**, **1 Deferred** (G-08 Creator bank guarantees — Eid 2026-11-10).
- Open CRM work that is not a task: Cleanup Wave 1 (Ammar not started) + Wave 2 (due for Ready tasks); small follow-ups (A-13 notify org paste, A-11/A-12 Thursday test, G-11 QB-1 layout rule, G-10 activate-failure log, G-09 role from config); shr_notify mail delivery **Pending** (Eid); client questions **in Review** (CQ-27/29/34/36/39 + Drafts); tests that need real users (Commercial Manager / Accountant / Operations Manager).
- **CRM go-live readiness ≠ 98%**: still needed — real users + roles, full non-Admin regression (UAT), data migration (customers/contacts, US-1.3), client answers, shr_notify fix, cleanup.

## Whole project (13 BRD epics, PROJECT_STATE) — estimate, equal weight per epic (NOT effort-weighted)
| Epic | Status | ≈ done |
|---|---|---|
| E1 Leads | built (A-11..A-14) | 100% |
| E2 Quotation / Approvals | built (M-09..M-16) | 100% |
| E3 3 Business Lines | built (A-03, M-01, BoM) | 100% |
| E13 Enablers (roles, config, logs, shared functions) | built (A-01..A-07, A-16) | 100% |
| E4 Tenders | built except bank guarantees (G-08 Deferred) | ~85% |
| E8 Sales KPI | Sales Targets done (G-12); commission plans wait CQ-34; KPI reports = Analytics | ~40% |
| E10 Books / ETA | SO / PO / recurring push done (G-02, G-05, G-06, G-10); invoices / payments / WHT / ETA e-invoice not built — ETA is NOT native in Zoho Books (needs connector / partner / custom + signing token/HSM) | ~35% |
| E5 Field Visits | not started (platform decision OI-04) | 0% |
| E6 CMDB | not started (platform decision) | 0% |
| E7 ITSM (Desk) | not started | 0% |
| E9 Projects | deferred | 0% |
| E11 HR / Payroll | not started | 0% |
| E12 Analytics / Portal | not started | 0% |
→ **≈ 43% of the project by epic count** (5.6 / 13). Effort-weighted % = Not Verified (remaining phases not estimated yet).

## Next phase — proposed (Eid decides)
1. **CRM closure + UAT** (short): cleanup, follow-ups, shr_notify, real users, full non-Admin regression, migration plan, client answers.
2. Then one of: **Books finance + ETA** (E10, money flow already starts in Books; needs OI-05 ETA signing decision) · **Field service + CMDB** (E5/E6; needs OI-04 platform decision Creator vs FSM vs Desk) · **Desk ITSM** (E7; uses Service Agreements from G-10/G-11).
