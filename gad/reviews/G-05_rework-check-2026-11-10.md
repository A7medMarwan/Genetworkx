# G-05 rework check — 2026-11-10 (Claude, MCP read only) → **Verified**
PR #116 (Gad). Checked in the org:
1. `ord_release_so_if_pos_approved` org code = repo logic (vendor guard present). Header in the org still says "vendor guard UNTESTED" while the repo says TESTED → re-save the header in the org next time you touch it (no rework).
2. One `SO_Submit` row at 10:24:27 (Governance_Log 7668347000001327001) — no duplicate. PASS.
3. Record Locking on Sales_Orders: rule `SO Waiting for POs` (Status = Waiting for POs), lock existing records, update restricted, all profiles except Administrator, Status excluded. PASS (matches review fix 3).
4. Vendor guard: code checked; test result taken from the report (WAITING: missing PO for B → released after relink). Accepted.
5. No-PO test: SO 7668347000001323004 (QT-2026-0053-V1) Status Draft; BP_Transition 10:53:33 + SO_Created 10:53:34 in Governance_Log. PASS.
6. Q-a (non-Admin view) PASS in the non-Admin session 2026-11-10.
Cleanup: TEST G05 Deal 2, TEST G05 SO 2 / PO 2 / PO 3, `test_g05_*`, BOM-0012, QT-2026-0053-V1 + SO 7668347000001323004 = Wave 2 → delete when Eid marks G-05 Ready. SO 7668347000001242047 (QT-2026-0045-V1) is now used by G-06 (SO_Confirmed 11:36, SO_Books_Push 11:36) → keep until G-06 Ready.
