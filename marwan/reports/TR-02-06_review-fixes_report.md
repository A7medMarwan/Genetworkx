# Report — review fixes for TR-02 … TR-06 (review 2026-11-22)
Developer: Marwan · Date: 2026-11-22 · Status: Complete — F1–F4 PASS; trs_test_tr05 deleted in the org (Marwan) + repo
Source: `marwan/reviews/TR-02-06_review-2026-11-22.md` (decisions 1–6, Eid 11:14 next-PR list)

## Built
| Item | Type | Actual link name | Notes |
|---|---|---|---|
| Letters_of_Guarantee.Exchange_Rate | field (Decimal) | | decision 1 |
| trs_lg_validate v3 | L/G On Validate | | Exchange_Rate mandatory when Currency ≠ Settings Base_Currency (same rule as Cheques) |
| trs_source_values v7 | function | | L/G branch: Exchange_Rate from the record (was 0) + computed Bank_Forfeit_Amount = Amount − Cash_Margin_Amount |
| Journal_Rules LG_FORFEIT 1–3 | config rows | | decision 2 (Draft): Dr BANK:LG_Expense_Account Amount · Cr BANK:LG_Cash_Cover_Account Cash_Margin_Amount · Cr BANK:Books_Bank_Account_ID Bank_Forfeit_Amount |
| trs_chq_payment | function (new) | | decision 3: one entry for Books payments (CHQ_VP_ISSUE → vendor, CHQ_CP_RECEIVE → customer), Journal_Log row with the payment ID / error |
| trs_retry_posting v3 | function | | payment events → trs_chq_payment, others → trs_post_journal |
| trs_chq_after_issue v2 · trs_chq_rec_on_create v2 · trs_chq_rec_after_deposit v2 | scripts | | call trs_chq_payment instead of the payment functions (after_deposit v2: same one-line change, not run in F1–F4 — it calls the payment only when none is linked) |
| trs_test_tr05 | function | | decision 6: deleted from the repo; org delete by Marwan |

## Deviations
(none)

## Tests
| Test ID | Result | Note |
|---|---|---|
| F1 L/G in USD without / with Exchange_Rate → LG_ISSUE in USD | PASS | 2026-11-22 (Marwan), L/G No 7 (USD 1,000): 1st save went through because the workflow was not updated yet (v2 in the org); after saving v3 → edit with empty rate refused "Exchange Rate is required for USD". Rate 50 → Request → Issue (1st try refused by the TR-02 guard, popup fields empty) → 12:18 LG_ISSUE OK 1557917000000299001 (USD / rate on the Books journal: Claude via MCP) |
| F2 LG_FORFEIT 3-line journal (re-run of TR03-T5 journal part on a new L/G) | PASS (run 2) | 2026-11-22 (Marwan), new EGP L/G 5015998000000057104: Issue 12:20 LG_ISSUE OK 1557917000000300001; Forfeit (date 25-Nov) → "journal rule missing" = the engine found no ACTIVE LG_FORFEIT rule (rows not seeded / not Active / Event spelled differently). Run 2: rows fixed in Journal_Rules → Failed postings → Retry "LG_FORFEIT-5015998000000057104" → OK 1557917000000298013 (3 lines expected 10,000 / 1,000 / 9,000, dated Forfeit_Date 25-Nov — amounts: Claude via MCP) |
| F3 vendor payment failure → Failed postings row → Retry → Success | PASS | 2026-11-22 (Marwan): TEST bill 1557917000000288045 (vendor 1557917000000252024, 1,000), payable cheque 1004; GL NOTES_PAYABLE emptied → Issue → "vendor payment ERROR: GL key NOTES_PAYABLE has no Books account" + Failed postings row CHQ_VP_ISSUE-<cheque>; GL restored to 1557917000000252047 → Retry → OK, row Success with the payment ID, bill paid ("as expected" — payment ID in Journal_Log) |
| F4 customer payment → Journal_Log row | PASS (success path) | 2026-11-22 12:48 (Marwan): TEST invoice 1557917000000288055, receivable cheque No 5 → "customer payment OK: 1557917000000302010" on the first try (GL NOTES_RECEIVABLE was not emptied, so no failure). Journal_Log row CHQ_CP_RECEIVE-<cheque> Success with Books_Journal_ID 1557917000000302010 (confirmed by Marwan); GL values restored. The failure + Retry path is the same code as F3 (trs_chq_payment / trs_retry_posting) |

## Questions / blockers
1. LG_FORFEIT is a Draft rule (accountant confirms expense vs receivable from the customer).

## Test records (cleanup)
- Books TEST bill 1557917000000288045 (paid by cheque 1004), TEST invoice 1557917000000288055 (paid by cheque No 5, payment 1557917000000302010)
- Creator L/G No 7 (USD, Issued, LG_ISSUE 1557917000000299001), L/G 5015998000000057104 (Forfeited, LG_ISSUE 1557917000000300001 + LG_FORFEIT 1557917000000298013)
