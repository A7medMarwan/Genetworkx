# Report — TR-07 — Reports for Finance
Developer: Marwan · Date: 2026-11-22 · Status: Partial — 5 reports + page built and checked; Facility usage per bank waits for Q1

## Built
| Item | Type | Actual link name (display names; link names: Claude via MCP) | Notes |
|---|---|---|---|
| L/Gs expiring | report (Letters_of_Guarantee) | | stage Issued / Release Requested, Expiry_Date in the next 30 days, sort Expiry_Date ↑ |
| Cheques due | report (Cheques) | | stage Issued / Received / Under Collection, Due_Date in the next 7 days, grouped by Direction |
| Cheques under collection | report (Cheques) | | Direction Receivable AND stage Under Collection, grouped by Bank (no Sum option in Grouping — not needed by the task) |
| Rejected cheques | report (Cheques) | | stage Rejected |
| Installments due | report (Installments) | | stage Due, sort Due_Date ↑, grouped by Loan |
| Failed postings | report (Journal_Log) | | exists (TR-01) — reused |
| Facility usage per bank | report(s) | | see Q1 |
| Overdue cheques (Eid 2026-11-22 14:05) | report (Cheques) | | Due_Date before today AND Current Stage not equal to Collected / Cleared / Returned / Cancelled (AND only); grouped by Direction, sort Due_Date ↑; added to page Treasury Today. 1st try used "last n days = 1" (= yesterday only) → changed to "before today" |
| Treasury today | page | | the reports embedded, no code |

## Deviations from the task
- Filters use only AND (+ "not equals" for the closed stages) instead of "stage is A or B" — the builder saved OR + AND with no parentheses (Creator lesson).

## Tests
| Test ID | Result | Note |
|---|---|---|
| TR07-T1 each report matches the records (2 examples) | PASS (5 of 6 reports + page; facility = Q1) | 2026-11-22 page Treasury Today (live, Marwan): **Cheques Due** = cheque No 4 (Receivable, Under Collection, 1,000 EGP, due 29-Nov) — matches; **Installments Due** = loan No 3 installment 1, 20,000, due 22-Nov — matches; Rejected Cheques empty (cheque 2 is Returned) — matches; L/Gs Expiring empty (L/G 7 expires in 3 months; L/G 1 extended to 18-Jan-2027) — matches; Failed postings 2 rows (TEST_TR01_UNBAL = TR01 negative test; LG_FORFEIT of L/G …53082 from TR03-T5, before the rule existed). Cheques Under Collection: run 1 showed 16 of 16 cheques (filter not saved); filter rebuilt (Direction = Receivable AND Current Stage = Under Collection) → only cheque No 4, 1,000, due 29-Nov, under TEST Bank TR — matches |
| TR07-T2 Overdue cheques: payable cheque 1002 (due 19-Nov, Issued) shows | PASS | 2026-11-22 (Marwan): page Treasury Today → Overdue Cheques shows cheque 1002 |

## Questions / blockers
1. **Facility usage per bank (limit / used / available):** LG_Used / LG_Available / Loan_Used / Loan_Available are computed on the Banks form (On Load, `trs_bank_usage`) and never stored (design §1.5, TR-02) → a Creator report on Banks shows them empty. Without code a report can show: Banks (limits) + grouped / pivot reports of open L/Gs and Received loans by bank (used). "Available" as one column needs either stored values (e.g. a daily snapshot form filled by a schedule) or a page with code — both beyond "reports + page with no code". Eid / Claude decide.
2. The 30 / 7-day windows are report criteria (Creator report criteria cannot read Settings). Values are the task's; LG_Alert_Days max = 30 matches.
3. Probe P1 (2026-11-22): report criteria offer "Current Stage" and "Due Date next n days" (Observed). The builder joined OR + AND rows with no parentheses (text "A || B && C") → rebuilt with AND + "not equals" only.
4. Overdue items are not shown: "next n days" excludes past dates, so an open cheque whose Due_Date has passed (e.g. payable cheque 1002, Issued, due 19-Nov) is in no report. Add an "Overdue cheques" report (Due_Date before today + open stages)? Eid decides.
5. Failed postings row LG_FORFEIT of L/G 5015998000000053082 (TR03-T5, rule was missing): Retry now would post the forfeit journal for that TEST L/G, or leave it for cleanup — Eid decides.

## Test records (cleanup)
(none — reports read existing TEST data)
