# Review checklist (Eid + Claude, via MCP on the GNETWORX org)
For every task in Review:
0. PR uses the template, from the developer's own branch, one task per PR, code saved in src/deluge/.
1. Report exists, every test has PASS / FAIL / NOT RUN. No screenshots needed — Claude re-checks in the org via MCP, Eid confirms.
2. Every item in Build exists with the reported API name (getFields / getModules / getFunctions / getBlueprint).
3. Nothing extra: no unlisted fields, sections, workflows, buttons (compare to task + UX_LAYOUT_STANDARD).
4. Section order + labels match UX_LAYOUT_STANDARD; help text on fields with rules.
5. No hardcoded numbers/roles in Deluge (search code for digits/role names) — config only.
6. Shared functions used (no own logging/retry/business-hours/Books logic).
7. Deluge safety: parentheses on &&/||, ifnull(...).trim(), IDs as text, no workflow loops.
8. Placeholders still placeholders; no invented connection/org names.
9. Re-run 1–2 acceptance tests ourselves.
10. Verdict: Ready / Rework (short fix list in TASK_BOARD Notes).
