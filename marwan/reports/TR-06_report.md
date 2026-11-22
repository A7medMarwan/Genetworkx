# Report — TR-06 — Receivable cheques
Developer: Marwan · Date: 2026-11-19 · Status: Partial — built in the org, BLOCKED at T1 on the deposit-to account (Q1); T2–T5 NOT RUN. Handed to Eid as is (Marwan 2026-11-19)

## Built
| Item | Type | Actual link name | Notes |
|---|---|---|---|
| Books TEST accounts | Books (Other Current Asset) | | Notes Receivable 1557917000000252062 · Cheques Under Collection 1557917000000252066 (2026-11-19) → GL_Accounts NOTES_RECEIVABLE / CHEQUES_UNDER_COLLECTION |
| Journal_Rules | Treasury config | | CHQ_REC_DEPOSIT / COLLECT / BANK_FEE / RETURN — 2 lines each, seen in the org 2026-11-19 |
| Cheques fields | form | | + Invoice_IDs, Deposit_Type (Bank / Carrier), Carrier_Name, Bank_Fee, Payment_Trace |
| CHQ_REC_Process | Blueprint (Cheques, condition Direction = Receivable) | | Received → Under Collection (Deposit) → Collected (Collect); Under Collection → Rejected (Reject) → Under Collection (Redeposit) / Returned (Return) |
| trs_chq_customer_payment | function | | mode Treasury: customer payment into NOTES_RECEIVABLE applied to Invoice_IDs; mode Books: link by reference CHQ-<bank>-<no>; idempotent |
| trs_chq_rec_on_create | Cheques On Success (Created) | | receivable → customer payment |
| trs_chq_rec_after_deposit | Blueprint After (Deposit + Redeposit) | | link payment if missing; CHQ_REC_DEPOSIT once (Redeposit = SKIP) |
| trs_chq_rec_after_collect | Blueprint After (Collect) | | CHQ_REC_COLLECT + CHQ_REC_BANK_FEE if fee > 0 |
| trs_chq_rec_after_return | Blueprint After (Return) | | CHQ_REC_RETURN, payment trace + [SYS], DELETE customer payment, invoices re-read |
| trs_due_alerts v2 | schedule | | + receivable cheques in hand (stage Received) |
| trs_source_values v6 | function | | + Bank_Fee |

## Deviations from the task
(none yet)

## Tests
| Test ID | Result | Note |
|---|---|---|
| TR06-T1 receive for a TEST invoice (mode Treasury) | FAIL (run 1) | 19-Nov 14:34 R-001 → Books 11016 "Involved account types are not applicable": deposit-to = Notes Receivable 1557917000000252062 (Other Current Asset) refused; nothing created in Books. Fix pending (Q1) |
| TR06-T2 deposit → collected with fee 25 → 3 journals once | NOT RUN | |
| TR06-T3 rejected → returned | NOT RUN | |
| TR06-T4 rejected → re-deposited → collected | NOT RUN | |
| TR06-T5 mode Books: payment linked by reference | NOT RUN | |

## Questions / blockers
1. (T1 run 1 + UI probe 19-Nov) Books "Deposit To" lists only Credit Card (TEST Bank TR), Cash (Undeposited Funds, Petty Cash) and Other Current Liability accounts — the Other Current Asset "Notes Receivable" 1557917000000252062 is refused (11016). Proposed: GL NOTES_RECEIVABLE = Undeposited Funds (accountant to confirm); 252062 then unused → cleanup list. Note: TEST Bank TR is a Credit Card type account in Books.
   Earlier text: Customer payment "deposit to" = GL NOTES_RECEIVABLE (an Other Current Asset in a real chart): accepted account type Not Verified until T1 (TR05-P1: a normal Other Current Liability was accepted as vendor paid-through).
2. Q6 (open): who creates the customer payment — Treasury or the Books accountant (Settings Receivable_Payment_By; both paths built, T5 covers mode Books).
3. Journal_Rules CHQ_REC_BANK_FEE: the amount column was not visible in the screenshot — it must read Bank_Fee (not Amount). Not confirmed.
4. After Q1: retry R-001 by Save & Execute `trs_chq_customer_payment(<R-001 id>)`, then T2–T5 as planned.

## Test records (cleanup)
- Books TEST invoices (customer Test M03 Account 1, 1,000 EGP each): 1557917000000252069 (T1/T2), 1557917000000252085 (T3/T5), 1557917000000252101 (T4)
- Creator Cheques R-001 (receivable, stage Received, no Books payment)
- Books account Notes Receivable 1557917000000252062 (Other Current Asset) — unused if Q1 = Undeposited Funds
