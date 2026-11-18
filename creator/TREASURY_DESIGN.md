# Treasury — Creator app design (v0.2, Claude 2026-11-18) — owner of the build: Marwan
Status: **Approved by Eid 2026-11-18 14:40 (§9 answers 1–5); Q6 open.** Nothing built. Decision to merge Bank Facilities + Cheques into one app: `creator/TREASURY_DECISION.md` (Eid 2026-11-15). App exists: `treasury` (owner gnetworkx — Observed 2026-11-15).
Evidence labels: Documented / Observed / Inferred / Not Verified · Proposed ≠ Confirmed.

## 0. Sources and conflicts kept
| Source | What it gives |
|---|---|
| Eid's app **banking_facilities.ds** (5,703 lines, read: all forms + all blueprint transitions + journal lines) | Banks with L/G and Loan facility limits + Books GL accounts per bank; L/G application (types Bid Bond / Performance / Advance Payment, cash cover %, bank expenses, facility check); L/G blueprint Draft → Open → Close / Extend (journal on each); Loans + Installments (equal installments or end-of-loan), installment Pay journal; due alerts 3 days / 1 day; copies of Books Customers / Vendors / Chart of Accounts synced by buttons |
| Eid's app **cheques.ds** (5,688 lines, same depth) | Cheque Book → Issued cheques; payable cheque payment (Bill / Advance To Vendor / Other) → Books vendor payment through Notes Payable, then Pay The Bank / Refund; receivable cheque (Wallet) → Under Collection (bank deposit / carrier) → Collected (+ bank expense) / Rejected → Recollected / Returned (customer payment reversed); USD cheques with exchange rate; account mapping form (Arabic names: شيكات تحت التحصيل، أوراق القبض، أوراق الدفع، مصروفات بنكية، دفعات مقدمة موردين) |
| **BRD US-10.5 / TND-03** (Bid Bond tracking) | record bank, guarantee ref, expiry, **cash margin %**, **commission fees**; bilingual alerts to Accountant + Commercial Manager at **30 / 15 / 7 days** before expiry; task flow confirming **physical letter return + bank release** when the tender ends; **block** a request with no Tender ID or above the remaining credit facility; UT-4.3-01 (15 days → "LG Action Required: Extend or Release" on the Tender) |
| **BRD Award story + UT-4.5-01** | Performance bond 5–10 % of award value (UT: 5 %, deadline = award date + 10 days, daily countdown to Finance); flag Bid Bond for release on award |
| CRM spec §9 / G-08 | Tender ↔ bonds: request Bid Bond after Go, Performance after Awarded, release request; IDs + status back on the Tender; Create-SO gate on Performance Bond Issued ≥ Award_Value × Performance_Bond_Percent |
| Decisions | one app, complete for GNETWORX, redesign not copy (Eid 2026-11-15); G-08 → Marwan with the Creator work; Field Visits rules apply (no hardcoding, `.dg` in repo, no mixed `&&` / `||`, MCP evidence) |

**Conflicts (kept, not resolved silently):**
- **T1** L/G alert days — .ds 3 / 1 days vs BRD 30 / 15 / 7 → BRD values as Draft config, client confirms.
- **T2** L/G lifecycle — .ds Draft / Open / Close / Extend vs BRD request → issue → extend / release with physical-letter + bank-release confirmation → new lifecycle (§3), Extend as its own record.
- **T3** Facility check — BRD "corporate credit facility" (one) vs .ds limit **per bank per type** (L/G, Loan) → per bank per type (more exact); the BRD block applies to the chosen bank. Client to confirm.
- **T4** Loans and Cheques are **not in the BRD** — source is Eid's app only (Eid 2026-11-15: "complete for GNETWORX"). Client to confirm GNETWORX uses them.
- **T5** Accounting entries — the .ds journals are partly commented out / different per transition (e.g. L/G Open: Dr cash cover + Dr bank expense / Cr bank; installment Pay: Dr loan liability + Dr interest / Cr bank) → **all entries become config rows (§4) seeded from the .ds as Draft; the client accountant confirms each line.**

## 1. Fixes to the old apps (why redesign)
1. Journal code copied ~7 times inside transitions → **one** function `trs_post_journal` + rule table.
2. Hardcoded Books org IDs, placeholder picklists ("Choice 1"), default stages (Stage1–3) → Settings + real values.
3. Records **moved between forms with delete** (Wallet → Under_Collection → Collected …; Issued → Used) → **one Cheque record + Blueprint status** (history kept; Creator audit trail F-CRE-003).
4. Copies of Books Customers / Vendors / Chart of Accounts → **read Books live**, store only Books IDs + names.
5. Facility "used" stored and patched on create / edit / delete (`input.lgamount` bug, Not Verified) → **computed** from open L/Gs and loans every time (no stored running total).
6. Mixed `&&` / `||` → banned (Observed loss of parentheses 2026-11-17).

## 2. Forms (data model)
| Form | Purpose | Key fields |
|---|---|---|
| **Settings** (config) | all numbers / IDs | Books_Org_ID, connection name, alert days, GL keys, currency IDs, approver roles … (key / value, `cfg_get`) |
| **GL_Accounts** (config) | account keys → Books account IDs | Key (e.g. NOTES_RECEIVABLE, NOTES_PAYABLE, CHEQUES_UNDER_COLLECTION, BANK_FEES, VENDOR_ADVANCES), Books_Account_ID, Books_Account_Name (picked from Books live) |
| **Journal_Rules** (config) | the accounting of every event | Event (e.g. LG_ISSUE, LG_EXTEND_FEE, LG_RELEASE, LOAN_RECEIVE, INSTALLMENT_PAY, CHQ_PAY_ISSUE, CHQ_PAY_CLEAR, CHQ_REC_DEPOSIT, CHQ_REC_COLLECT, CHQ_REC_BANK_FEE, CHQ_REC_RETURN …), Line_No, Dr_or_Cr, Account_Source (GL key / bank field of the record), Amount_Field, Active |
| **Banks** | one per bank account | Bank_Name, Books_Bank_Account_ID, Currency, Active; L/G: LG_Limit + GL keys (cash cover, liability, expense); Loan: Loan_Limit + GL keys (liability, interest); **LG_Used / LG_Available / Loan_Used / Loan_Available = computed** — as in Eid's app (Eid 14:40): LG_Used = sum of the **full L/G Amount** of open L/Gs; Loan_Used = sum of the **full loan Amount** of open loans (Observed in the .ds: `Bank_facility_used + L_G_Amount`, `Loan_Bank_facility_used + loan amount`, minus on close) |
| **Letters_of_Guarantee** | one per L/G | LG_No (auto), Guarantee_Ref (bank), Type (Bid Bond / Performance / Advance Payment / Final — Eid 14:40, Draft), Bank, Beneficiary (Books contact ID + name), CRM_Tender_ID / CRM_Deal_ID (G-08), Amount, Currency, Cash_Margin_%, Cash_Margin_Amount (computed), Commission_Fees, Issue_Date, Expiry_Date, Status (Blueprint), Letter_Returned (Yes/No + date), Bank_Release_Ref, Documents |
| L/G › **Extensions** (subform) | each extension | New_Expiry_Date, Fee, Requested_On, Journal_ID |
| **Loans** | one per loan | Loan_No, Bank, Amount, Interest (total), Payment_Type (Equal installments / End of loan), First / Last payment date, Months, Status (Blueprint) |
| **Installments** | one per due amount | Loan, Due_Date, Principal, Interest, Total, Remaining, Status (Blueprint) |
| **Cheque_Books** | issued cheque book | Bank, Start_No, Count, Currency → creates Blank cheques |
| **Cheques** | **one record per cheque, both directions** | Direction (Payable / Receivable), Cheque_No, Bank, Party (Books vendor / customer ID + name), Amount, Currency, Exchange_Rate, Due_Date, Purpose (Bill / Advance To Vendor / Other — payable), Books_Payment_ID, Deposit_Type (Bank / Carrier — receivable), Bank_Fee, Status (Blueprint), Amount_In_Words_AR (toWords — Candidate F-CRE-001) |
| **Journal_Log** | every Books posting | Source form + record ID, Event, Idempotency_Key (= event + record ID [+ line]), Books_Journal_ID, Status (Success / Failed), Attempts, Error |

## 3. Lifecycles (Blueprints)
- **L/G:** Draft → Requested → Issued → (Extend: stays Issued, adds an Extensions row + fee journal) → Release Requested → Released (needs Letter_Returned = Yes **and** Bank_Release_Ref) · Issued → Forfeited (bank paid the beneficiary) · Draft / Requested → Cancelled.
  - Request: refused (server-side) if no Tender ID for Bid Bond / Performance (BRD) or Amount − margin > the bank's LG_Available.
- **Loan:** Draft → Received (journal + creates Installments) → Closed (all installments Paid). **Installment:** Due → Paid (journal).
- **Payable cheque:** Blank → Issued (to a party; Books vendor payment through NOTES_PAYABLE for Bill / Advance) → Cleared (bank paid: journal) · Issued → Cancelled / Refunded (journal) · Blank → Voided.
- **Receivable cheque:** Received (in hand) → Under Collection (deposit / carrier: journal) → Collected (journal + optional bank fee journal) · Under Collection → Rejected → Re-deposited (back to Under Collection) or Returned to customer (customer payment reversed) .

## 4. Automation
- `trs_post_journal(form, record_id, event)`: reads **Journal_Rules** for the event, builds lines from the record + GL keys, posts one Books journal with `reference_number` = Idempotency_Key, writes **Journal_Log**; same key twice → no second journal. Failure → Journal_Log Failed + report "Failed postings" + Retry button. Currency ≠ base → `currency_id` + `exchange_rate` on the journal (Inferred — check in spike T-00).
- Facility: `trs_bank_usage(bank)` = sum of open L/Gs (amount − cash margin, or as the accountant says — Draft) and open loan principal; used by the Request check and shown on Banks.
- Alerts (schedule, daily): L/G expiry at Settings `LG_Alert_Days` = 30,15,7 (Draft, BRD) → Accountant + Commercial Manager (bilingual); installments + receivable cheques due at `Due_Alert_Days` = 3,1 (Draft, .ds). Recipients from Settings.
- G-08 (Marwan): CRM Tender → creates L/G request in Treasury (conn_creator); Treasury status / IDs → back to the Tender (Creator → CRM connection); Create-SO gate on Performance Bond Issued ≥ Award_Value × Performance_Bond_Percent (CRM config).
- Books masters read live (bank accounts, chart of accounts, contacts) through the Books connection; picker = small lookup function, store ID + name only.

## 5. Roles (Creator)
Accountant (create / post), Treasury Lead / Finance Manager (approve Request, Release, Forfeit), Commercial Manager (view L/G + alerts), Admin. Names from Settings / Creator roles — to confirm with the client.

## 6. Out of this phase
Bank statement import / reconciliation (Books does it), cheque printing on bank forms (only Arabic amount-in-words field now), Zoho Projects handover (BRD award story — CRM / Projects phase).

## 7. Feature radar used
F-CRE-001 Arabic `toWords('ar')` (cheque amount in words) · F-CRE-003 audit trail (no custom history forms) · F-BKS-006 Books journal record locking (lock posted treasury journals in Books — Candidate).

## 8. Build order for Marwan (task files after §9 answers)
TR-00 spike (Books journal + currency from Creator, live Books pickers, `toWords('ar')`) · TR-01 Settings + GL_Accounts + Journal_Rules + `trs_post_journal` + Journal_Log · TR-02 Banks + L/G + Blueprint + facility check · TR-03 L/G alerts + release / extension · TR-04 Loans + Installments · TR-05 Cheque books + payable cheques · TR-06 receivable cheques · TR-07 reports (facility usage, L/G expiry, cheques due, failed postings) · G-08 Tender ↔ L/G.

## 9. Open questions (Eid)
1. **Books connection** from the Treasury app: which name? (the old apps used `zoho_oauth_connection` and `zoho_books_connection` for Books — Observed in the .ds; does the new GNETWORX `zoho_oauth_connection` have Books scopes, or a new one?) Books org = 944873589 (GNETWORX Books org) — confirm this is the target.
2. **Scope:** GNETWORX needs all three parts — L/G, Loans, Cheques (payable + receivable)? (T4)
3. **Accounting:** who confirms the Journal_Rules (client accountant)? Until then the .ds entries are Draft. (T5)
4. **Facility:** per bank per type (L/G / Loan) as in your app — OK? (T3) And is "used" = L/G amount or amount − cash margin?
5. **L/G types:** Bid Bond, Performance, Advance Payment (+ Final?) — and alert days 30 / 15 / 7 (BRD) — OK as Draft? (T1)
6. **Receivable cheques:** who creates the Books customer payment when a cheque is received — Books user (as today?) or Treasury? (the .ds **deletes** the Books customer payment on Return — Observed; how it was created is Not Verified). Proposal: Return = reverse with a journal / refund, not delete (keeps audit) — accountant to confirm.

### Answers (Eid 2026-11-18 14:40)
1. Books connection = **`zoho_oauth_connection`** (has Books scopes, added by Eid to the Treasury app). Books org 944873589.
2. Scope = **all three** (L/G, Loans, Cheques payable + receivable).
3. Journal_Rules seeded from the .ds as **Draft**; the client accountant confirms later.
4. Facility = per bank per type **exactly as Eid's app** (full L/G amount / full loan amount).
5. L/G types Bid Bond / Performance / Advance Payment / Final; alerts 30 / 15 / 7 days — Draft.
6. Who creates the Books customer payment for a received cheque — **open (Eid does not know yet)**. Return of a cheque: **no delete** — Eid agreed in principle; method = un-apply + refund, proven in spike TR-00 (see reply 14:40). Until Q6 is answered, TR-06 builds the receivable flow with the payment created **by Treasury** behind a Settings switch `Receivable_Payment_By` = Treasury / Books (Draft).
- **Cheque return (Eid 2026-11-18 16:31):** option 3 — delete the Books customer payment (as the old app). TR00-P4 / P7: Books API has no un-apply that keeps the payment. Trace kept on the Cheque record (payment details + [SYS] line) before the delete.
