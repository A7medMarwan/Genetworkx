# Non-Admin test session 2 (Eid approved 2026-11-11 14:24 — same method as session 1, ~45 min)
Eid changes profiles / roles / Reporting To, developers run the tests, Eid restores everything at the end. Each developer writes PASS/FAIL + record name in his task report and opens one PR.

## Before the session (developers, as Administrator)
- Ammar: A-12 follow-up 1 (SLA restart on reclaim) pasted in the org, so test 4 checks it too.
- Gad: create 2 TEST Leads owned by **Mohamed Gad**: `TEST_S2_CALL` and `TEST_S2_NOCALL` (any Lead_Source); Ammar sets their SLA_Due_At to **session start + 15 min** with `test_a12_set_due`.

## Setup (Eid, Setup → Users) — write the current values first, to restore them
| User | Profile during session | Role during session | Reporting To | Restore to |
|---|---|---|---|---|
| Ammar Esmail | Pre-Sales Engineer | Pre_Sales_Engineer | — | Administrator / previous role |
| Ahmed marwan | (keep Administrator) | Sales_Manager | — | previous role |
| Mohamed Gad | Sales Representative | Sales_Representative | **Ahmed marwan** | Administrator / previous role / previous Reporting To |
Users log out / in after the change.

## Tests
| # | Task | Who | Steps | Expected |
|---|---|---|---|---|
| 1 | A-15 T3 | Ammar | Open **TEST M03 Deal 1** → click its Account (**Test M03 Account 1**) | Visible, **Read Only** (rule `Accounts_SalesBranch_to_PreSales`) |
| 2 | M-05 retest | Marwan → Ammar | Marwan adds Ammar to Collaborators on **BOM-0004**; Ammar adds a Vendor Quote → Save | Saved |
| 3 | M-05 retest | Ammar | On BOM-0004 change the Qty of one line → Save | **Refused with a message** (no silent refuse) |
| 4 | A-12 T2 (workflow) | Gad | Before the due time, log a **Call** on `TEST_S2_CALL` (as owner) | After the due time: owner still Gad, no reclaim |
| 5 | A-12 reclaim | — (wait) | `TEST_S2_NOCALL`: no activity | After the due time: owner = **Ahmed marwan** (Gad's Reporting To), status SLA Breached - Pending Reallocation, **new SLA_Due_At** (follow-up 1), reclaim email received by Gad + Marwan |
| 6 | shr_notify receipt | Marwan | Check his mailbox (and Junk) after test 5 | Reclaim email from the org owner address |
| 8 | G-11 T4 allowed path | Eid → Ammar | After tests 1–3: Eid sets Ammar's role to **Operations_Manager** (profile stays Pre-Sales Engineer); Ammar runs the override on an On-demand agreement with no balance (Gad gives the record) | ALLOWED_OVERRIDE + Governance_Log `Dispatch_Override` |
| 9 | G-10 lock | Gad (Sales Rep) | Open an **Active** agreement (Gad makes one before the session) → try to edit a field | Edit refused (Record Locking); End Agreement not shown to Sales Rep |
| 7 | M-05 cleanup | Marwan | After test 3 PASS, remove Ammar from Collaborators | Ammar no longer sees BOM-0004 |

Not in this session: G-06 notify Operations_Manager + Accountant, A-12 T1 (Thursday → Sunday, run next Thursday as Administrator).

## After
Eid restores the 3 users (profile, role, Reporting To). Claude checks via MCP: Vendor Quote on BOM-0004, both TEST_S2 Leads (Owner, Lead_Status, SLA_Due_At), Governance_Log rows — then sets M-05 / A-12 follow-up Verified.

## Results (2026-11-12 13:35–14:10, Eid + developers; checked via MCP)
| # | Test | Result |
|---|---|---|
| 1 | A-15 T3 — Pre-Sales opens the Account | **PASS** (Eid) |
| 2 | M-05 — collaborator saves a Vendor Quote on BOM-0004 | **FAIL** — refused: field **BoM Type** turned red, "Collaborators can edit Vendor Quotes only" although BoM Type was not changed. BOM-0004 last modified 2026-11-11 09:58 (Observed) → regression of the M-05 Client Script fix |
| 3 | M-05 — collaborator changes a Qty | **PASS** — refused with a message |
| 7 | M-05 — collaborator removed | **PASS** |
| 4 | A-12 T2 — owner Call before the due time | **PASS** on the 2nd run: first Call 13:52 was after the 13:45 due time (both Leads reclaimed 13:45:36, correct); re-run with SLA 14:00 → `TEST_S2_CALL` kept by Gad (Call 13:52:55 after Assigned_At 13:50:58), no breach row at 14:00 (Observed) |
| 5 | A-12 reclaim | **PASS** — `TEST_S2_NOCALL` → owner marwan (Gad's Reporting To), SLA Breached, **new SLA_Due_At** Sun 2026-11-15 10:01 (business hours), Governance_Log `Lead_SLA_Breach` 7668347000001555006 (Observed) |
| 6 | shr_notify receipt | **FAIL** — no mail received by Gad or Marwan (Inbox + Junk) |
| 9 | G-10 lock (Sales Rep on Active SA-0011) | **PASS** (Eid) |
| 8 | G-11 T4 allowed path | **PASS** — `agr_check_dispatch(SA-0006, Ammar)` with Ammar's role = Operations_Manager → `ALLOWED_OVERRIDE` (Eid screenshot 14:06) |
Prep notes: SA-0011 was created by hand (no Source_Quote) → `agr_activate` correctly FAILED ("no Source_Quote"); Contract Status set to Active by hand only for test 9 → test data.
