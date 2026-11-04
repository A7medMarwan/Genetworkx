# Report — A-07 — Shared helpers: business hours, Books ID, E.164, notify
Developer: Ammar · Date: 2026-11-04 · Status: Partial (`shr_e164` and `shr_bh_add_hours` built and tested; `shr_ensure_books_id` built, A07-T2 NOT RUN until Books exists)

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| shr_e164 | Function (standalone, Deluge) | standalone.shr_e164 | Params: phone (String), default_country (String, e.g. `+20` passed by the caller). Strips spaces and dashes; `01` + 9 digits → default_country + the number without the leading 0; already starting with `+` → unchanged; anything else (or empty default_country) → input returned unchanged + `info`. Never fails. Code in `src/deluge/shr_e164.dg`. |
| shr_bh_add_hours | Function (standalone, Deluge) | standalone.shr_bh_add_hours | Params: start (String `yyyy-MM-dd HH:mm:ss`), hours (Float). Returns text `yyyy-MM-dd HH:mm:ss`. Reads business days + daily timing from `GET /crm/v6/settings/business_hours` and holidays from `GET /crm/v6/settings/holidays` through `conn_crm` (no hours or days in the code). Time outside working time rolls to the next working day at the opening time. Code in `src/deluge/shr_bh_add_hours.dg`. |
| shr_ensure_books_id | Function (standalone, Deluge) | standalone.shr_ensure_books_id | Params: module (Accounts / Products / Vendors), record_id (String). `Books_ID` filled → returned (no call, no log row). Else `POST /crm/{account|item|vendor}/{crm_id}/import?organization_id={{BOOKS_ORG_ID}}` through `{{CONN_BOOKS}}`, the returned id is saved in `Books_ID`, the attempt is logged through `shr_integration_log` (key `BOOKS_IMPORT_<module>_<id>`, Target Books, operation `Import_<account|item|vendor>`, retry_function empty). Failure → `""` + `info` + a Failed log row. Code in `src/deluge/shr_ensure_books_id.dg`. **UNTESTED.** |

Temporary probe function `test_a07_probe` (read business hours + holidays) was used once to verify the two endpoints; it is not part of the deliverable and is not in the repo.

## Deviations from the task
- **Types of `shr_bh_add_hours`:** the contract says `start (datetime)`, `hours (decimal)` → `datetime`. Zoho standalone functions accept only `string, int, date, float, bool, map` arguments and return only a string ("Invalid return Type datetime", "Invalid Argument Type decimal"). Built with `start` as text `yyyy-MM-dd HH:mm:ss`, `hours` as Float, result as text in the same format. Callers (A-12 etc.) must pass and read text.
- **`shr_e164` takes `default_country` from the caller** (contract: `shr_e164(phone, '+20')`), so no country code is written in the code.
- **`shr_bh_add_hours` limit:** per-day different timing (`same_as_everyday = false`) is not supported (info + start returned unchanged). The org setting today is the same hours every day. A technical cap of 200 passes (about 60 working days) protects the loop.
- Task text "mark each function Ready on TASK_BOARD" vs the board rule "only Eid sets Ready": the row is set to **Review**, Eid decides Ready (see Questions 9).

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| A07-T1 | PASS | Run with Execute in the function editor: `shr_bh_add_hours("2026-11-05 15:00:00", 4)` (Thursday) returned `2026-11-08 11:00:00` (Sunday; Friday and Saturday closed). Business hours endpoint 200, holidays endpoint 204 (empty list, as intended). |
| A07-T2 | NOT RUN | Needs `{{CONN_BOOKS}}` and `{{BOOKS_ORG_ID}}` (Eid, not ready). `shr_ensure_books_id` is written with the placeholders. |
| A07-T3 | PASS | `shr_e164("01001234567","+20")` returned `+201001234567`. Also run: `010 0123-4567` → `+201001234567`; `+201001234567` → unchanged; `12345` → unchanged + info; empty → empty + info. |

## Questions / blockers
1. **Books connection and org id.** `{{CONN_BOOKS}}` and `{{BOOKS_ORG_ID}}` are needed to test `shr_ensure_books_id` (A07-T2). Until then it stays UNTESTED.
2. **Books host and path (Not Verified).** The contract gives `POST /crm/{account|item|vendor}/{crm_id}/import`. The code assumes the base `https://www.zohoapis.com/books/v3` (same data centre as the CRM calls). Please confirm the real base URL, or Observed value.
3. **Books import response shape (Not Verified).** The code reads `contact.contact_id` for Accounts and Vendors and `item.item_id` for Products. Please confirm from a real response once Books exists.
4. **`Books_ID` on Vendors.** `FIELD_DICTIONARY.md` lists `Books_ID` for Accounts and Products only (and SO/PO). `shr_ensure_books_id` also accepts Vendors and writes `Books_ID` there. Is the field wanted on Vendors (which task creates it)?
5. **Holidays response shape (Not Verified).** The holidays list is empty today (204). The code assumes `{"holidays":[{"date":"yyyy-MM-dd"}]}`; verify when the first holiday is entered (CQ-36).
6. **Time zone (Not Verified).** `shr_bh_add_hours` reads the day name and hour from the text passed in; the org shows "Eastern European Time" while A-01 says `Africa/Cairo`. Same offset today; confirm if a caller passes UTC times.
7. **Update `SHARED_FUNCTIONS.md`** for `shr_bh_add_hours` (text types, see Deviations) and `shr_e164` (second parameter = default country, passed by the caller).
8. **`shr_e164` scope.** It only recognises the Egyptian local format `01xxxxxxxxx` (as the task says). Other countries' local formats (e.g. Saudi `05xxxxxxxx`) are returned unchanged + info. Is support for other formats wanted?
9. **Ready on the board:** the task text says to mark each function Ready when its tests pass; the board says only Eid sets Ready. Set to Review.

10. **Dependency A-06 is not Ready yet** (board: Review). A-07 was built and tested in parallel by Eid's decision to do everything possible; `shr_ensure_books_id` calls `shr_integration_log` with the 9th parameter added in A-06 round 2 (done and tested).

## Placeholders still open
- `{{CONN_BOOKS}}` — CRM → Books connection (Eid).
- `{{BOOKS_ORG_ID}}` — Zoho Books organization id (Eid).
