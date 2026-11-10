# How we work (GitHub — all developers)
1. Your branch is ready: **`ammar`**, **`marwan`** or **`gad`** (already created — do not create other branches). `git checkout <your-name>` then `git pull origin main` to get the latest.
2. Pick the next task in your README order whose dependencies are **Ready** on `TASK_BOARD.md`.
3. Read the task file + the spec sections it points to. Using an AI assistant? Open **your folder** (`ammar/` …) — it reads `CLAUDE.md` / `AGENTS.md`. Give it ONE task at a time.
4. Build in the Zoho org **only** what the task lists, with the exact names. Shared function not Ready yet → call a stub and say so.
5. Every Deluge function you create/change → save its code in `src/deluge/<function_name>.dg` (same code as in Zoho). Header comment: task ID, author, `// UNTESTED` until tests pass.
6. Run every acceptance test. Record PASS / FAIL / NOT RUN (no screenshots — mention the test record name if you created one).
7. Write `<your-folder>/reports/<TASK-ID>_report.md` from `shared/REPORT_TEMPLATE.md`. Set your row on `TASK_BOARD.md` to **Review**.
8. Commit (`<TASK-ID>: <short message>`), push your branch, open **one Pull Request per task** from your branch to `main` (template fills in). **Open the PR as soon as the task is in Review, before you start the next task** — you have one branch, so a PR can only be split this way. A fix after Rework = a new PR with that task only. After it is merged: `git pull origin main` before the next task.
9. Claude reviews the PR + the org via MCP → **Verified** (Claude merges the PR, row → Verified) or **Rework** (fix list in `<your-folder>/reviews/`). Questions that need a business decision go to Eid. Eid turns Verified → **Ready** once a day.
10. **Blocked by a teammate's task? Talk to Eid, not the teammate.** Only Eid changes priorities or task order.
11. **Build only on tasks that are Verified or Ready** on `TASK_BOARD.md`. Your own task in Review: you may continue on the next one of yours (Eid 2026-11-04) — if the review changes it, you redo the follow-up work. Another developer's task must be Verified. Shared function not ready yet → call a stub (step 4).
12. Never push to `main`. Never edit another developer's folder or `project/`. Questions → in the PR / report, and tell Eid the same day.

Definition of Done = built as specified + all tests PASS (verified via MCP) + code in `src/deluge/` + report + PR merged.

## Deleting records (2026-11-03)
When a task allows deletion (cleanup tasks), delete **one record at a time by its ID** from the list in the task. **Never** select-all / mass delete from a list view. Anything not on the list stays.

## Permissions rule (2026-11-02)
Every module you create: **Delete OFF** for all non-Administrator profiles (Eid). Put it in your report.

## Zoho users (2026-11-01)
Each developer has **his own Zoho user** (Administrator). The org owner account is `gnetworx@outlook.com` (Eid / MCP review) — do not use it for building.
- **Never edit the same function / blueprint / layout at the same time** as someone else (last save wins and silently overwrites). The owner of a module in `CRM_DESIGN_SPEC §1` is the only one who edits it; anything else → ask in the PR.
- Permission tests run with the `TEST_<role>` users (A-02), never with your Administrator user.

## `main` is not technically protected (GitHub Free)
Nothing stops a push to `main` — the rule is: **never push to `main`**, only PRs from your own branch. Eid + Claude check `main` history at every review.

## Decisions and follow-up (Eid 2026-11-04)
Claude reviews **once a day at about 17:00, Sunday–Thursday** (Eid 2026-11-10; Friday + Saturday off) — open your PR before 16:45 to be reviewed the same day: verified PRs are merged and set to Verified, Rework gets a fix list. Eid gets one short message per check-in, with only the critical decisions (numbered, with a recommendation).

Claude answers you directly (no wait for Eid) when:
- the answer is already in the sources (FIELD_DICTIONARY, spec, task, DECISION_LOG);
- a Zoho limit needs a workaround that gives **the same behaviour** (e.g. Client Script instead of a validation rule);
- field types / labels / API names inside the dictionary; test steps.

Goes to Eid (you keep working on the parts that do not depend on it):
- any new business rule or value; scope added or removed;
- deleting, permissions, profiles, roles, connections, org settings;
- anything the client sees, or a client question; Ready; ratings.

Every decision Claude takes alone is written in `project/DECISION_LOG.md` with **(Claude — delegated)** so Eid can review it.

## Profiles (Eid 2026-11-10)
- Non-Admin profiles: Delete OFF, Export OFF, **Import OFF** (Import skips validation and layout rules). Import = Administrator only.
- Never assign the built-in **Standard** profile to a user (Zoho does not allow turning its Export off).
