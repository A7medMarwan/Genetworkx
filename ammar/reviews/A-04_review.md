# A-04 — Answers to your 6 questions + what is left (review 2026-11-03, Eid + Claude)
Verified in the org: 8 Cfg modules, 12 Cfg_Settings keys with correct values, Payment Terms, Markup Rules (9), GoNoGo (4). Good report.

## Answers (Eid)
| # | Question | Decision |
|---|---|---|
| 1 | `Value_Type` | **Do not build it.** Removed from the task and the spec. |
| 2 | PO tolerance | **Two keys:** `PO_Amount_Tolerance_Type` = `Amount`, `PO_Amount_Tolerance_Value` = `0`. |
| 3 | Hourly_Rate Draft flag | **Report only** (CQ-17 tracks the real values). No extra field. |
| 4 | `Create_Project` | **Do not build** (deferred). |
| 5 | Cfg_Approval_Matrix | Build with the rows below. `Approver_Role` = single line text, the **role API name**. Empty Approver_Role = no approval needed. Rule: a row matches when `From_Percent < value ≤ To_Percent` (From 0 row matches 0 too). |
| 6 | `BoM_Creator` | **Delete the field and create it again** (Eid's permission for this field only). Values: `Sales`, `Pre-Sales` — display value = actual value. Then set the 3 records again. |

### Cfg_Approval_Matrix rows (Draft)
| Opportunity_Type | Rule_Type | From_Percent | To_Percent | Approver_Role | Active |
|---|---|---|---|---|---|
| ITSM | Margin Reduction % | 0 | 20 | (empty) | ✔ |
| ITSM | Margin Reduction % | 20 | 100 | Sales_Manager | ✔ |
| Trading | Margin Reduction % | 0 | 20 | (empty) | ✔ |
| Trading | Margin Reduction % | 20 | 100 | Sales_Manager | ✔ |
| Tender | Margin Reduction % | 0 | 100 | Managing_Director_GM | ✔ |
| (empty = all types) | Below Minimum Margin | — | — | Managing_Director_GM | ✔ |

## Still to do
1. Cfg_Approval_Matrix (above).
2. Two PO tolerance keys.
3. Rebuild `BoM_Creator`.
4. **Permissions on all 9 Cfg modules:** only Administrator + Managing Director/GM profiles can create/edit; every other profile **read only**; **Delete off** for all non-Administrator profiles.
5. Run A04-T1 (config check is enough — Claude verifies profiles via MCP), A04-T2, A04-T3 (try a duplicate Key).
6. Update the report, push to the same PR #27.

---
# Review of rework (2026-11-03 14:10) — accepted
Verified via MCP: 14 Cfg_Settings keys, Approval Matrix 6 rows, BoM_Creator rebuilt (display = actual), Opportunity Types, permissions. T1–T3 PASS.

## Last 2 changes (Eid approved)
| # | Change |
|---|---|
| 1 | Turn **Assignment Rules & Threshold** off on the 10 non-Administrator profiles. Leave Change Owner / Mass Transfer / Share as they are (profiles are View only on Cfg modules). |
| 2 | Data Sharing: set **Governance_Log + the 9 Cfg modules = Public Read Only**. Profiles stay View only. |
Update the report, push to PR #27 → then A-04 Ready.
