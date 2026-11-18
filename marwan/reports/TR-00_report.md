# Report — TR-00 — SPIKE — Books from Creator
Developer: Marwan · Date: 2026-11-18 · Status: Review — P1, P2, P3, P5 PASS; P4 un-apply FAIL → fallback decision (Q2)

## Built
| Item | Type | Actual link name | Notes |
|---|---|---|---|
| Settings | form (Treasury) | `Settings` | Key (mandatory, no duplicates), Value, Description — same as Field Visits. Pulled forward from TR-01 because the task needs a Settings row `Books_Org_ID` (see Deviations). |
| Books_Org_ID | Settings row | | 944873589 (Eid 2026-11-18 14:40) |
| cfg_get | function | `cfg_get` | copy of the Field Visits contract |
| trs_test_p3 | test function | `trs_test_p3` | READ ONLY: bank accounts, chart of accounts (active), customers, vendors — counts, time, more pages |
| trs_test_p1 | test function | `trs_test_p1(debit_account_id, credit_account_id)` | WRITES 2 TEST journals of 10.00, reference TEST-TR00-P1 twice |
| trs_test_p2 | test function | `trs_test_p2(debit_account_id, credit_account_id, exchange_rate)` | READS currencies + journals by reference; WRITES 1 TEST USD journal (TEST-TR00-P2) |
| trs_test_p5 | test function | `trs_test_p5` | toWords("ar") on 1250.50 and 1,000,000 — no Books call |
| trs_test_p4 | test function | `trs_test_p4(step, customer_id, invoice_id, payment_id, deposit_account_id)` | step 1 cheque payment, step 2 un-apply, step 3 refund — nothing deleted |

## Deviations from the task
- Settings form + cfg_get built in TR-00 (task: "Do not build forms", but also "org from a temporary Settings row Books_Org_ID"). Same spec as TR-01, so TR-01 reuses it.

## Tests
| Test ID | Result | Note |
|---|---|---|
| TR00-P1 journal + same reference again | PASS | 2026-11-18 (Marwan, `trs_test_p1`): `POST /books/v3/journals` (JSON body, `line_items` with `debit_or_credit`) → Attempt 1 OK journal **1557917000000235001** (entry 1, published); Attempt 2 with the **same reference TEST-TR00-P1** → OK journal **1557917000000236001** (entry 2, published). **Books accepts a duplicate reference_number** (Observed) → TR-01 idempotency = search Journal_Log + Books by reference before posting (search checked in P2). Accounts: debit = النفقات الأخرى (Expense) 1557917000000000460, credit = المبالغ الصغيرة 1557917000000000361. |
| TR00-P2 USD journal | PASS | 2026-11-18 (Marwan, `trs_test_p2`): USD currency_id **1557917000000000097** from `GET /books/v3/settings/currencies` (base EGP 1557917000000095080; 13 currencies enabled incl. SAR, EUR). Journal **1557917000000237001** with `currency_id` + `exchange_rate` 50 → accepted: currency USD, total 10.0, each line `amount` 10.0 + **`bcy_amount` 500.0** (Books converts to base currency itself — Observed); accepted even with the EGP cash account المبالغ الصغيرة on the credit side. **Search by reference works:** `GET /journals?reference_number=TEST-TR00-P1` → 2 found (235001, 236001) → TR-01 idempotency = search by reference before posting (Observed). |
| TR00-P3 3 live reads | PASS | 2026-11-18 (Marwan, `trs_test_p3`): `GET /books/v3/bankaccounts` → 2 in 762 ms: أموال غير مودعة [1557917000000000358, EGP], المبالغ الصغيرة [1557917000000000361, EGP] (both cash-type — **no bank account in Books yet**, see Q1). `GET /chartofaccounts?filter_by=AccountType.Active&per_page=200` → 51 in 161 ms, has_more_page false; by type: other_current_asset 4, cash 2, accounts_receivable 1, fixed_asset 1, other_current_liability 4, accounts_payable 1, other_liability 1, equity 4, income 7, expense 23, cost_of_goods_sold 1, other_expense 1, stock 1. `GET /contacts?contact_type=customer` → 5 in 280 ms; `vendor` → 3 in 93 ms; both has_more_page false. Response `code` 0 = success; page size 200 accepted (Observed). |
| TR00-P4 pay → un-apply → refund | FAIL (un-apply) — fallback needed | Step 1 (2026-11-18): invoice 1557917000000234011 sent, total 100, balance 100 → `POST /customerpayments` (payment_mode "check", invoices[].amount_applied, account_id = أموال غير مودعة 358) → OK payment **1557917000000238002** (number 1, mode check, amount 100, unused 0) → invoice **paid**, balance 0 (Observed). Step 2 v1: `PUT /customerpayments/238002` with `invoices = [{invoice_id, amount_applied: 0}]` → code 0 but **ignored** (amount_applied still 100, unused 0, invoice still paid; invoice_payment_id 1557917000000238006) (Observed). Step 2 v2: same PUT with an **empty** `invoices` list → **code 4038** "Some of the invoices for which you've chosen to record payments do not exist. Please check and retry." — invoice still paid (Observed). **Un-apply through the API: NOT possible with the two documented forms tried** → stopped here as the task says (nothing deleted, refund step not run) → fallback = Claude + Eid (Q2). |
| TR00-P5 toWords ar | PASS | 2026-11-18 (Marwan, `trs_test_p5`): `1250.50.toWords("ar")` → "ألف و مائتان و خمسون فاصل خمسة"; `1000000.toWords("ar")` → "مليون"; `1250.50.toWords("en-us")` → "one thousand two hundred fifty point five" (Observed). Findings: the language argument is **mandatory** (`toWords()` → save error "mandatory params 1"); allowed: en-gb, en-us, fr, de, it, ja, ko, zh, es, pt, **ar** (`"en"` → runtime error). **No currency words and no piasters**: .50 is read as a decimal digit "فاصل خمسة" (point five), not "خمسون قرشا". For cheques (TR-05) the amount must be split: pounds = whole part `.toWords("ar")` + currency word, piasters = (fraction × 100) `.toWords("ar")` + piaster word — currency words from Settings per currency (Proposed; the accountant confirms the wording). |

## Questions / blockers
1. **Books has no bank-type account yet** (P3: only Undeposited Funds + Petty Cash). Treasury Banks need a Books bank account per bank (TR-02) → who creates the GNETWORX bank accounts in Books (accountant / Eid)? Not needed for TR-00.
2. **P4 cheque return — un-apply failed (Observed):** `PUT /customerpayments/{id}` with `amount_applied: 0` is accepted (code 0) but ignored; with an empty `invoices` list → 4038. Payment 1557917000000238002 is still applied to invoice 1557917000000234011 (paid). Fallback options for Claude + Eid (none tried): (a) `DELETE /invoices/{invoice_id}/payments/{invoice_payment_id}` (invoice_payment_id 1557917000000238006) — Books docs call it "delete a payment"; whether it removes only the application or the whole payment is Not Verified, and the task forbids deleting a payment; (b) un-apply by hand in the Books UI (Edit payment) to see whether Books allows it at all; (c) keep the payment and post a reversal (journal Dr Accounts Receivable / Cr deposit account, or a new invoice "returned cheque") — invoice stays paid, the customer owes again through the new document; (d) delete the payment as Eid's old app did (Eid said no delete).

## Books test records created (cleanup)
- Books journals 1557917000000235001, 1557917000000236001 (TEST-TR00-P1, 10.00 EGP each).
- Books journal 1557917000000237001 (TEST-TR00-P2, 10.00 USD @ 50).
- Books customer 1557917000000234003 (TEST TR-00 Customer) + invoice 1557917000000234011 (TEST TR-00 P4) — made by hand in Books.
- Books customer payment 1557917000000238002 (TEST-TR00-P4, cheque, 100.00).
