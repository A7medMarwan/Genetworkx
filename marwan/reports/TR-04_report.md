# Report — TR-04 — Loans + Installments
Developer: Marwan · Date: 2026-11-19 · Status: Review — T1–T5 PASS

## Built
| Item | Type | Actual link name | Notes |
|---|---|---|---|
| Loans | form | `Loans` | Loan_No (auto), Bank, Amount, Total_Interest, Payment_Type (Equal installments / End of loan), Issuance_Date, First_Payment_Date, Months, Journal_Notes, Comments, Remarks |
| Installments | form | `Installments` | Loan (lookup), Installment_No, Due_Date, Principal, Interest, Total, Remaining, Remarks |
| LOAN_Process | Blueprint (Loans) | | Draft → Received (Receive) → Closed (Close — reached by script; the transition exists because every stage needs an incoming one) |
| INST_Process | Blueprint (Installments) | | Due → Paid (Pay) |
| trs_loan_validate | Loans On Validate | | Amount > 0, interest ≥ 0, Months 1..120, first payment ≥ issuance |
| trs_loan_after_receive | Blueprint After (Receive) | | Amount ≤ Loan_Available, dates / months / type set, else back to Draft; LOAN_RECEIVE + installments |
| trs_loan_make_installments | function | | equal split, last row takes the rounding difference; End of loan = one row |
| trs_inst_after_pay | Blueprint After (Pay) | | INSTALLMENT_PAY; all paid → loan Closed |
| trs_due_alerts | schedule, daily | | Due_Alert_Days (3,1) → Alert_Emails_Due, once per threshold |
| trs_bank_usage v2 | function | | Loan_Used = full Amount of Received loans; 3rd argument exclude_loan_id |
| trs_source_values v4 | function | | + Loans (Journal_Date = Issuance_Date) + Installments (bank via loan, today) |
| trs_bank_on_load v2 / trs_lg_after_request v2 | | | trs_bank_usage now takes 3 arguments |

## Deviations from the task
- Installments: + `Installment_No` (order in the schedule / e-mail) and `Remarks` (system notes + alert markers — rule "[SYS] in Remarks").
- Months limited to 120 (no `while` in Deluge — nested loop of 12 × 10).
- INSTALLMENT_PAY journal date = today (the task lists no paid-date field).
- **Observed 2026-11-19:** saving `trs_bank_usage` v2 (query `Loans[… && Blueprint.Current_Stage == "Received"]`) failed with "java.lang.IllegalArgumentException: Unknown table name specified" while the Loans form had no record; after publishing LOAN_Process and adding one Draft loan it saved (which of the two fixed it: not isolated).

## Tests
| Test ID | Result | Note |
|---|---|---|
| TR04-T1 120,000 / 12,000 / Equal / 12 → Receive | PASS | 2026-11-19 (Marwan): Received, 12 installments (10,000 + 1,000 each, sums 120,000 / 12,000, last Remaining 0), LOAN_RECEIVE journal, Loan_Available 380,000 (TEST Bank TR Loan_Limit 500,000, liability 376, interest 460). Loan **5015998000000053108**, installments 053118 … 053140. |
| TR04-T2 loan above Loan_Available → refused | PASS | 2026-11-19 (Marwan): 400,000 → back to Draft, [SYS] with the available 380,000. |
| TR04-T3 pay installment 1 → Paid + journal once | PASS | 2026-11-19 (Marwan): Paid, INSTALLMENT_PAY journal (Dr 376 10,000 + Dr 460 1,000 / Cr bank 11,000), one Journal_Log row. |
| TR04-T4 pay all → loan Closed, available up | PASS | 2026-11-19 (Marwan): last installment paid → loan Closed by script, [SYS] line, Loan_Available back to 500,000. |
| TR04-T5 installment due in 3 days → one e-mail | PASS | 2026-11-19 (Marwan): loan **5015998000000053250** (20,000, 1 month) Received (LOAN_RECEIVE 1557917000000273002); its installment 5015998000000053260 was created with Due 23-Nov (the loan's First_Payment_Date was 23-Nov at Receive) → 4 days → first run 0 e-mails (correct); Due set to 22-Nov → one e-mail + [SYS] "Due alert 3 days"; next run 0. Read-only probe trs_test_due_probe used for the check (deleted, org + repo). |

## Questions / blockers
- Loans 5015998000000053108 (T1/T3/T4, Closed), the T2 Draft loan (400,000), 5015998000000053250 (T5) + their installments; Books journals LOAN_RECEIVE (incl. 1557917000000273002) + INSTALLMENT_PAY ×12 (IDs in Journal_Log). TEST Bank TR Loan_Limit 500,000, liability 376 / interest 460 = TEST mapping.

## Test records (cleanup)
- Loans 5015998000000053108 (T1/T3/T4, Closed), the T2 Draft loan (400,000), 5015998000000053250 (T5) + their installments; Books journals LOAN_RECEIVE (incl. 1557917000000273002) + INSTALLMENT_PAY ×12 (IDs in Journal_Log). TEST Bank TR Loan_Limit 500,000, liability 376 / interest 460 = TEST mapping.
