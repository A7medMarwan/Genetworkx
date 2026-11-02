# Marwan — GNETWORX CRM
**Your stream:** Deals + BoMs + Quotes (the sales engine). Quote work (M-10+) waits for Gad's SPIKE-01 (G-01).

## Start here (in this order)
1. `../shared/SYSTEM_OVERVIEW.md` — what the business does and the end-to-end flow.
2. `../shared/HOW_WE_WORK.md` — branch → build → test → report → PR.
3. `../shared/UX_LAYOUT_STANDARD.md` — simple, no extra fields, section order, clear labels.
4. `../shared/NAMING_STANDARD.md` + `../shared/SHARED_FUNCTIONS.md`.
5. Your next task in `tasks/` + the spec section it points to (`../shared/CRM_DESIGN_SPEC.md`).

## Using an AI assistant
Open this folder (`marwan/`) as the AI workspace. `CLAUDE.md` / `AGENTS.md` are the rules it must follow (it reads them automatically in Claude Code / Codex-style tools; otherwise paste it first). Give it ONE task file at a time.

## Your tasks (order)
| # | Task | Title | Depends on |
|---|---|---|---|
| 1 | M-01 | Deals: fields + layouts | A-03 |
| 2 | M-02 | Deal Blueprint + Mark as Lost | M-01, A-05 |
| 3 | M-03 | Stagnation + meetings/calls fields | M-01, A-04 |
| 4 | M-04 | ITSM Pre-Sales notify + Take | M-02, A-04 |
| 5 | M-05 | BoMs module + subforms + permissions | M-01, A-04 |
| 6 | M-06 | bom_calculate (Calculate + Submit) | M-05 |
| 7 | M-07 | BoM Blueprint (GM approval) | M-06, A-05 |
| 8 | M-08 | BoM Excel upload — SPIKE | M-05 |
| 9 | M-09 | Ready for Quotation / Back to BoM | M-07 |
| 10 | M-10 | Quote fields + line pricing | G-01, M-09 |
| 11 | M-11 | Create Quote from BoMs + naming | M-10 |
| 12 | M-12 | Approval matrix + Quote Blueprint | M-11, A-04 |
| 13 | M-13 | Negotiate clone + Supplementary BoM | M-12, M-07 |
| 14 | M-14 | Quote PDF (AR/EN) + Send with CC | M-12, G-01 |
| 15 | M-15 | Tender Additional Costs on Quote | M-10 |

Take the next task whose dependencies are **Ready** on `../TASK_BOARD.md`. Blocked? Write it in your report and tell Eid the same day.
