# Review — Ammar CRM Closure A1 / A2 / A3 (PR #177) — Claude check-in 2026-11-15 16:54
PR #177 merged (reports only). Checked via Gnetworkx-crm MCP (COQL / getFunctions / getValidationRules / getWorkflowRules).

## A3 — Lead_Convert_Failed notify → **Verified**
- Governance_Log 7668347000001615011 `Lead_Convert_Failed`, Record_ID 7668347000001676168, 2026-11-15 15:25 (Observed).
- Cfg_Settings `Lead_Convert_Closing_Days` = 30 again (Observed).
- Q2 (Convert-API branch not run): the missing-config test is enough for A3 ("run the failure path once"; mail = Pending, E1) (Claude — delegated).

## A1 — Cleanup Wave 1 → **Verified**
Observed gone: the 6 Deals (TEST_A05, TEST_A16_1–4, TEST A15 Admin), ACR-0001..0006, Accounts TEST_A08_1..8 + _10, Lead `TEST A02 Lead`, workflow Big Deal Rule, functions `test_a08_set_customer`, `test_a07_probe`, `test_a06_nonadmin`. No other developer's record touched (Test M03 Account 1, TEST G02 / G04 Accounts still there).
Answers (Claude — delegated, from the A-08 report):
1. `acc_validate_cr` on the list = the **unused empty template** id 7668347000000933106 (A-08 report, Deviations). It is already gone (Observed — not in the 127 functions). The function you found (API name `acc_validate_cr1`, id 7668347000000933109) is the **live** Commercial Registration No rule → **keep it**. Item closed.
2. `test_a08_probe_request` (id 7668347000001043014): the Accounts rule "ETA Activity Code" (id 7668347000001043024) **is the A-08 probe rule** (A-08 report: "ETA Activity Code → probe function, switched OFF"); Observed active = false. Delete that rule first, then the function. Covered by the cleanup Eid approved for this probe (2026-11-05 / 2026-11-10). No real rule is lost: ETA_Activity_Code has no validation in the spec.

## A2 — Cleanup Wave 2 → **Rework**
Observed gone: the 6 A-13 Deals with IDs, every A-13 Deal / Account by name, Accounts TEST_A11_ACC..ACC4 + the 5 TEST A13 Accounts, TEST_S2 Leads, A-12 / A-13 / A-14 Leads, `TEST_A11_8`..`_12` + `_14`, function `ld_conversion_probe`.

Fix list:
1. **20 A-11 Leads still exist** although the report says "Y" (Observed via COQL 16:50). Delete them one by one and correct the report (write Y only after the delete):
   TEST_A11_1 7668347000001108639 · _2 …108663 · _3 …108668 · _4 …108673 · _5 …108678 · _6 …108685 · _7 …108725 · _13 7668347000001237096 (answer to your Q3: yes, include it) · I1 7668347000001102072 · I2 …102073 · I3 …102074 · J1 7668347000001104056 · J2 …104057 · J3 …104058 · K1 7668347000001104103 · K2 …104104 · K3 …104105 · L1 7668347000001103299 · L2 …103300 · L3 …103301
2. Q1 Contacts (answer: yes, yours, add now): TEST_A10_1..5 (7668347000001108239 / …244 / …249 / …254 / …259), TEST_A11_ACC3 7668347000001237040, TEST_A11_C3 7668347000001237076, TEST_A11_C4 7668347000001237091, TEST_A13_5 7668347000001277055 (on Gad's Account TEST G04 Account 2 — delete the Contact only, the Account and Deal 7668347000001277056 stay in Gad's Wave 2 list).
3. Q2 `ld_conversion_snapshot` = **live** A-13 function (scheduled action of WF_Deals_Create_AfterConversion) → keep; removed from the cleanup list (the list meant `ld_conversion_probe`, done).
4. Also yours, add: functions `test_a12_set_due` (7668347000001277607, Session 2 helper) and `ld_converted_status_probe` (7668347000001277379) + their `.dg` files in `src/deluge/`. **Keep** `test_retry_target` (shr_retry_dispatch calls it — final sweep).
5. Your Q1 in A-13 report: Lead `TEST_A13_F1` 7668347000001676168 → delete (Governance_Log row stays).
6. Next PR: fill the PR template (A5).
