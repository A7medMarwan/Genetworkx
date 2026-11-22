# Report — TR-05 — Cheque books + payable cheques
Developer: Marwan · Date: 2026-11-19 · Status: Review — probes P1 P2 + T1–T5 PASS; questions: Draft reverse rules, Advance offset (VENDOR_ADVANCES), Retry for vendor payments

## Probe (before build — Not Verified Books calls)
| Probe | Result | Note |
|---|---|---|
| P1 vendor payment by cheque through NOTES_PAYABLE on a TEST bill | PASS (2nd try) | 1st try: 2026-11-19 (Marwan, `trs_test_tr05` step 1): TEST vendor 1557917000000252024, TEST bill 1557917000000252035 (open, 1,000 EGP); `POST /vendorpayments` with paid_through_account_id = 1557917000000000376 (Other Current Liability, TEST Notes Payable) → **code 11016 "Involved account types are not applicable"**; bill unchanged (open, 1,000). → a vendor payment cannot be paid through an Other Current Liability account (Observed). **Cause (company accountant, 2026-11-19): 1557917000000000376 is the Taxes Payable account (ضرائب مستحقة الدفع), which Books does not allow in transactions — not a rule about liability accounts.** 2nd try: Marwan created a new Other Current Liability account **"Notes Payable" 1557917000000252047** → vendor payment accepted, TEST bill 252035 → **paid**, balance 0 (Observed). A 3rd run on the paid bill → 28007 "payment … is not zero" (expected). payment_id **1557917000000276002**. |
| P2 cancel = reversing journal Dr NOTES_PAYABLE / Cr AP with the vendor on the line (draft rule note 4) | PASS | 2026-11-19 (Marwan, step 2 on payment 276002): journal **1557917000000273015** Dr Notes payable 252047 1,000 / Cr الحسابات الدائنة 373 1,000 with `customer_id` = vendor on the AP line → accepted (line shows customer_name "TEST TR-05 Vendor", contact_type Vendor); vendor outstanding payable 0 → **1,000** (Observed). The payment and the paid bill stay; nothing deleted. → Cancel / Refund of a vendor-payment cheque = this reversing journal. |

## Built
| Item | Type | Actual link name | Notes |
|---|---|---|---|
| Cheque_Books | form | `Cheque_Books` | Bank, Start_No, Count (1..100), Currency, Remarks |
| Cheques | form | `Cheques` | Direction, Cheque_No, Cheque_Book, Bank, Party_ID + Party_Name (live), Amount, Currency, Exchange_Rate, Due_Date, Purpose (Bill / Advance To Vendor / Other), Bill_IDs, Debit_Account, Books_Payment_ID, Amount_In_Words_AR, Comments, Remarks |
| CHQ_PAY_Process | Blueprint (Cheques, condition Direction = Payable) | | Blank → Issued (Issue) → Cleared (Clear); Issued → Cancelled (Cancel) / Refunded (Refund); Blank → Voided (Void) |
| trs_chqbook_validate / trs_chqbook_on_success | Cheque_Books On Validate / On Success | | overlap check per bank; Count blank cheques created |
| trs_chq_validate | Cheques On Validate | | currency + exchange rate rule, party live, Arabic words, Bill IDs / Debit Account |
| trs_chq_vendor_payment | function | | vendor payment through NOTES_PAYABLE, ref CHQ-<bank>-<no>, idempotent |
| trs_chq_after_issue / _clear / _reverse | Blueprint After | | Issue (vendor payment or CHQ_PAY_ISSUE_OTHER), Clear (CHQ_PAY_CLEAR), Cancel + Refund (reversing journal) |
| trs_post_journal v5 / trs_resolve_account v3 / trs_source_values v5 | functions | | contact on AP / AR lines; GL key from the record; Cheques branch |
| Journal_Rules (new, Draft from note 4) | config rows | | CHQ_PAY_REVERSE_VP: Dr GL:NOTES_PAYABLE / Cr GL:ACCOUNTS_PAYABLE · CHQ_PAY_REVERSE_OTHER: Dr GL:NOTES_PAYABLE / Cr GL:<Debit_Account of the cheque> — Claude / Eid confirm |

## Deviations from the task
- Cancel / Refund use two new Draft events (not in the draft file) derived from note 4 — see Built.
- Advance To Vendor: vendor payment with no bills; how Books books the offset (GL VENDOR_ADVANCES) is Not Verified → question.
- USD (T4) is tested with Purpose Other (journal with currency_id + exchange_rate, proven TR00-P2); a USD vendor payment needs a USD vendor (Not Verified).
- **Observed 2026-11-19:** `trs_chq_vendor_payment` v1 / v2 would not save ("Improper Statement" at the `if(c.Purpose == "Bill")` line, also after renaming `use` / `left`); v3 saved after moving `return` out of the `for each` and looping over a list variable (which of the two: not isolated).

## Tests
| Test ID | Result | Note |
|---|---|---|
| TR05-T1 book of 10 from 1001; overlapping book refused | PASS | 2026-11-19 (Marwan): book 1001 × 10 on TEST Bank TR → 10 Payable cheques 1001–1010 in Blank (Issue / Void buttons — inserted records enter the conditional Blueprint); book 1005 × 6 → refused (overlap). Book ID: to add. |
| TR05-T2 issue 1001 for a TEST bill | PASS | 2026-11-19 (Marwan): TEST bill 1557917000000252051 (1,000). 1st Issue → cheque Issued, Party_Name filled, Amount_In_Words_AR "ألف جنيه مصري", but "vendor payment ERROR: GL key NOTES_PAYABLE has no Books account" (config not saved — no Books call, nothing posted). GL NOTES_PAYABLE = 252047 / ACCOUNTS_PAYABLE = 373 set → `trs_chq_vendor_payment` executed for cheque 1001 → vendor payment created (ref CHQ-TESTBankTR-1001, paid through Notes payable), Books_Payment_ID stored, bill paid. Payment ID: to add. |
| TR05-T3 clear 1001 → journal once | PASS | 2026-11-19 (Marwan): Clear → Cleared, CHQ_PAY_CLEAR journal (Dr Notes payable 1,000 / Cr TEST Bank TR 1,000), one Journal_Log row; Cleared has no further transition, a repeat call would SKIP (TR01-T2). Journal ID: in Journal_Log. |
| TR05-T4 issue 1002 in USD | PASS | 2026-11-19 (Marwan): cheque 1002 (ID 5015998000000053280) Issue, Purpose Other, Debit_Account BANK_FEES, 100 USD @ 50 → journal **1557917000000266015** (Journal# 30): Currency USD, Dr النفقات الأخرى 100.00 / Cr Notes payable 100.00, Creator Key CHQ_PAY_ISSUE_OTHER-5015998000000053280, Reference empty ("GL:<Debit_Account of the cheque>" resolved from the record — Observed). Base-currency amounts not shown in the journal view (5,000 EGP expected — same method as TR00-P2, where bcy_amount was Observed). |
| TR05-T5 cancel an issued cheque | PASS | 2026-11-19 (Marwan): cheque 1003 Issue as Advance To Vendor 500 (vendor payment without bills, paid through Notes payable — Observed) → Cancel → Cancelled, journal CHQ_PAY_REVERSE_VP (Dr Notes payable 500 / Cr الحسابات الدائنة 500 with the vendor on the line), vendor payable back up, Books payment kept — nothing deleted. IDs: in Journal_Log / cheque Remarks. |

## Questions / blockers
1. ~~Notes Payable as "paid through"~~ solved: the refused account 376 was Taxes Payable (accountant). A normal Other Current Liability account works as paid-through (Notes Payable 1557917000000252047).
3. **No Retry for a failed vendor payment at Issue** (Failed postings covers journals only). Seen in T2 (config missing). Proposal: an action "Retry payment" on Cheques (calls trs_chq_vendor_payment — idempotent), or log vendor payments in Journal_Log too. Eid decides.
2. **Account 376 = Taxes Payable was used as a TEST mapping before** (TR-02 LG_Liability_Account, TR-04 Loan_Liability_Account on TEST Bank TR) → TR-04 TEST journals (LOAN_RECEIVE / INSTALLMENT_PAY) posted to Taxes Payable. Cleanup must remove them; TEST Bank TR should point to 252047 (or another non-tax account) from now on.

## Test records (cleanup)
- Books TEST vendor 1557917000000252024 (TEST TR-05 Vendor) + TEST bill 1557917000000252035 (1,000 EGP, paid by the P1 vendor payment) — made by hand.
- Books account "Notes Payable" 1557917000000252047 (Other Current Liability) — created by Marwan 2026-11-19 for the tests (real Notes Payable account: accountant).
- Books vendor payment 1557917000000276002 (TEST-TR05-P1, 1,000) + reversing journal 1557917000000273015.
