# Report — M-08 — BoM Excel upload — SPIKE
Developer: Marwan · Date: 2026-11-05 · Status: Review (spike — Eid picks the option before any final build)

## Built (test only — no production build)
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| bom_import_csv_spike | function (Standalone, `string bom_id`) — run by Execute only, no button | `bom_import_csv_spike` | Option 1 prototype. Newest `.csv` in the BoM Attachments → `GET /crm/v6/BoMs/{id}/Attachments/{att_id}` (conn_crm) → `getFileContent()` → match Product by name (Products read once, 200 per page) → write `BoM_Items` in one update. Any bad row → error list, nothing written; no rows read → nothing written. Code: `src/deluge/bom_import_csv_spike.dg`. |
| Test file | CSV, 100 rows | `marwan/spike/M-08_test_100_rows.csv` | Columns `Line No, Product Name, Qty`; products Cable / TEST M05 Product 1 / Switch, Qty 1…100. |
| BoM Items row limit | layout setting (BoMs, Standard, subform BoM Items) | — | The subform had a row limit (25 — API answered `INVALID_DATA`, `info: "25"`). **Limit removed** (checkbox unticked) so 100 rows can be saved. |

## Deviations from the task
- **BoM Items row limit removed** (M-05 layout setting) to load 100 rows — the cap is decided by Eid together with the option (Question 4).

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| M08-T1 | PASS | `BOM-0005` (`TEST M04 Deal 1`): Execute → "OK: 100 lines loaded from M-08_test_100_rows.csv". Rows checked: Line 1 Cable 1 … Line 100 Cable 100 (first, middle and last rows seen). |
| 100 lines + bom_calculate | PASS | Calculate on `BOM-0005` (no vendor quotes) → "OK. Total Cost: 0.00 \| Warnings: Line 1 (Cable): no vendor price. \| …" for all lines — M-06 works on 100 lines. |
| Option 2 (Zoho Sheet) | NOT RUN | See Options. |
| Option 3 (Widget) | NOT RUN | See Options. |

## Options (what works, limits, effort)
| # | Option | Result | Limits | Effort for the final build |
|---|---|---|---|---|
| 1 | **CSV attached to the BoM, parsed by Deluge** | **Works** (100 rows, 4 API calls per run whatever the row count: attachments, download, products, update). | User must save the Excel as **CSV** (comma). Product matched by **exact name** (case-insensitive); a comma inside a product name breaks the row. Replaces all item lines. Needs the subform row limit off (done). Products read up to 10 pages × 200 = 2,000 products. | **Small:** a button `BTN_BoMs_Import_Items` calling the function (+ Draft / owner check like `bom_validate_edit`), a CSV template, clear error list. |
| 2 | Zoho Sheet template + button | **Not tested.** Deluge can read a sheet with the Zoho Sheet integration tasks — needs a **new Zoho Sheet connection** and a place to store each BoM's sheet link (a field not in FIELD_DICTIONARY). Not Verified. | New connection + new field = Eid decisions. Users work in Zoho Sheet, not their own Excel. | **Medium.** |
| 3 | Widget (CRM Widget SDK: file picker, reads .xlsx in the browser) | **Not tested.** Reads real .xlsx (no CSV step). | Separate JS project (SDK / CLI), hosting inside CRM, more maintenance. | **Large.** |

**Recommendation:** Option 1 — it works today with no new connection or field; the only user step is "Save as CSV".

## Findings (Observed)
- Deluge has **no `while` loop**; the save error pointed at an earlier line ("Expecting ';'") — used `for each` over a fixed list of pages.
- `toList("\n")` does not split on new lines (one element); `replaceAll` takes a regex → `replaceAll("\n","~NL~").toList("~NL~")` works.
- `getFileContent()` on the attachment download returns the CSV text correctly.
- Subform **BoM Items had a 25-row limit** → removed for this spike (client loads ~100 items).

## Final build — step 1: Product Code check (decision item 2) — 2026-11-08 — STOPPED
`bom_check_product_codes` (Standalone, check only, code `src/deluge/bom_check_product_codes.dg`) → Execute:
`Products: 4 | With code: 0 unique | Empty code: 4 (TEST_Productgad, Cable, Switch, TEST M05 Product 1) | Duplicate codes: 0`

- **No product has a Product Code** → matching by Product Code cannot work today. Build stopped here, as the decision says (report to Eid before building).
- Field `Product_Code` (standard, Products): not mandatory, not unique (as found). "Mark as required" + "Do not allow duplicate values" were ticked during the check and **reverted** (Products is not an M-08 module; change = Eid decision).

**Question for Eid (M-08 Q5):** who fills Product Code (all products, incl. the 4 test ones) and should `Product_Code` become **required + unique** in Products? Until then: build with Product Code as decided (rows with an empty / unknown code → error list, nothing written), or keep Product Name for now?

## Questions / blockers
1. **Pick the option** (recommendation: 1).
2. **Product match key:** Product Name (as tested) or Product Code? Names can repeat or contain commas.
3. **Import mode:** replace all lines (as tested) or append to existing lines?
4. **Row limit:** the BoM Items limit is now off — keep it off, or set a number (e.g. 200)?

## Test records (not deleted)
`BOM-0005` (100 lines from the CSV) — **Cancelled** on 2026-11-05 09:08 during the M-09 tests (BOM-0002 Cancelled 09:09 too).

## For the cleanup task (spike items)
- Function `bom_import_csv_spike` (test only).
- BoM `BOM-0005` (spike record, 100 lines).
- Test file `marwan/spike/M-08_test_100_rows.csv` (repo).

## Placeholders still open
- (none)
