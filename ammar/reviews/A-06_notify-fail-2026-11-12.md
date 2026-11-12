# shr_notify — no mail received (Session 2, 2026-11-12) — Ammar (A-06 owner)
Observed: `ld_sla_check` reclaimed `TEST_S2_NOCALL` at 14:01:31 (date workflow, org owner context) and calls `shr_notify` (sender `zoho.loginuserid`) to Gad + Marwan → **no mail in Inbox or Junk** (Eid). Every alert of the project depends on this (SLA, Dead integration rows, approvals).
Do (priority, before other follow-ups):
1. Function Log of `ld_sla_check` 14:01 (and `shr_notify`): was `sendmail` called, with which `to` list (owner_email / target_email from the Users API may be empty)? Write the exact values.
2. Execute `shr_notify("<your mail>", "test", "body", "")` by hand → received or not.
3. If the list is empty → fix the e-mail read. If sendmail runs but nothing arrives → report; Claude proposes the fallback (native Email Notification action with a template, or an authenticated org email).

## Status 14:55
PR #145 (A-14 example file with data, Eid request) accepted. **shr_notify is still not investigated** — this stays priority 1 for today.

## Eid 2026-11-12 14:51 → **Pending** (deferred)
Do not work on it now; it will be fixed later. Until then every task test that needs a received e-mail is marked "NOT RUN — shr_notify pending" (not a FAIL of that task).
