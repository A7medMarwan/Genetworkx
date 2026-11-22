# Report — TR-01 — Config + posting engine
Developer: Marwan · Date: 2026-11-18 · Status: Review — GL check, T1–T5 PASS

## Built
| Item | Type | Actual link name | Notes |
|---|---|---|---|
| Settings | form | `Settings` | built in TR-00 (Key unique + mandatory, Value, Description) |
| cfg_get | function | `cfg_get` | built in TR-00 |
| GL_Accounts | form | `GL_Accounts` | Key (unique, mandatory), Books_Account_ID, Books_Account_Name, Description |
| Journal_Rules | form | `Journal_Rules` | Event, Line_No, Dr_or_Cr (Dr / Cr), Account_Source, Amount_Field, Active, Note |
| Journal_Log | form | `Journal_Log` | Source_Form, Source_ID (text — record IDs), Event, Idempotency_Key (unique), Books_Journal_ID, Status (Success / Failed), Attempts, Error, Posted_On |
| trs_seed_config | function | `trs_seed_config` | seeds Settings rows (+ Currency_ID_USD, Base_Currency, Currency_Words_EGP, Books_Key_Field), GL keys, the 24 Draft journal rules — adds only what is missing |
| trs_amount_words_ar | function | `trs_amount_words_ar(amount, currency_code)` | whole part toWords("ar") + main word + piasters toWords("ar") + sub-unit word (TR00-P5) |
| trs_gl_validate | form workflow (GL_Accounts, On Validate) | | Books account ID checked live, name filled from Books |
| trs_source_values | function | `trs_source_values` | per-form loader of amounts / currency / bank (Creator cannot read a field by name at run time) — TR-01 branch = Settings (TEST only) |
| trs_resolve_account | function | `trs_resolve_account` | `GL:<key>` → GL_Accounts; `BANK:<field>` → TR-02 |
| trs_post_journal | function | `trs_post_journal` | the engine |
| trs_retry_posting | function | `trs_retry_posting` | Retry button |
| Failed postings | report on Journal_Log | | Status = Failed, custom action Retry |

## Deviations from the task
- Idempotency (task update 2026-11-18 16:00 + TR00-P6): Journal_Log Success + Books ID → skip with no Books call; the Journal_Log row is written **before** the Books call; only a row without Books ID (failed / timed out) triggers a Books search by the **custom field `cf_creator_key`** (Settings `Books_Key_Field`) — `reference_number` stays free for the accountant (Eid 15:51).
- `Books_Connection` Setting is documentation only: `invokeurl` needs the connection name as a literal (lesson).
- Journal_Rules seed: 24 rows (LG_FORFEIT has none in the draft). "GL:<Debit_Account of the cheque>" and "Extensions.Fee" seeded as written; resolved in TR-05 / TR-03.
- Currency: Settings `Currency_ID_<code>` + `Base_Currency` (no Books call); Books computes bcy_amount (TR00-P2).
- Test functions trs_test_p1 … p7 removed from the repo and the org (review 2026-11-18).
- TEST rules for the tests: event `TEST_TR01` on a TEST Settings row (no Treasury source form exists yet).

## Tests
| Test ID | Result | Note |
|---|---|---|
| GL check (trs_gl_validate) | PASS | 2026-11-18 (Marwan): ID `123` → refused "Books account 123 not found: Account does not exist."; BANK_FEES = 1557917000000000460 → name filled from Books "النفقات الأخرى"; NOTES_RECEIVABLE = 1557917000000000361 → "المبالغ الصغيرة" (TEST accounts until the accountant gives the real ones). Seed: v1 run "Settings 6 | GL 7 | rules 24 of 24", v2 run "Settings 4 | GL 0 | rules 0 of 24" (adds only what is missing — Observed). |
| TR01-T1 post | PASS | 2026-11-18 17:19 (Marwan): `trs_post_journal("Settings", 5015998000000049012 [TEST_TR01_AMOUNT_2 = 30], "TEST_TR01")` → Books journal **1557917000000247001** (Journal# 6): Dr النفقات الأخرى 30 / Cr المبالغ الصغيرة 30, **Reference# empty**, **Creator Key = TEST_TR01-5015998000000049012**; Journal_Log Success, Books ID 247001, Attempts 1, Error empty. First run (17:10) with the v1 code still in the org → journal 1557917000000245001 with the key in Reference# and Creator Key empty → code replaced by v2 (org = repo now). |
| TR01-T2 same again → SKIP | PASS | 049012 again → `SKIP: already posted (1557917000000247001)`, no new journal. Also the old row (5015998000000049006, posted by v1): v2 → `SKIP: already posted (1557917000000245001)` — no Books call, no new journal (Observed). |
| TR01-T3 not balanced | PASS | 2026-11-18 (Marwan): event TEST_TR01_UNBAL (Dr Value + Dr Value / Cr Value) on 049012 → `ERROR: not balanced — debit 60.00 / credit 30.00 (TEST_TR01_UNBAL)`, no Books call. Journal_Log row Failed with the error (to confirm in the report Failed postings). |
| TR01-T4 Books error → Retry | PASS | 2026-11-18 (Marwan): GL key TEST_BAD saved with a wrong Books ID (1557917000000000999 — trs_gl_validate switched off for that save only, then on again); event TEST_TR01_BAD on 049012 → Books refused → Journal_Log Failed, listed in Failed postings. TEST_BAD fixed to 1557917000000000460 → **Retry** button → `retry TEST_TR01_BAD-5015998000000049012: OK: 1557917000000248001` (the retry searched Books by cf_creator_key first — row without Books ID — found none, posted once). The action shows the `info` text to the user (Observed). Exact Books error text: not copied. |
| TR01-T5 missing Settings key | PASS | 2026-11-18 (Marwan): Settings key Base_Currency renamed to Base_Currency_X for the test, TEST_TR01 on TEST_TR01_AMOUNT_3 (35, 5015998000000049026) → `ERROR: Setting 'Base_Currency' not found in Settings.`, nothing posted, Journal_Log Failed. Key restored → Retry → `OK: 1557917000000249001`. |
| trs_amount_words_ar | PASS | 2026-11-18 (Marwan): 1250.50 EGP → "ألف و مائتان و خمسون جنيه مصري و خمسون قرش"; 1000000 EGP → "مليون جنيه مصري"; 100 USD → "ERROR: Setting 'Currency_Words_USD' not found in Settings." (floor + indexOf / subString work — Observed). |

## Questions / blockers
- Books journals 1557917000000245001 (TEST_TR01, 25, v1 run), 1557917000000247001 (TEST_TR01, 30), 1557917000000248001 (TEST_TR01_BAD, 30), 1557917000000249001 (TEST_TR01, 35).
- Treasury Settings TEST rows TEST_TR01_AMOUNT (5015998000000049006), TEST_TR01_AMOUNT_2 (5015998000000049012); Journal_Rules TEST_TR01 (2) + TEST_TR01_UNBAL (3) + TEST_TR01_BAD (2); GL_Accounts TEST_BAD; Settings TEST_TR01_AMOUNT_3 (5015998000000049026); GL_Accounts BANK_FEES / NOTES_RECEIVABLE = TEST accounts.

## Books test records created (cleanup)
- Books journals 1557917000000245001 (TEST_TR01, 25, v1 run), 1557917000000247001 (TEST_TR01, 30), 1557917000000248001 (TEST_TR01_BAD, 30), 1557917000000249001 (TEST_TR01, 35).
- Treasury Settings TEST rows TEST_TR01_AMOUNT (5015998000000049006), TEST_TR01_AMOUNT_2 (5015998000000049012); Journal_Rules TEST_TR01 (2) + TEST_TR01_UNBAL (3) + TEST_TR01_BAD (2); GL_Accounts TEST_BAD; Settings TEST_TR01_AMOUNT_3 (5015998000000049026); GL_Accounts BANK_FEES / NOTES_RECEIVABLE = TEST accounts.
