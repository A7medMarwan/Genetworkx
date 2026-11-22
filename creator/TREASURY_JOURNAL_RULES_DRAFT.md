# Treasury — Journal_Rules seed (DRAFT, Claude 2026-11-18)
Source: Eid's `.ds` (banking_facilities, cheques) — journal lines read by Claude (Observed in the code, **not** an accounting opinion). **Draft until the client accountant confirms each event** (Eid 2026-11-18 14:40). Marwan seeds these rows in TR-01 exactly; changes only through this file.
Account_Source: `GL:<key>` = GL_Accounts row · `BANK:<field>` = the bank's field on Banks (Books_Bank_Account_ID or its L/G / Loan GL keys).

| Event | Line | Dr/Cr | Account_Source | Amount_Field | .ds origin | Note |
|---|---|---|---|---|---|---|
| LG_ISSUE | 1 | Dr | BANK:LG_Cash_Cover_Account | Cash_Margin_Amount | L/G Draft→Open | |
| LG_ISSUE | 2 | Dr | BANK:LG_Expense_Account | Commission_Fees | L/G Draft→Open | |
| LG_ISSUE | 3 | Cr | BANK:Books_Bank_Account_ID | Bank_Debit_Amount (= margin + fees, computed) | L/G Draft→Open ("Bank credit Amount") | |
| LG_EXTEND_FEE | 1 | Dr | BANK:LG_Expense_Account | Extensions.Fee | Open→Extend / Extend→Open | per extension row |
| LG_EXTEND_FEE | 2 | Cr | BANK:Books_Bank_Account_ID | Extensions.Fee | same | |
| LG_RELEASE | 1 | Dr | BANK:Books_Bank_Account_ID | Cash_Margin_Amount | Open→Close | .ds credits bank (credit − expenses) — accountant |
| LG_RELEASE | 2 | Cr | BANK:LG_Cash_Cover_Account | Cash_Margin_Amount | Open→Close | |
| LG_FORFEIT | 1 | Dr | BANK:LG_Expense_Account | Amount | **not in the .ds** — Draft Claude 2026-11-22 | accountant confirms (expense vs receivable from the customer) |
| LG_FORFEIT | 2 | Cr | BANK:LG_Cash_Cover_Account | Cash_Margin_Amount | Draft Claude 2026-11-22 | |
| LG_FORFEIT | 3 | Cr | BANK:Books_Bank_Account_ID | Bank_Forfeit_Amount (computed = Amount − Cash_Margin_Amount) | Draft Claude 2026-11-22 | |
| LOAN_RECEIVE | 1 | Dr | BANK:Books_Bank_Account_ID | Amount | Loan Draft→Received | |
| LOAN_RECEIVE | 2 | Cr | BANK:Loan_Liability_Account | Amount | same | |
| INSTALLMENT_PAY | 1 | Dr | BANK:Loan_Liability_Account | Principal | Installment Draft→Paid | |
| INSTALLMENT_PAY | 2 | Dr | BANK:Interest_Account | Interest | same | |
| INSTALLMENT_PAY | 3 | Cr | BANK:Books_Bank_Account_ID | Total | same | |
| CHQ_PAY_ISSUE_OTHER | 1 | Dr | GL:<Debit_Account of the cheque> | Amount | Payment "Other" (CreateJournal) | Inferred: credit side = NOTES_PAYABLE |
| CHQ_PAY_ISSUE_OTHER | 2 | Cr | GL:NOTES_PAYABLE | Amount | same | |
| CHQ_PAY_CLEAR | 1 | Dr | GL:NOTES_PAYABLE | Amount | Used cheque "Pay The Bank" | |
| CHQ_PAY_CLEAR | 2 | Cr | BANK:Books_Bank_Account_ID | Amount | same | |
| CHQ_PAY_REVERSE_VP | 1 | Dr | GL:NOTES_PAYABLE | Amount | made by Marwan TR-05 (note 4) | cancel / refund of a vendor-payment cheque |
| CHQ_PAY_REVERSE_VP | 2 | Cr | GL:ACCOUNTS_PAYABLE | Amount | same | vendor on the line (Observed TR-05) |
| CHQ_PAY_REVERSE_OTHER | 1 | Dr | GL:NOTES_PAYABLE | Amount | same | swap of CHQ_PAY_ISSUE_OTHER |
| CHQ_PAY_REVERSE_OTHER | 2 | Cr | GL:<Debit_Account of the cheque> | Amount | same | |
| CHQ_REC_DEPOSIT | 1 | Dr | GL:CHEQUES_UNDER_COLLECTION | Amount | Wallet Bank Deposit / Carrier | |
| CHQ_REC_DEPOSIT | 2 | Cr | GL:NOTES_RECEIVABLE | Amount | same | |
| CHQ_REC_COLLECT | 1 | Dr | BANK:Books_Bank_Account_ID | Amount | Under Collection → Collected | USD: .ds divides by exchange rate — use the TR00-P2 currency method |
| CHQ_REC_COLLECT | 2 | Cr | GL:CHEQUES_UNDER_COLLECTION | Amount | same | |
| CHQ_REC_BANK_FEE | 1 | Dr | GL:BANK_FEES | Bank_Fee | Collected → Collected With Expense | |
| CHQ_REC_BANK_FEE | 2 | Cr | BANK:Books_Bank_Account_ID | Bank_Fee | same | |
| CHQ_REC_RETURN | 1 | Dr | GL:NOTES_RECEIVABLE | Amount | Rejected → Returned | + Books payment deleted (Eid 2026-11-18 16:31 — API has no un-apply) |
| CHQ_REC_RETURN | 2 | Cr | GL:CHEQUES_UNDER_COLLECTION | Amount | same | |

**For the accountant (found in the .ds, kept open):**
1. L/G: two more journals in workflows (not transitions) use the L/G **liability** account with the net amount (amount − cash cover) — whether an L/G is booked on balance sheet (liability) or only as cash cover + fees is a policy choice → confirm.
2. Rejected → Re-deposit: the .ds posts the deposit journal **again** (Dr under collection / Cr notes receivable) although "Rejected" posted nothing → double count. Draft = **no journal** on Rejected and on Re-deposit (cheque stays under collection).
3. LG_FORFEIT — Draft given 2026-11-22 (Dr expense / Cr cash cover / Cr bank) — confirm.
4. Payable cheque Cancel / Refund: .ds Refund = reverse of the issue journal (Dr / Cr swapped) — Draft = same.
