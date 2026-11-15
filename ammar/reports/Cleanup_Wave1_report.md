# Ammar — Cleanup Wave 1 (source: project/CLEANUP_TASK_2026-11-10.md)

## Answers to the open questions (Ammar, 2026-11-15)
1. `TEST A02 Lead` (company test, created by GNetworkx 2 Nov) → **Wave 1** (A-02 is Ready).
2. `TEST G04 Account 2 - Cloud & Cyber-Physical Security` → **Gad's**, not Ammar's. The name carries the GXX sign, so it is not an A-13 conversion. Ammar does not delete it (Gad's Wave 2, G-04 header items).

## Rules followed
One record at a time, by ID, no mass delete. Order: Integration_Log → POs → SOs → SA/COR → Quotes → Tenders → BoMs → Deal → Account (only if no other Deal uses it) → functions / buttons / configs. If a record links to a Wave 2 record → skip and write why.

## Evidence (item · ID · deleted Y / skipped + reason)
| Item | ID | Deleted |
|---|---|---|
| Deal TEST_A05_Deal | 7668347000000747478 | Y (2026-11-15). Related lists were empty except Stage History (auto) + 1 Governance_Log row `TEST_A05_6` (7668347000000759001), kept — not in the cleanup list. After the delete: Related Deal on that row = empty, Record_ID text still holds the Deal ID (Observed, screenshot) |
| Deal TEST_A16_1 | 7668347000000933009 | Y (2026-11-15, per Ammar) |
| Deal TEST_A16_2 | 7668347000000933021 | Y (2026-11-15, per Ammar) |
| Deal TEST_A16_3 | 7668347000000933035 | Y (2026-11-15, per Ammar) |
| Deal TEST_A16_4 | 7668347000000933051 | Y (2026-11-15, per Ammar) |
| Deal TEST A15 Admin Deal (hidden RLM chars — by ID) | 7668347000001355018 | Y (2026-11-15, per Ammar) |
| ACR-0001 | 7668347000001068001 | Y (2026-11-15, per Ammar) |
| ACR-0002 | 7668347000001068030 | Y (2026-11-15, per Ammar) |
| ACR-0003 | 7668347000001068141 | Y (2026-11-15, per Ammar) |
| ACR-0004 | 7668347000001068161 | Y (2026-11-15, per Ammar) |
| ACR-0005 | 7668347000001068168 | Y (2026-11-15, per Ammar) |
| ACR-0006 | 7668347000001108184 | Y (2026-11-15, per Ammar) |
| Account TEST_A08_1 | 7668347000000889403 | Y (2026-11-15, per Ammar) |
| Account TEST_A08_2 | 7668347000000933104 | Y (2026-11-15, per Ammar) |
| Account TEST_A08_3 | 7668347000000933118 | Y (2026-11-15, per Ammar) |
| Account TEST_A08_4 | 7668347000001043037 | Y (2026-11-15, per Ammar) |
| Account TEST_A08_5 | 7668347000001043064 | Y (2026-11-15, per Ammar) |
| Account TEST_A08_6 | 7668347000001043067 | Y (2026-11-15, per Ammar) |
| Account TEST_A08_7 | 7668347000001043069 | Y (2026-11-15, per Ammar) |
| Account TEST_A08_8 | 7668347000001043108 | Y (2026-11-15, per Ammar) |
| Account TEST_A08_10 | 7668347000001043175 | Y (2026-11-15, per Ammar) |
| Lead `TEST A02 Lead` | (ID to be read by Claude via MCP) | Y (2026-11-15, per Ammar) |
| Workflow Big Deal Rule | 7668347000000254001 | Y (2026-11-15, per Ammar) |
| Function acc_validate_cr | (read in Setup → Functions) | skipped — Associated with the live Validation Rule "Commercial Registration No" (Accounts); function description "A-08: Commercial Registration No must be 10 digits when filled" (Observed, screenshot 2026-11-15). Deleting would remove a real A-08 rule. See Questions |
| Function test_a08_probe_request | (read in Setup → Functions) | skipped — Associated with Validation Rule "ETA Activity Code" (module Accounts); Zoho: "you cannot delete an associated function" (Observed, screenshot 2026-11-15). See Questions |
| Function test_a08_set_customer | (read in Setup → Functions) | Y (2026-11-15) |
| Function test_a07_probe | (read in Setup → Functions) | Y (2026-11-15) |
| Function test_a06_nonadmin | (read in Setup → Functions) | Y (2026-11-15), after the button |
| Button TEST_A06_Log | (read in Setup) | Y (2026-11-15), Deals, deleted before its function |

## Questions
1. Function `test_a08_probe_request` is used by the Validation Rule **"ETA Activity Code"** on Accounts, so it cannot be deleted. The rule is not in the cleanup list and its name does not look like an A-08 test. Who owns it, and may the function be unlinked / deleted? Nothing was changed.
2. Function `acc_validate_cr` is on the Wave 1 list, but in the org it is used by the live Validation Rule **"Commercial Registration No"** on Accounts (A-08, "must be 10 digits when filled"). Zoho blocks the delete. Was another function meant (a test copy)? Nothing was changed.
