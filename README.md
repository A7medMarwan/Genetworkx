# GNETWORX — Zoho implementation (TSK Global)
Single source for design, tasks, Deluge code and reviews. Environment: **Development — nothing live.**

## Layout
| Path | What |
|---|---|
| `shared/` | System overview, **FIELD_DICTIONARY** (every field/value/approver), CRM design spec, UX & layout standard, shared functions, naming, how we work, report template, AI rules template |
| `project/` | PROJECT_STATE, DECISION_LOG, CLIENT_QUESTIONS, TASK_PLAN (owned by Eid) |
| `ammar/` `marwan/` `gad/` | Per-developer README, `tasks/`, `reports/`, AI rules (`CLAUDE.md` / `AGENTS.md`) |
| `src/deluge/` | All Deluge code — one function per file, file name = function name |
| `TASK_BOARD.md` | Status of every task |
| `REVIEW_CHECKLIST.md` | Review steps (Eid + Claude) |
| `PLACEHOLDERS.md` | Connections / IDs placeholders — Eid fills them |

Client source files (BRD, client references) are **not** in this repo. Ask Eid if you need a fact from them.

## Start
New developer → read `shared/SYSTEM_OVERVIEW.md`, then `shared/HOW_WE_WORK.md`, then your folder's `README.md`.
