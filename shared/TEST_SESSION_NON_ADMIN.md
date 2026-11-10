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
