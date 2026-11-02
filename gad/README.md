# Gad — GNETWORX CRM
**Your stream:** SPIKE-01 first, then Books integration, Order cycle (Accept → SO → POs → Books), Tenders, Service Agreements, KPI data.

## Start here (in this order)
1. `../shared/SYSTEM_OVERVIEW.md` — what the business does and the end-to-end flow.
2. `../shared/HOW_WE_WORK.md` — branch → build → test → report → PR.
3. `../shared/UX_LAYOUT_STANDARD.md` — simple, no extra fields, section order, clear labels.
4. `../shared/NAMING_STANDARD.md` + `../shared/SHARED_FUNCTIONS.md`.
5. Your next task in `tasks/` + the spec section it points to (`../shared/CRM_DESIGN_SPEC.md`).

## Using an AI assistant
Open this folder (`gad/`) as the AI workspace. `CLAUDE.md` / `AGENTS.md` are the rules it must follow (it reads them automatically in Claude Code / Codex-style tools; otherwise paste it first). Give it ONE task file at a time.

## Your tasks (order)
| # | Task | Title | Depends on |
|---|---|---|---|
| 1 | G-01 | SPIKE-01: Quote price/tax/PDF, Kiosk, Wizard | Org access |
| 2 | G-02 | CRM–Books integration + Products/Vendors sync | A-07 |
| 3 | G-03 | Accept + Create-SO gates | M-12, A-08 |
| 4 | G-04 | ord_create_sales_order | G-03, G-02 |
| 5 | G-05 | PO cycle + SO cycle | G-04, A-05 |
| 6 | G-06 | SO Confirmed → Books + Closed Won | G-05, A-07 |
| 7 | G-07 | Tenders module + sync | M-01, A-04 |
| 8 | G-08 | Tender ↔ Creator bank guarantees | G-07 |
| 9 | G-09 | Quotation Edits After Accept | G-06, M-13 |
| 10 | G-10 | Service Agreements + Books recurring | G-04, A-07 |
| 11 | G-11 | Renewals + On-demand balance | G-10 |
| 12 | G-12 | Sales Targets + KPI data + Incentives | M-01 |
| 13 | G-13 | SPIKE-01 cleanup (delete TEST_ items) | G-01 |

Take the next task whose dependencies are **Ready** on `../TASK_BOARD.md`. Blocked? Write it in your report and tell Eid the same day.
