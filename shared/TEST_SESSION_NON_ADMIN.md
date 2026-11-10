# Non-Admin test session (Eid 2026-11-10, option A — temporary profile/role swap, ~45 min)
Eid changes profiles/roles, developers run the tests, Eid restores. Write each result (PASS/FAIL + record name) in your task report and open a PR for that task only.

## Setup (Eid, Setup → Users)
| User | Profile during session | Role during session | Restore to |
|---|---|---|---|
| Ammar Esmail | Pre-Sales Engineer | Pre_Sales_Engineer | Administrator / previous role |
| Ahmed marwan | (keep Administrator) | Sales_Representative | previous role |
| Mohamed Gad | Sales Representative | Sales_Representative | Administrator / previous role |
Users refresh / log out-in after the change.

## Tests
| # | Task | Who | Steps | Expected |
|---|---|---|---|---|
| 1 | A-15 T1 | Ammar | Open **TEST M03 Deal 1** (owner Marwan, now Sales branch) | Visible, **Read Only**, Take button visible |
| 2 | A-15 T2 | Ammar | Search **test1** (owner Gad — Gad is Sales_Representative now, so use a Deal owned by **GNetworkx** instead, e.g. TEST_A12_1's converted Deal or any Admin-owned TEST Deal) | Not visible |
| 3 | A-15 T3 | Ammar | From TEST M03 Deal 1 click the Account name | Report: opens / no permission |
| 4 | M-04 T1 | Ammar | On a TEST ITSM Deal at Solution Design with Primary Pre-Sales already = marwan → click **Take** | "Already taken by marwan", nothing changed |
| 5 | M-05 (a) | Ammar | Before being added: open **BOM-0002** | Not visible |
| 6 | M-05 (b) | Marwan → Ammar | Marwan adds Ammar to Collaborators on BOM-0002; Ammar opens it, adds a Vendor Quote, tries to change Qty / BoM Type | Visible; Vendor Quote saved; Qty / BoM Type refused |
| 7 | M-05 (c) | Marwan → Ammar | Marwan removes Ammar from Collaborators; Ammar refreshes | Not visible (share revoked) |
| 8 | G-05 Q-a | Gad | Open **TEST G05 SO 2** / an SO in Waiting for POs | Accountant / Administrator transitions (e.g. POs Approved) not shown; locked fields not editable |
| 9 | A-12 view | Gad | Open a TEST_A12 Lead not owned by Gad | Report what is visible (Leads sharing) |

## After
Eid restores all three users. Claude checks the records via MCP (Vendor Quote on BOM-0002, Governance_Log rows) and sets the tasks Verified.

## Results (2026-11-10 11:12–11:33, Eid + developers; records checked via MCP)
| # | Test | Result |
|---|---|---|
| 1 | A-15 T1 — Pre-Sales opens TEST M03 Deal 1 | **PASS** — visible, Read Only, Take shown |
| 2 | A-15 T2 — TEST A15 Admin Deal (7668347000001355018, owner GNetworkx) by direct link | **PASS** — not visible |
| 3 | A-15 T3 — open the Deal's Account | **Not visible** to Pre-Sales → Eid decision (Accounts Read Only for Pre-Sales?) |
| 4 | M-04 T1 — second Take | **PASS** — "Already taken by marwan" |
| 5 | M-05 (a) — BoM before being added | **PASS** — not visible |
| 6 | M-05 (b) — after added | **PASS** — visible (share works) |
| 7 | M-05 (b) — Vendor Quote / Qty | First run on BOM-0002 = Cancelled → locked by M-07 (correct, wrong record). Re-run on **BOM-0004** (Draft): Vendor Quote **saved** (BOM-0004 modified 11:30:13 by Ammar — MCP); Qty change **not saved — but no message shown** (Client Script suspected time-out on a large subform — Not Verified) → M-05 follow-up |
| 8–9 | M-05 (c) — removed | **PASS** — not visible (share revoked) |
| 10 | G-05 Q-a — Sales Rep on TEST G05 SO 2 | **PASS** — no Accountant transitions |
| 11 | A-12 — other owners' Leads | Not visible (Leads Private) — expected |
