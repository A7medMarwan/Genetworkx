# G-11 — prep plan (Renewals + On-demand balance)
Developer: Gad · Date: 2026-11-11 (v2, after G-10 round 3) · Status: **waiting for Eid OK** (G-11 depends on G-10 = In Progress, QR1–QR5 open)

## Why a plan first
`gad/CLAUDE.md`: start a task only when its dependencies are Ready / Verified / Review. G-10 is **In Progress**.
G-10 precedent (Eid OK 2026-11-05): build now only the parts that do not need the open G-10 questions.

## What G-10 round 3 (2026-11-11) already gives G-11
| Item | From G-10 | Use in G-11 |
|---|---|---|
| `Prepaid_Visits`, `Allow_On_Credit`, layout rule On-Demand | Phase A | on-demand check |
| `agr_end(agreement_id, effective_end_date, reason)` — TESTED | Phase C | upgrade path; **QC9 moved here:** close the open Renewal Deal |
| `WF_Service_Agreements_DateEnd_Expire` → `agr_set_expired` (Active **or Under Renewal** → Expired + stop recurring) — TESTED | Phase C | renewal not won → old agreement expires by itself |
| `Contract_Status` editable by Administrator | Phase A | tests: set Active by hand |
| Deals `Is_Renewal`, `Previous_Agreement`, related list "Renewal Deals" | M-01 / G-10 | Renewal Deal |
| Cfg_Settings `Renewal_Days_Before_End` = 60 | A-04 | renewal trigger |

## Org checks (read only, Gad 2026-11-11 — nothing changed in the org)
| # | Check | Result |
|---|---|---|
| C1 | Role **Operations Manager** | Exists — role id `7668347000000721145`, reports to Managing Director/GM. API name not shown on the role page → checked by C8 |
| C2 | Users in that role | **None** ("No users are associated with this role"). Active users (4): Ahmed marwan, Ammar Esmail, Mohamed Gad (`7668347000000726009`) = role Manager, profile Administrator; GNetworkx = CEO, Super Admin → **G11-T4 (allowed path) cannot run** (PA5) |
| C3 | Cfg_Settings (CustomModule2) | `Renewal_Days_Before_End` = 60 (record `7668347000000741032`, Ammar, Draft CQ-28). `Dispatch_Override_Role` **missing** (added by G-11) |
| C4 | Deals Standard layout — Required | Deal Name, Account Name, Stage, Closing Date only. Business Line / Opportunity Type **not** Required |
| C5 | Blueprint `BP_Deals_Stage` (Deals / Standard / Stage) | Start = **Discovery**; Move to Solution Design; Closed Won from Solution Design; **Mark as Lost = common transition** → Closed Lost |
| C6 | Schedules | page works, **no schedules** in the org yet |
| C7 | API names | Service_Agreements (CustomModule18): Account, Deal, Contract_Status, End_Date, Start_Date, Prepaid_Visits (Number), Allow_On_Credit (Boolean), Name. Deals: Deal_Name, Account_Name, Contact_Name, Closing_Date, Owner, Stage, Opportunity_Type, Business_Line, Previous_Agreement, Reason_For_Loss__s, Loss_Competitor. Deals also has standard `Type` (Pick List) — task "type ITSM" = `Opportunity_Type` (spec §3/§6) |
| C8 | Opportunity_Type values | Global Set: Tender · **ITSM** · Trading (default -None-) |
| C9 | Deals booleans | `Is_Renewal`, `Is_Existing_Customer` (Boolean, custom) |
| C10 | Role API name | Execute `shr_role_emails("Operations_Manager")` 12:25 → Success, return `""`; both calls ran (settings/roles 200, then users 200) and no "role not found" line → API name **`Operations_Manager` is right**, role has no users (same as C2) |

## Phases
| Phase | Content | Needs |
|---|---|---|
| **A1** on-demand | Cfg key `Dispatch_Override_Role` = Operations_Manager · `agr_check_dispatch(agreement_id, override_user_id)` · `agr_consume_visit(agreement_id)` · G11-T3, G11-T4 | Eid OK (PA1) |
| **A2** renewal trigger | `agr_renewal_check` (daily schedule) → Under Renewal + Renewal Deal · `agr_end` closes the open Renewal Deal (QC9) · G11-T1 | Eid OK + PB1–PB4 |
| **B** | renewal lines → new Agreement from old End_Date + 1 (inside `agr_create_draft`) · upgrade → `agr_end(old, new Start_Date − 1, 'Replaced by upgrade')` inside the activation · G11-T2 | G-10 **QR3** (`agr_create_draft`) + **QR4/QR5** (activation `agr_activate`) |

## Questions (for Claude / Eid)
- **PA1 — Eid:** OK to build A1 + A2 now while G-10 is In Progress?
- **PA2 — `agr_check_dispatch` returns** `ALLOWED` / `ALLOWED_OVERRIDE` / `BLOCKED: <reason>` (text). "Billable" = in the Governance_Log row (Reason + After `Billable: true`); no field (none in FIELD_DICTIONARY §13). OK?
- **PA3 — `agr_consume_visit` at 0:** never negative; returns `NO_BALANCE`. OK?
- **PA4 — Governance_Log events:** `Dispatch_Blocked`, `Dispatch_Override`, `Renewal_Started`. OK?
- **PA5 — test user:** G11-T4 needs an active user whose role = `Operations_Manager`. **Checked (C2): none.** Eid: assign the role to a test user, or accept G11-T4 allowed-path = NOT RUN (refused path still tested)? (I do not change roles.)
- **PB1 — renewal trigger:** a date-workflow offset is typed in the UI (= hardcoded 60). Proposal: one **daily schedule** → `agr_renewal_check`: reads `Renewal_Days_Before_End`, takes agreements with Contract_Status = **Active** and End_Date ≤ today + X → Under Renewal + Renewal Deal (status change = no second run). No new field. OK?
- **PB2 — Renewal Deal fields not in the task** (Required in the layout = Deal_Name, Account_Name, Stage, Closing_Date — C4) (proposal): Deal_Name `Renewal - <Agreement No> - <Account Name>` · Account_Name = agreement Account · Owner = Account Owner · Opportunity_Type `ITSM` · Is_Renewal true · Previous_Agreement = agreement · Stage `Discovery` (Blueprint start) · Closing_Date = old End_Date · Business_Line = old Deal's Business_Line (empty if no old Deal) · Is_Existing_Customer = true · Contact = old Deal's Contact. OK?
- **PB3 — duplicate guard:** no second Renewal Deal when an open one (Stage not Closed Won / Closed Lost) already has Previous_Agreement = this agreement. OK?
- **PB4 — QC9 (from G-10):** `agr_end` closes the open Renewal Deal through the Deals Blueprint `Mark_as_Lost` (`shr_bp_transition`), which needs `Reason_For_Loss__s` **and** `Loss_Competitor` (mandatory, M-02). Reason = `Other` (task G-10). **Loss_Competitor value?** Proposal: `None - not renewing`. And: Deal still in Discovery only (Mark as Lost exists from Discovery / Solution Design).
