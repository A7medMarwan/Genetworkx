# How we work (GitHub — all developers)
1. Your branch is ready: **`ammar`**, **`marwan`** or **`gad`** (already created — do not create other branches). `git checkout <your-name>` then `git pull origin main` to get the latest.
2. Pick the next task in your README order whose dependencies are **Ready** on `TASK_BOARD.md`.
3. Read the task file + the spec sections it points to. Using an AI assistant? Open **your folder** (`ammar/` …) — it reads `CLAUDE.md` / `AGENTS.md`. Give it ONE task at a time.
4. Build in the Zoho org **only** what the task lists, with the exact names. Shared function not Ready yet → call a stub and say so.
5. Every Deluge function you create/change → save its code in `src/deluge/<function_name>.dg` (same code as in Zoho). Header comment: task ID, author, `// UNTESTED` until tests pass.
6. Run every acceptance test. Record PASS / FAIL / NOT RUN with evidence.
7. Write `<your-folder>/reports/<TASK-ID>_report.md` from `shared/REPORT_TEMPLATE.md`. Set your row on `TASK_BOARD.md` to **Review**.
8. Commit (`<TASK-ID>: <short message>`), push your branch, open **one Pull Request per task** from your branch to `main` (template fills in). After it is merged: `git pull origin main` before the next task.
9. Eid + Claude review the PR + the org via MCP → **approve** (Eid merges, row → Ready) or **request changes** (row → Rework, fix list in the PR).
10. Never push to `main`. Never edit another developer's folder or `project/`. Questions → in the PR / report, and tell Eid the same day.

Definition of Done = built as specified + all tests PASS with evidence + code in `src/deluge/` + report + PR merged.

## Shared Zoho login (decision 2026-11-01)
The whole team uses **one Zoho login**. Zoho cannot tell who did what, so:
- Write `[A-04 Ammar]` (task + your name) at the start of the **description** of every function, workflow, blueprint, button, layout rule and validation rule you create or change.
- **Never edit the same function / blueprint / layout at the same time** as someone else (last save wins and silently overwrites). The owner of a module in `CRM_DESIGN_SPEC §1` is the only one who edits it; anything else → ask in the PR.
- Who did what = Git history + your report, not the Zoho audit log.
- Permission tests run with the `TEST_<role>` users (A-02), never with the shared login.

## `main` is not technically protected (GitHub Free)
Nothing stops a push to `main` — the rule is: **never push to `main`**, only PRs from your own branch. Eid + Claude check `main` history at every review.
