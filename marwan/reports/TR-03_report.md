# Report — TR-03 — L/G alerts, extension, release, forfeit
Developer: Marwan · Date: 2026-11-19 · Status: Review — T1–T4 PASS, T5 PASS without journal (LG_FORFEIT rule missing — Q1)

## Built
| Item | Type | Actual link name | Notes |
|---|---|---|---|
| Letters_of_Guarantee fields | form | | Letter_Returned (Yes / No), Letter_Returned_Date, Bank_Release_Ref, Forfeit_Reason, Forfeit_Date; subform Extensions (New_Expiry_Date, Fee, Requested_On, Journal_ID) |
| Journal_Log field | form | `Source_Sub_ID` | for Retry of sub-row postings |
| LG_Process part 2 | Blueprint | | Issued → Release Requested (Request_Release) → Released (Release); Issued → Forfeited (Forfeit) — link names to confirm |
| trs_post_journal v4 | function | | 4th argument sub_id (key = event-record_id-sub_id) — TR-01 review |
| trs_source_values v3 | function | | + sub_id / event: Extensions.Fee + Requested_On; journal date per event |
| trs_retry_posting v2 | function | | passes Source_Sub_ID |
| trs_lg_after_issue v2 | Blueprint After (Issue) | | 4th argument "" |
| trs_lg_validate v2 | L/G On Validate | | new Extensions rows: Issued only, New_Expiry_Date > Expiry_Date, Fee ≥ 0 |
| trs_lg_ext_on_success | L/G On Success (Edited) | | Expiry updated, LG_EXTEND_FEE per row, Journal_ID on the row |
| trs_lg_after_release | Blueprint After (Release) | | letter returned + date + bank ref, else back to Release Requested; LG_RELEASE |
| trs_lg_after_forfeit | Blueprint After (Forfeit) | | reason + date, else back to Issued; LG_FORFEIT |
| trs_lg_alerts | schedule, daily | | LG_Alert_Days thresholds, bilingual e-mail, one per threshold ([SYS] marker) |

## Deviations from the task
- Extend = adding an Extensions row on an Issued L/G (edit + save), processed by an On Success workflow (no Blueprint transition — "no stage change").
- **Observed 2026-11-19:** L/G 053004 was Issued while Issued was an end state (TR-02); after adding Request_Release / Forfeit from Issued, the buttons do **not** show on 053004 — only on L/Gs that reach Issued after the Blueprint save (053054). Same behaviour as CRM Blueprint end states. 053004 stays Issued (test data — cleanup).

## Tests
| Test ID | Result | Note |
|---|---|---|
| TR03-T1 alert at today + 15, run twice | PASS | 2026-11-19 (Marwan): L/G 5015998000000053004 Expiry = today + 15 → trs_lg_alerts → one bilingual e-mail + [SYS] markers; second run → no e-mail (daysBetween works — Observed). |
| TR03-T2 extend with a fee | PASS | 2026-11-19 (Marwan): Extensions row on 053004 (today + 60, fee 250) → Expiry_Date = today + 60; Books journal Dr النفقات الأخرى 250 / Cr TEST Bank TR 250. Row Journal_ID = **1557917000000257002** (setting a field on a fetched subform row is saved — Observed); [SYS] "Extended (19-Nov-2026 10:03): expiry 04-Dec-2026 → 18-Jan-2027, fee 250.00 — journal LG_EXTEND_FEE OK: 1557917000000257002". Second save without changes: not reported (the row has a Journal_ID → skipped by code; key LG_EXTEND_FEE-053004-<row> also blocks a repeat). |
| TR03-T3 release without Letter_Returned → refused | PASS | 2026-11-19 (Marwan): new L/G **5015998000000053054** (issued after the Blueprint update) → Request Release → Release with Letter_Returned = No → refused, stays Release Requested. |
| TR03-T4 release complete → Released + journal + available up | PASS | 2026-11-19 (Marwan): L/G 5015998000000053054 Release with Letter_Returned = Yes + date + Bank_Release_Ref → Released, [SYS] line, LG_RELEASE journal (Dr TEST Bank TR / Cr cash cover 370 = margin), LG_Available back up ("as expected"). |
| TR03-T5 forfeit → Forfeited + journal | PASS (no journal — rule missing, Q1) | 2026-11-19 (Marwan): L/G **5015998000000053082** (Advance Payment 50,000) Request → Issue → Forfeit with reason + date → Forfeited, [SYS] "journal rule missing (LG_FORFEIT — accountant to define)". The journal part waits for the Draft rule (Q1). |

## Questions / blockers
1. **LG_FORFEIT has no journal rule** (TREASURY_JOURNAL_RULES_DRAFT.md: "accountant to define"). The task expects "journal posted" in T5 → until a Draft rule is given, Forfeit writes "[SYS] journal rule missing". Claude / Eid: give the Draft lines (e.g. which account the bank's payment is booked to) or accept T5 without journal.
2. (from TR-02) Exchange_Rate for a foreign-currency L/G.

## Test records (cleanup)
- L/Gs 5015998000000053004 (stays Issued — see Observed note), 5015998000000053054 (Released), 5015998000000053082 (Forfeited). Books journals: LG_ISSUE 1557917000000255001 (053004), LG_EXTEND_FEE 1557917000000257002, LG_ISSUE + LG_RELEASE of 053054 (IDs in Journal_Log).
