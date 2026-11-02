# A-05 — Rework (review 2026-11-02, Eid + Claude)
Verified in the org: module + fields, 3 test rows, Event_Time correct in the current code (first row `TEST_A05` is +10h from an older version — test row only). Code reviewed: OK.

## Eid's decisions
| # | Item | Decision |
|---|---|---|
| 1 | **Actor** | Keep `Actor` as a **User** field and fill it. Not a text field. |
| 2 | Admin can edit/delete log rows (A05-T2) | **Accepted** — Zoho cannot restrict Administrator. Non-Admin profiles View only. T2 = PASS with this note. |
| 3 | Record_Name | **Remove it from the layout** (leave Unused). Module_Name + Record_ID are enough to open the record. |
| 3b | Related_Deal | Function fills it automatically when `module == "Deals"` (Related_Deal = record_id). Contract unchanged. |
| 4 | Snapshots | Keep 2000 characters + truncation. |

## How to fill Actor (do in this order)
1. `email = zoho.loginuserid;`
2. Get the user id for that email with the CRM Users API through the connection **`{{CONN_CRM}}`** (Eid creates it; scope to read users). Call: search users by email → take `users[0].id`.
3. `log_row.put("Actor", user_id);` If the lookup fails → do **not** fail the log: leave Actor empty, put the email at the start of Reason as `[actor: email]`, and `info` the error.
4. Test it from a **button run by a non-Owner user** (not only Execute in the editor) and write which user appears in Actor. Remove the test button afterwards only with Eid's OK (no-delete rule) — or test from an existing blueprint/workflow when one exists.

Until `{{CONN_CRM}}` exists: keep the code with the placeholder, mark T1 = NOT RUN for Actor.
