# Ammar — GNETWORX CRM
**Your stream:** Foundation (config, logs, shared functions) + Leads + Accounts/Contacts. Your shared functions unblock everyone — A-04, A-05, A-06, A-07 first.

## Start here (in this order)
1. `../shared/SYSTEM_OVERVIEW.md` — what the business does and the end-to-end flow.
2. `../shared/HOW_WE_WORK.md` — branch → build → test → report → PR.
3. `../shared/UX_LAYOUT_STANDARD.md` — simple, no extra fields, section order, clear labels.
4. `../shared/NAMING_STANDARD.md` + `../shared/SHARED_FUNCTIONS.md`.
5. Your next task in `tasks/` + the spec section it points to (`../shared/CRM_DESIGN_SPEC.md`).

## Using an AI assistant
Open this folder (`ammar/`) as the AI workspace. `CLAUDE.md` / `AGENTS.md` are the rules it must follow (it reads them automatically in Claude Code / Codex-style tools; otherwise paste it first). Give it ONE task file at a time.

## Your tasks (order)
| # | Task | Title | Depends on |
|---|---|---|---|
| 1 | A-01 | Org settings: business hours, holidays, fiscal year, currencies | Org access |
| 2 | A-02 | Roles, profiles, data sharing | A-01 |
| 3 | A-03 | Global picklists | Org access |
| 4 | A-04 | Config modules | A-02, A-03 |
| 5 | A-05 | Governance_Log + shr_gov_log_event | A-02 |
| 6 | A-06 | Integration_Log + retry helpers | A-04 |
| 7 | A-07 | Shared helpers: business hours, Books ID, E.164, notify | A-01, A-06 |
| 8 | A-08 | Accounts: fields, Prospect/Customer, validations, dedup | A-03, A-04, A-05 |
| 9 | A-09 | Account_Change_Requests (pattern P-003) | A-08, A-05 |
| 10 | A-10 | Contacts | A-07, A-08 |
| 11 | A-11 | Leads: fields, statuses, questionnaire, dedup | A-03, A-04, A-07 |
| 12 | A-12 | Lead round-robin + 4h SLA reclaim | A-11, A-07 |
| 13 | A-13 | Lead Blueprint + conversion | A-11, M-01, G-07 |
| 14 | A-14 | Lead channels | A-11 |

Take the next task whose dependencies are **Ready** on `../TASK_BOARD.md`. Blocked? Write it in your report and tell Eid the same day.
