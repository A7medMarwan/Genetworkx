# Ammar — Cleanup Wave 2 (source: project/CLEANUP_TASK_2026-11-10.md + project/CRM_CLOSURE_PLAN.md item A2)

Rules: one record at a time, by ID (or exact name when no ID yet), no mass delete. Order: Integration_Log → Deal → Account; Leads and functions last. A record linked to another developer's record (Marwan / Gad) → skip and write why.
Not mine, not deleted: `TEST G04 Account 2 - Cloud & Cyber-Physical Security` (Gad, GXX in the name).

## Evidence (item · ID · deleted Y / skipped + reason)
### Deals (A-13 conversion tests, with IDs)
| Item | ID | Deleted |
|---|---|---|
| TEST A13 Deal | 7668347000001237331 | Y (2026-11-15, per Ammar) |
| TEST A13 Deal | 7668347000001237362 | Y (2026-11-15, per Ammar) |
| TEST A13 Deal | 7668347000001237420 | Y (2026-11-15, per Ammar) |
| TEST A13 Deal | 7668347000001277011 | Y (2026-11-15, per Ammar) |
| TEST A13 Deal | 7668347000001277035 | Y (2026-11-15, per Ammar) |
| TEST A13 Deal | 7668347000001277091 | Y (2026-11-15, per Ammar) |

### Deals (A-13, names only — IDs to be read by Claude via MCP; search `TEST_A13_R` / `TEST A13` in Deals)
| Item | ID | Deleted |
|---|---|---|
| TEST_A13_R9_Co - Managed IT Services & Outtasking (Dec 12) | (Claude reads) | Y (2026-11-15, per Ammar) |
| TEST_A13_R9_Co - Cloud & Cyber-Physical Security (Nov 19) | (Claude reads) | Y (2026-11-15, per Ammar) |
| TEST_A13_R11_Co - Managed IT… (Dec 12) | (Claude reads) | Y (2026-11-15, per Ammar) |
| TEST_A13_R10_Co - Managed IT… (Nov 27) | (Claude reads) | Y (2026-11-15, per Ammar) |
| TEST_A13_R3_Co - Telecom & Cabling Infrastructure (Dec 11) | (Claude reads) | Y (2026-11-15, per Ammar) |
| TEST_A13_R2_Co - Managed IT… (Dec 11) | (Claude reads) | Y (2026-11-15, per Ammar) |
| TEST_A13_R_Co ×3 (Dec 11, Nov 26, Nov 30) | (Claude reads) | Y (2026-11-15, per Ammar) |
| TEST_A13__R_Co (Nov 26) | (Claude reads) | Y (2026-11-15, per Ammar) |
| TEST A13 Co - Managed IT… (Nov 30) | (Claude reads) | Y (2026-11-15, per Ammar) |
| TEST A13 Co 13 / 14 / 15 | (Claude reads) | Y (2026-11-15, per Ammar) |
| TEST A13 Third / Fourth / Sixth Tender / Seventh / Eighth / Ninth Co - … | (Claude reads) | Y (2026-11-15, per Ammar) |
| TEST A13 Tender Co (Jan 8 2027) | (Claude reads) | Y (2026-11-15, per Ammar) |
| TEST A13 Manual | (Claude reads) | Y (2026-11-15, per Ammar) |

### Accounts (with IDs)
| Item | ID | Deleted |
|---|---|---|
| TEST_A11_ACC | 7668347000001108733 | Y (2026-11-15, per Ammar) |
| TEST_A11_ACC2 | 7668347000001237029 | Y (2026-11-15, per Ammar) |
| TEST_A11_ACC3 | 7668347000001237045 | Y (2026-11-15, per Ammar) |
| TEST_A11_ACC4 | 7668347000001237063 | Y (2026-11-15, per Ammar) |
| TEST A13 Co | 7668347000001237329 | Y (2026-11-15, per Ammar) |
| TEST A13 Tender Co | 7668347000001237360 | Y (2026-11-15, per Ammar) |
| TEST A13 Third Co | 7668347000001237418 | Y (2026-11-15, per Ammar) |
| TEST A13 Fourth Co | 7668347000001277009 | Y (2026-11-15, per Ammar) |
| TEST A13 Sixth Tender Co | 7668347000001277089 | Y (2026-11-15, per Ammar) |

### Accounts made by A-13 conversion tests (names only — IDs by Claude)
| Item | ID | Deleted |
|---|---|---|
| TEST_A13_R9_Co (d13rco3.com) | (Claude reads) | Y (2026-11-15, per Ammar) |
| TEST_A13_R10_Co (a13rco10.com) | (Claude reads) | Y (2026-11-15, per Ammar) |
| TEST_A13_R11_Co (a13r11.com) | (Claude reads) | Y (2026-11-15, per Ammar) |
| TEST_A13_R3_Co (a13rco3.com) | (Claude reads) | Y (2026-11-15, per Ammar) |
| TEST_A13_R2_Co (a13rco2.com) | (Claude reads) | Y (2026-11-15, per Ammar) |
| TEST_A13_R_Co ×3 (a13rco.com, a14rco.com, c13rco.com) | (Claude reads) | Y (2026-11-15, per Ammar) |
| TEST_A13__R_Co (b13rco.com) | (Claude reads) | Y (2026-11-15, per Ammar) |
| TEST A13 Co 15 | (Claude reads) | Y (2026-11-15, per Ammar) |
| TEST A13 Eighth Co (eighthtest.com) | (Claude reads) | Y (2026-11-15, per Ammar) |
| TEST A13 Seventh Co (seventhtest.com) | (Claude reads) | Y (2026-11-15, per Ammar) |

### Leads
| Item | ID | Deleted |
|---|---|---|
| TEST_S2_CALL (+ its Call 7668347000001583271) | 7668347000001620001 | Y (2026-11-15, per Ammar) |
| TEST_S2_NOCALL | 7668347000001620036 | Y (2026-11-15, per Ammar) |
| A-14: Exhibition1, Web1, Web2, Mob1, Sample One / Two / Three, Imp1 + Imp2 (3:08 PM), Imp1 (3:10 PM), Imp2 (3:10 PM) | (Claude reads) | Y (2026-11-15, per Ammar) |
| A-13: TEST_A13_R7, TEST_A13_10, _11, _12 | (Claude reads) | Y (2026-11-15, per Ammar) |
| A-12: TEST_A12_1 … TEST_A12_8 | (Claude reads) | Y (2026-11-15, per Ammar) |
| A-11: TEST_A11_1 … _12, _14, I1–I3, J1–J3, K1–K3, L1–L3 | (Claude reads) | Y (2026-11-15, per Ammar) |

### Functions
| Item | ID | Deleted |
|---|---|---|
| ld_conversion_probe | (read in Setup → Functions) | Y (2026-11-15, per Ammar) |
| ld_conversion_snapshot | (read in Setup → Functions) | skipped — Associated with Workflow Action in workflow "WF_Deals_Create_AfterConversion" (Deals); cannot delete (Observed, screenshot 2026-11-15). See Questions |

## Questions
1. Contacts created by the A-13 conversion tests (seen: `TEST_A13_1`, on Account `TEST A13 Co`, Contact Role on the Deal "TEST A13 Co - Managed IT Services & Outtasking") are not in the cleanup list. They were not deleted. Should they be added to Wave 2? Who reads their IDs?
2. Function `ld_conversion_snapshot` is used by the Workflow Action in workflow **"WF_Deals_Create_AfterConversion"** on Deals (A-13), so it cannot be deleted. It looks like a live part of the conversion, not a test. Not in the cleanup list as a workflow. Was this function meant to stay? Nothing was changed.
3. Lead `TEST_A11_13` (Company TEST A11 Co 13) exists in Leads but the list says `TEST_A11_1 … _12, _14` — `_13` is not on it. Not deleted. Include it?
