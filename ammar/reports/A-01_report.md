# Report — A-01 — Org settings: business hours, holidays, fiscal year, currencies
Developer: Ammar · Date: 2026-11-01 · Status: Done (Holidays intentionally not entered — see Deviations)

## Built
| Item | Type | Actual name / ID | Notes |
|---|---|---|---|
| Home currency | Org setting (Currencies) | Egyptian Pound - EGP (id 7668347000000721013) | Confirmed as home currency. Format: EGP 1,234,567.89, 2 decimals. Was proposed as USD by default before confirmation. |
| Additional currency | Org setting (Currencies) | US Dollar - USD (id 7668347000000721016) | Active. Update type: **Manual**. Rate 1 EGP = 0.017941 USD (Draft, taken from the rate Zoho displayed on 2026-11-01). |
| Fiscal year | Org setting | Gregorian, start month JANUARY (id 7136025000000006821) | Already January by default; verified via MCP getFiscalYear. No change made. |
| Business hours | Org setting | Custom hours, week starts Sunday, Sun–Thu 09:00–17:00 (Africa/Cairo), Fri + Sat closed | Draft values per DECISION_LOG 2026-10-17. |
| Holidays | Org setting | — | **Not entered** (see Deviations). |

## Deviations from the task
- **Holidays 2026 + 2027 not entered.** Per Eid's instruction (2026-11-01): only add the business days and keep Friday and Saturday off; nothing else. Written confirmation from Eid to be attached to the PR.
- "Week starts on" set to Sunday (not specified in the task; chosen to match the Sunday–Thursday working week).

## Tests
| Test ID | Result | Evidence |
|---|---|---|
| A01-T1 | PASS | Screenshot of Business hours page (A01-T1_business_hours.png): Sunday–Thursday 09:00 AM–05:00 PM, Closed Friday + Saturday. |
| A01-T2 | NOT RUN | Holidays not entered per Eid's instruction. |
| A01-T3 | PASS | Test Deal "test deal", Record ID 7668347000000721025, Currency = USD, Exchange_Rate = 0.017941. Home currency EGP verified via MCP getCurrencies (is_base = true) and getOrganization (currency = EGP). |

## Questions / blockers
- Please confirm the USD exchange rate to use (0.017941 is a Draft value) and who updates it, since update type is Manual.
- Home currency was confirmed as EGP (irreversible in Zoho) as required by this task; DECISION_LOG 2026-11-01 note says "Eid: not now" — please confirm this matches Eid's intent.
- Should A-01 be updated officially to remove Holidays, or will they be added later? (shr_bh_add_hours in A-07 reads holidays from the org settings.)
- The test Deal "test deal" (7668347000000721025) was left in place; no deletion without permission. Please advise whether to delete it.

## Placeholders still open
- None for this task.
