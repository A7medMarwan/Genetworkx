# Report — TR-02 — Banks + Letters of Guarantee (request → issue) + facility check
Developer: Marwan · Date: 2026-11-19 · Status: Review — T1–T5 PASS

## Built
| Item | Type | Actual link name | Notes |
|---|---|---|---|
| Banks | form | `Banks` | Bank_Name (unique), Books_Bank_Account_ID + Books_Bank_Account_Name (live), Currency, Active · L/G: LG_Limit, LG_Cash_Cover_Account, LG_Liability_Account, LG_Expense_Account · Loan: Loan_Limit, Loan_Liability_Account, Interest_Account · display only: LG_Used, LG_Available, Loan_Used, Loan_Available |
| Letters_of_Guarantee | form | `Letters_of_Guarantee` | LG_No (auto), Guarantee_Ref, Type (Bid Bond / Performance / Advance Payment / Final), Bank, Beneficiary_ID + Beneficiary_Name (live), CRM_Tender_ID, CRM_Deal_ID, Amount, Currency, Cash_Margin_Percent, Cash_Margin_Amount, Commission_Fees, Bank_Debit_Amount, Issue_Date, Expiry_Date, Documents, Comments, Remarks |
| LG_Process | Blueprint | `LG_Process` | Draft → Requested (Request) → Issued (Issue); Draft → Cancelled (Cancel), Requested → Cancelled (Cancel1) — link names confirmed by Marwan 2026-11-19 |
| trs_books_account_name | function | | live Books account check → name |
| trs_bank_usage | function | | LG_Used = full Amount of L/Gs in Requested / Issued / Release Requested; computed, never stored; Loan part = TR-04 |
| trs_bank_validate / trs_bank_on_load | Banks On Validate / On Load | | accounts checked live; usage shown on load, blanked on save |
| trs_lg_validate / trs_lg_on_load | L/G On Validate / On Load | | margin + bank debit computed; currency from the bank; beneficiary checked live |
| trs_lg_after_request | Blueprint After (Request) | | Tender ID for Bid Bond / Performance; Amount ≤ LG_Available; refused → Draft + [SYS] |
| trs_lg_after_issue | Blueprint After (Issue) | | Ref + dates; posts LG_ISSUE via trs_post_journal |
| trs_source_values v2 | function | | + Letters_of_Guarantee branch, Journal_Date = Issue_Date |
| trs_resolve_account v2 | function | | + BANK:<field> |
| trs_post_journal v3 | function | | journal_date = source Journal_Date (fallback today) |

## Deviations from the task
- Banks GL accounts (cash cover / liability / expense / loan / interest) are checked live but only the bank account name is stored (no five extra name fields).
- `trs_bank_usage` reads `Blueprint.Current_Stage` → it can only be saved after the Blueprint LG_Process exists (save error "Field 'Blueprint' does not exist in form 'Letters_of_Guarantee'" — Observed 2026-11-19).

## Tests
| Test ID | Result | Note |
|---|---|---|
| Bank save | PASS | 2026-11-19 (Marwan): Banks "TEST Bank TR" (Books 1557917000000252002, EGP, LG_Limit 1,000,000, accounts 370 / 376 / 460) saved; Books_Bank_Account_Name filled from Books; LG_Available 1,000,000 on load. |
| TR02-T1 Request 400,000 (limit 1,000,000) → Requested, available 600,000 | PASS | 2026-11-19 (Marwan): L/G **5015998000000053004** (Bid Bond, 400,000, margin 10 % = 40,000, fees 500, bank debit 40,500, currency EGP from the bank, Tender TEST-TR02-T1) → Request → Requested, [SYS] line; TEST Bank TR LG_Used 400,000 / LG_Available 600,000 (On Load). |
| TR02-T2 second Request 700,000 → refused | PASS | 2026-11-19 (Marwan): back to Draft, [SYS] "Request refused … Amount 700000 is above the available L/G facility of the bank (600000)". |
| TR02-T3 Bid Bond without Tender ID → refused | PASS | 2026-11-19 (Marwan): back to Draft, [SYS] "A Bid Bond needs the CRM Tender ID". |
| TR02-T4 Issue T1 → Issued + LG_ISSUE journal | PASS | 2026-11-19 (Marwan): L/G 5015998000000053004 Issue (Ref TEST-LG-001, dates) → Issued; Journal_Log LG_ISSUE-5015998000000053004 Success; Books journal dated Issue_Date: Dr 370 40,000 + Dr 460 500 / Cr TEST Bank TR 40,500 (BANK: sources + Journal_Date Observed). Journal ID: in Journal_Log (MCP). |
| TR02-T5 Cancel a Requested L/G → available back up | PASS | 2026-11-19 (Marwan): Advance Payment 100,000 Requested → LG_Available 500,000; Cancel1 → Cancelled, LG_Available back to 600,000. |

## Questions / blockers
1. **L/G in a foreign currency:** the design has no Exchange_Rate on Letters_of_Guarantee → a USD L/G cannot post LG_ISSUE (engine: "exchange rate missing"). Add an Exchange_Rate field (as on Cheques)?

## Books / Treasury test records (cleanup)
- Books bank account **TEST Bank TR** 1557917000000252002 (EGP) — created by Marwan 2026-11-19 (allowed by review TR-00 15:50: one TEST bank, no real bank names).
- TEST L/G accounts on TEST Bank TR: cash cover = 1557917000000000370 (Other Current Asset), liability = 1557917000000000376 (Other Current Liability), expense = 1557917000000000460 (النفقات الأخرى) — existing accounts, TEST mapping until the accountant gives the real ones.
