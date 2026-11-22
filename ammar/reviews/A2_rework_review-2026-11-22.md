# A2 rework (Cleanup Wave 2) — review 2026-11-22 (Claude, MCP Gnetworkx-crm, Dev org944865691)
PR #204 — **Verified**, merged.

| Check | Result |
|---|---|
| 20 A-11 Leads + 9 Contacts from the rework table | COQL by ID and by name → 204 (gone) |
| Lead TEST_A13_F1 7668347000001676168 | gone |
| Functions `test_a12_set_due`, `ld_converted_status_probe`, `test_a08_probe_request` | not in the org function list; `.dg` files removed in the PR |
| Kept on purpose: `ld_conversion_snapshot`, `test_retry_target` | still in the org (correct) |
| Accounts validation rule "ETA Activity Code" 7668347000001043024 | gone; 6 live rules remain |

Open
- A5: PR body is still the empty template → fill it next PR (process).
- A4 (Thursday SLA test) not part of this PR — still open.
