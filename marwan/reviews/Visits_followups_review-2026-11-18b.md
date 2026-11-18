# Review — Marwan PR #212 (P1, V-05 T3, V-06, V-08, V-09) — Claude 2026-11-18 13:20
PR #212 merged. Very good PR: the P1 risk was real in **both** scripts and is fixed + re-tested with negative cases.

## MCP checks (Gentworx-creator)
| Item | Evidence | Result |
|---|---|---|
| P1 V-07 reassign v2 | Reassign_Requests …43044 "Reassigned 4 visit(s)"; Dispatched visit …38033 (SA-0011) untouched (V07-T3b) | ✔ |
| P1 V-04 generator v2 | TEST V04 Daily Feb 2027 = visits 87–96 on 15, 16, 17, 18, 21, 22, 23, 24, 25, 28 Feb — none before Start 15-Feb, Fri / Sat skipped | ✔ |
| V-09 Flag | Visit 98 …44337: Outside_Site = true, Check_In_Distance = 331, [SYS] "Checked in 331 m from the site (limit 200 m) … Ops notified", stays In Progress | ✔ |
| V-06 Comments | field `Comments` present on Visits (visit 98) | ✔ (PDF content = Observed by Marwan) |
| V-05 | code uses `zoho_oauth_connection` for the user lookup; T3b / T3c + CRM logs …1755001 / …1721001 (Observed by Marwan) | ✔ |

## Status
- **V-04 → Ready** (rating 4 — set by Claude on Eid's instruction 11:17).
- **V-08 → Ready** (rating 5 — set by Claude on Eid's instruction 11:17). Q4: add a server-side status check in `dlg_validate` (separate if: contract status must be Active or Under Renewal) — small, next PR; the filter alone is UI-only.
- **V-07** stays Ready (P1 fixed + T3b).
- **V-05 → Verified** — T3d (a real Operations_Manager login end-to-end) moves to UAT: lookup ✔, refusal ✔, CRM ALLOWED_OVERRIDE ✔ were each proven.
- **V-06 → Verified.**
- **V-09 → Verified.** Small gaps for the next PR: T5 visit id, T4 report row confirm. The "Set site = my location" button not built (task said *or*) — accepted.

## Cleanup when all Ready
Test visits (incl. 044367 / 044397 / 044337 / 034247 / 034277, 43006), SA-0012 Site Lat/Lng + Prepaid back, Reassign_Requests, anomaly rows, Daily_Logs test row, Ops_Notify_Emails test value.

## PR #215 (V-08 Q4) — Claude 2026-11-18 14:25
Merged. Code ✔ (separate ifs, same status values as the generator). V08-T6 PASS (Observed by Marwan: edit of log …40110 on SA-0011 Terminated refused; Active Dedicated saved). Check on Create **and** Edit kept (Claude): a log of an ended contract should not change; if Ops need a correction, Admin edits it. Remaining: V-09 T5 visit id + T4 report row.
