# How we work (GitHub flow — all developers)
1. `git pull` on `main`. Pick the next task in your README order whose dependencies are **Ready** on `TASK_BOARD.md`.
2. Create a branch: `<your-name>/<TASK-ID>` e.g. `ammar/A-04`.
3. Read the task file + the spec sections it points to. Using an AI assistant? Open **your folder** (`ammar/` …) — it reads `CLAUDE.md` / `AGENTS.md`. Give it ONE task at a time.
4. Build in the Zoho org **only** what the task lists, with the exact names. Shared function not Ready yet → call a stub and say so.
5. Every Deluge function you create/change → save its code in `src/deluge/<function_name>.dg` (same code as in Zoho). Header comment: task ID, author, `// UNTESTED` until tests pass.
6. Run every acceptance test. Record PASS / FAIL / NOT RUN with evidence.
7. Write `<your-folder>/reports/<TASK-ID>_report.md` from `shared/REPORT_TEMPLATE.md`. Set your row on `TASK_BOARD.md` to **Review**.
8. Commit (`<TASK-ID>: <short message>`), push your branch, open a **Pull Request** to `main` (template fills in).
9. Eid + Claude review the PR + the org via MCP → **approve** (Eid merges, row → Ready) or **request changes** (row → Rework, fix list in the PR).
10. Never push to `main`. Never edit another developer's folder or `project/`. Questions → in the PR / report, and tell Eid the same day.

Definition of Done = built as specified + all tests PASS with evidence + code in `src/deluge/` + report + PR merged.
