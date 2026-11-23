# Internal UAT — 2026-11-23 (Eid runs, Claude checks via MCP)
Scope: end-to-end business cycle as **Admin** (real users / roles = E3 not ready → non-Admin regression stays for the client UAT).
Rule: Eid does the step in the UI → writes PASS/FAIL + the record name in the table → says "check S<n>" → Claude verifies via MCP (CRM / Books / Creator) and fills Evidence.
A FAIL = stop that scenario, note it, continue with the next one. Fixes go to the developer after the day, not during.

## S0 — Master data (needed by everything)
| # | Step | Expected | Result | Evidence (Claude) |
|---|---|---|---|---|
| 0.1 | CRM: create 2 Products (1 goods, 1 service) with price | saved; Books item sync if configured | | |
| 0.2 | CRM: create 1 Vendor | Books vendor contact | | |
| 0.3 | Books: real bank account? (else keep TEST Bank TR2 in Treasury Banks) | decision noted | | |

## S1 — Lead → conversion (Ammar A-xx)
| 1.1 | Create Lead (business email, company) | SLA / Due_Date set, owner assigned | | |
| 1.2 | Free-email Lead | rule from Cfg Free_Email_Domains applies | | |
| 1.3 | Convert | Account + Contact + Deal created, Lead status Converted, snapshot | | |

## S2 — Normal deal: BoM → Quote → SO / POs → Books (Marwan M-xx, Gad G-03..G-06)
| 2.1 | Deal → Discovery → Solution Design (MOM attachment) | Blueprint gate works | | |
| 2.2 | Create BoM (2 lines) → Quote | Quote lines + totals from BoM | | |
| 2.3 | Quote over the approval threshold | approval request (matrix); approve as Admin | | |
| 2.4 | Accept Quote → Create SO | SO gates (advance / credit) pass or block with a clear reason | | |
| 2.5 | SO → POs per vendor | POs created; Books SO / PO synced | | |
| 2.6 | Integration_Log | rows Success, no Failed | | |

## S3 — Tender deal + bank guarantees (G-07, G-08, Treasury)
| 3.1 | Tender deal → Tender auto-created; RFP Study blocks Solution Design | blocked | | |
| 3.2 | Tender_Phase = Go Decision → button Request Bid Bond | Treasury Draft L/G (2 % of Estimated) + Tender status Draft | | |
| 3.3 | Treasury: pick bank + margin + dates (+ bank rate if USD) → Request → Issue | Books LG_ISSUE journal; Tender Requested → Issued + expiry | | |
| 3.4 | Award (Award_Value, Award_Date) | Performance Draft 5 %, deadline +10; Bid Bond Release Requested | | |
| 3.5 | Accept Quote → Create SO **before** Performance Issued | blocked with the bond message | | |
| 3.6 | Treasury: Performance Request → Issue → Create SO again | allowed (first full end-to-end run of this gate) | | |
| 3.7 | Treasury: Bid Bond Release (letter returned) | LG_RELEASE journal; Tender Released | | |

## S4 — Service Agreement → Field Visits (G-10 / G-11, V-00..V-09)
| 4.1 | Service Agreement (Weekly, with engineer) → activate | Books recurring invoice; Creator Service Contract | | |
| 4.2 | Visits generated for the month (Weekdays_Weekly) | visits on the right days, holidays skipped | | |
| 4.3 | Engineer: check-in inside 200 m / outside 200 m | inside OK; outside = Flag (report "Check-ins outside the site") | | |
| 4.4 | Checklist + 2 photos + signatures → Complete | PDF with Comments; CRM visit consumed | | |
| 4.5 | Reassign request / on-demand dispatch | works; dispatch check vs agreement | | |

## S5 — Treasury standalone (TR-02..TR-07)
| 5.1 | Loan Receive → pay 1 installment | LOAN_RECEIVE + INSTALLMENT_PAY journals | | |
| 5.2 | Payable cheque for a Books bill → Issue → Clear | vendor payment (NOTES_PAYABLE) + CHQ_PAY_CLEAR | | |
| 5.3 | Receivable cheque for a Books invoice → Deposit → Collect (fee) | customer payment + deposit / collect / fee journals | | |
| 5.4 | Receivable cheque → Reject → Return | payment deleted, invoice open again, trace on the cheque | | |
| 5.5 | L/G extension (fee) | LG_EXTEND_FEE journal, new expiry | | |
| 5.6 | Page Treasury Today | each report shows the right records; Failed postings empty | | |

## Known before the day (not FAIL)
- Non-Admin roles (E3), shr_notify mail (E1), client answers (E2: Q6, Draft settings, alert e-mails), real Books accounts → TEST accounts in Journal_Rules / GL / Banks.
- A Bid Bond issued after its Tender is already Awarded / Lost is not auto-released (G-08 review note).
