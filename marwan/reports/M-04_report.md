# Report — M-04 — ITSM Pre-Sales notify + Take
Developer: Marwan · Date: 2026-11-04 · Status: Review · Eid away 2026-11-04: built with A-06 shared functions while A-06 is In Progress (as agreed)

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| dl_notify_presales | function (automation, `Int deal_id`) | `dl_notify_presales` | Reads `Cfg_Opportunity_Types` by Name = Deal Opportunity_Type; if `PreSales_Notify` = true → `shr_notify(shr_role_emails("Pre_Sales_Engineer"), subject, body, "")`. Not true / no config row → nothing sent. Code: `src/deluge/dl_notify_presales.dg`. |
| WF_Deals_StageChange_NotifyPreSales | workflow (Deals, Edit, Stage modified, condition Stage is Solution Design) | `WF_Deals_StageChange_NotifyPreSales` | Function `dl_notify_presales`, deal_id = Deals - Deal Id. Fires on the Blueprint transition (Observed). No Opportunity Type condition in the rule — the decision stays in config. |
| Take button | button (Deals, In Record, Details) | Button name `Take` — Description `BTN_Deals_Take` | Zoho buttons have no separate API name; the standard name is in the Description. Profiles: **Pre_Sales_Engineer** only (Administrator was added for the test and removed after). |
| dl_take | function (button, `String deal_id`) | `dl_take` | Primary_Pre_Sales empty → current user (id looked up from `zoho.loginuserid` via `conn_crm`, same as `shr_gov_log_event`) + Governance_Log row `PreSales_Take`; already set → "Already taken by X.", nothing changed. Code: `src/deluge/dl_take.dg`. |

## Deviations from the task
- **Notify is a workflow, not part of the Blueprint transition:** Blueprint "After" accepts one function only and it already runs `dl_on_solution_design` (M-02). A Stage-modified workflow keeps M-02 untouched and fires on the transition (Observed in M-03 and here).
- Uses `shr_notify` / `shr_role_emails` (A-06, In Progress). `shr_notify` is a stub until Eid verifies the sender `gnetworx@outlook.com`.

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| M04-T1 | PASS (one user) | `TEST M04 Deal 1` (ITSM): Take → "You are now the Primary Pre-Sales for this Deal.", Primary Pre-Sales blank → Ahmed marwan (via dl_take), Governance_Log row `PreSales_Take`. Second Take → "Already taken by Ahmed marwan.", no change. **Second user NOT RUN** — no other users / no Pre-Sales users in the org yet. |
| Notify (Build line 1) | PASS (trigger) / NOT RUN (delivery) | `TEST M04 Deal 1` moved Discovery → Solution Design 12:07 → `dl_notify_presales` called via `WF_Deals_StageChange_NotifyPreSales` (together with `dl_on_solution_design` and `dl_update_last_progress_deals`). No user has role Pre_Sales_Engineer → `shr_role_emails` returns "" → nothing to send. Email delivery NOT RUN. |
| Notify — non-ITSM | NOT RUN | Trading / Tender (PreSales_Notify = false) should send nothing; not run separately. |

## Questions / blockers
1. **Event type `PreSales_Take`** in Governance_Log is not named in any spec — OK, or another name?
2. **Two-user test + email delivery** need users with role Pre_Sales_Engineer. When they exist: re-run T1 with 2 users and check the notify email.
3. **Record link** in the email: no record URL in the spec, so `record_link` is passed empty (Deal name + owner in the body). Add a link format?
4. **Two clicks at the same moment:** check-then-set is not locked; both could see "empty". Not Verified — acceptable for this team size?

## Test records (not deleted)
- `TEST M04 Deal 1` (ITSM, Solution Design, Primary Pre-Sales = Ahmed marwan).

## Placeholders still open
- (none)
