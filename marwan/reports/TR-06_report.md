# Report — TR-06 — Receivable cheques
Developer: Marwan · Date: 2026-11-22 · Status: Complete — B1 fixed (Eid 2026-11-22), T1–T5 PASS

## Built
| Item | Type | Actual link name | Notes |
|---|---|---|---|
| Books TEST accounts | Books (Other Current Asset) | | Notes Receivable 1557917000000252062 · Cheques Under Collection 1557917000000252066 (2026-11-19) → GL_Accounts NOTES_RECEIVABLE / CHEQUES_UNDER_COLLECTION |
| B1 fix (Eid 2026-11-22 11:14) | Books | | Notes Receivable 1557917000000252062 type changed Other Current Asset → **Cash** (accepted, ID kept — Marwan 2026-11-22) · new Bank-type account **TEST Bank TR2** 1557917000000288008 → Banks "TEST Bank TR" Books_Bank_Account_ID |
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
| TR06-T1 receive for a TEST invoice (mode Treasury) | PASS (run 2) | Run 1 FAIL 19-Nov 14:34: receivable cheque No 1 ("R-001" in the plan) → Books 11016 "Involved account types are not applicable" (deposit-to Notes Receivable 1557917000000252062 was Other Current Asset); nothing created. Run 2 2026-11-22 after the B1 fix (account → Cash): Save & Execute `trs_chq_customer_payment(<cheque No 1 ID>)` → **OK: 1557917000000289002** (customer payment). A first Execute failed "Line:(1)" before any code ran (argument value — not isolated). Invoice status after: see T2 note |
| TR06-T2 deposit → collected with fee 25 → 3 journals once | PASS | 2026-11-22 11:42 (Marwan), cheque No 1: Deposit (Bank) → Under Collection, CHQ_REC_DEPOSIT OK 1557917000000291001 (Books journal #32, 1,000); Collect, Bank_Fee 25 → Collected, CHQ_REC_COLLECT OK 1557917000000292001 (#33, 1,000) + CHQ_REC_BANK_FEE OK 1557917000000289018 (#34, **25** → the rule reads Bank_Fee). Line accounts not checked one by one (Claude via MCP). Also seen: trs_due_alerts v2 on 20-Nov 07:01 sent ONE e-mail for this cheque (1 day left) and marked both thresholds 3 and 1 |
| TR06-T3 rejected → returned | PASS | 2026-11-22 11:47–11:48 (Marwan), cheque No 2, invoice INV-000006 1557917000000252085: On Create → customer payment OK 1557917000000293002 (Books payment number 3); Deposit → CHQ_REC_DEPOSIT OK 1557917000000294001; Reject (no journal); Return → CHQ_REC_RETURN OK 1557917000000295001, Payment_Trace + [SYS] trace written BEFORE the delete, DELETE code 0 "The payment has been deleted.", invoice re-read → overdue, balance 1000 |
| TR06-T4 rejected → re-deposited → collected | PASS | 2026-11-22 11:51–11:52 (Marwan), cheque No 3, invoice 1557917000000252101: customer payment OK 1557917000000296002; Deposit → CHQ_REC_DEPOSIT OK 1557917000000297001; Reject; Redeposit → CHQ_REC_DEPOSIT **SKIP: already posted** (no second journal — draft note 2); Collect (fee 0) → CHQ_REC_COLLECT OK 1557917000000298001, no BANK_FEE |
| TR06-T5 mode Books: payment linked by reference | PASS | 2026-11-22 (Marwan), Settings Receivable_Payment_By = Books: cheque No 4 (no Invoice_IDs) → 11:59 "WAIT: no Books payment with reference CHQ-TESTBankTR-4" (nothing created; the line showed only after a page refresh); payment recorded by hand in Books on INV-000006 with that reference → Deposit 12:01 → "LINKED: 1557917000000288028 (found in Books by reference)", Books_Payment_ID stored, CHQ_REC_DEPOSIT OK 1557917000000289029. Settings must go back to Treasury after the test (Marwan to confirm) |

## Questions / blockers
1. **Solved 2026-11-22 (Eid 11:14):** account type changed to Cash, T1 run 2 PASS. History: (T1 run 1 + UI probe 19-Nov) Books "Deposit To" lists only Credit Card (TEST Bank TR), Cash (Undeposited Funds, Petty Cash) and Other Current Liability accounts — the Other Current Asset "Notes Receivable" 1557917000000252062 is refused (11016). Proposed: GL NOTES_RECEIVABLE = Undeposited Funds (accountant to confirm); 252062 then unused → cleanup list. Note: TEST Bank TR is a Credit Card type account in Books.
   Earlier text: Customer payment "deposit to" = GL NOTES_RECEIVABLE (an Other Current Asset in a real chart): accepted account type Not Verified until T1 (TR05-P1: a normal Other Current Liability was accepted as vendor paid-through).
2. Q6 (open): who creates the customer payment — Treasury or the Books accountant (Settings Receivable_Payment_By; both paths built, T5 covers mode Books).
3. ~~CHQ_REC_BANK_FEE amount column~~ confirmed by T2: the fee journal #34 was 25 (reads Bank_Fee).
4. ~~Retry after Q1~~ done (T1 run 2 by Save & Execute). Note: a customer payment that fails at receipt has no Retry action yet — covered by review decision 3 (payments in Journal_Log + Retry, next PR).

## Test records (cleanup)
- Books TEST invoices (customer Test M03 Account 1, 1,000 EGP each): 1557917000000252069 (T1/T2), 1557917000000252085 (T3/T5), 1557917000000252101 (T4)
- Creator receivable cheques No 1 (Collected, payment 1557917000000289002), No 2 (Returned, payment 1557917000000293002 deleted — trace on the record), No 3 (Collected, payment 1557917000000296002), No 4 (Under Collection, payment 1557917000000288028 recorded by hand in Books). Cheque_No is a number, so the plan names R-001…R-004 = No 1…4
- Books journals (TEST): #32 #33 #34 (cheque 1), 294001 + 295001 (cheque 2), 297001 + 298001 (cheque 3), 289029 (cheque 4)
- Books account TEST Bank TR 1557917000000252002 (Credit Card) — replaced by TEST Bank TR2 1557917000000288008 → cleanup
- Books account Notes Receivable 1557917000000252062 — now Cash type (Eid 2026-11-22), in use as GL NOTES_RECEIVABLE
