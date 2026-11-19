# Report — TR-05 — Cheque books + payable cheques
Developer: Marwan · Date: 2026-11-19 · Status: Partial — probe first (Books vendor payment + cancel method), build after

## Probe (before build — Not Verified Books calls)
| Probe | Result | Note |
|---|---|---|
| P1 vendor payment by cheque through NOTES_PAYABLE on a TEST bill | FAIL (account type) | 2026-11-19 (Marwan, `trs_test_tr05` step 1): TEST vendor 1557917000000252024, TEST bill 1557917000000252035 (open, 1,000 EGP); `POST /vendorpayments` with paid_through_account_id = 1557917000000000376 (Other Current Liability, TEST Notes Payable) → **code 11016 "Involved account types are not applicable"**; bill unchanged (open, 1,000). → a vendor payment cannot be paid through an Other Current Liability account (Observed). |
| P2 cancel = reversing journal Dr NOTES_PAYABLE / Cr AP with the vendor on the line (draft rule note 4) | NOT RUN | waits for the P1 method decision |

## Built
(after the probe)

## Deviations from the task
(none yet)

## Tests
| Test ID | Result | Note |
|---|---|---|
| TR05-T1 book of 10 from 1001; overlapping book refused | NOT RUN | |
| TR05-T2 issue 1001 for a TEST bill | NOT RUN | |
| TR05-T3 clear 1001 → journal once | NOT RUN | |
| TR05-T4 issue 1002 in USD | NOT RUN | |
| TR05-T5 cancel an issued cheque | NOT RUN | |

## Questions / blockers
1. **Notes Payable as "paid through" is refused by Books (P1, 11016).** Eid's app paid "through Notes Payable" — which account type was its Notes Payable (bank / cash / credit card?) Not Verified. Options (no build until decided): (a) a Books account of an accepted type (bank / cash / credit card — which ones Books accepts: Not Verified) named أوراق الدفع as NOTES_PAYABLE; (b) Issue = vendor payment through the bank account + same-day journal Dr bank / Cr NOTES_PAYABLE (bank unchanged until Clear; Clear = Dr NOTES_PAYABLE / Cr bank as the draft rule) — only proven calls; (c) Issue = journal only (Dr AP with vendor / Cr NOTES_PAYABLE), no Books vendor payment — the bill would not show paid. Accountant / Eid decide.

## Test records (cleanup)
- Books TEST vendor 1557917000000252024 (TEST TR-05 Vendor) + TEST bill 1557917000000252035 (1,000 EGP, still open) — made by hand.
