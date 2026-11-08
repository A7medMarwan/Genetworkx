# Report — M-08 — BoM Excel upload (spike + final build Option 1)
Developer: Marwan · Date: 2026-11-08 · Status: Review (final build; Q6 open)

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

## Final build (Option 1, decision marwan/reviews/M-08_decision-2026-11-05.md) — 2026-11-08
### Step 1: Product Code check
`bom_check_product_codes` (Standalone, check only, `src/deluge/bom_check_product_codes.dg`, TESTED) → first run:
`Products: 4 | With code: 0 unique | Empty code: 4 (TEST_Productgad, Cable, Switch, TEST M05 Product 1) | Duplicate codes: 0`.
No product had a code → stopped and asked Eid (Q5). **Eid (2026-11-08, to Marwan): Product Code required + unique.** Done in Products (Mark as required + Do not allow duplicate values). Test codes set on our test products only: Cable `TEST-CABLE`, Switch `TEST-SWITCH`, TEST M05 Product 1 `TEST-M05-P1` (`TEST_Productgad` = Gad's, not touched).

### Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| Import Items | button (BoMs, detail page) | `BTN_BoMs_Import_Items` (in Description) | Calls `bom_import_items`, argument `bom_id` = BoMs › BoM Id. All profiles; the function allows only the BoM owner or Administrator. |
| bom_import_items | function (button, `String bom_id`) | `bom_import_items` | Draft only; owner / Administrator only (same user lookup as `bom_validate_edit`). Newest `.csv` attachment → columns `Line No, Product Code, Qty` → match **Product_Code** (case-insensitive) → checks Qty > 0 and Line No numeric → **replaces** BoM_Items. Any bad row → "Nothing imported" + first 10 errors (+ count). Cap from Cfg_Settings `BoM_Import_Max_Rows`; missing key → stops with a message. Code: `src/deluge/bom_import_items.dg`. |
| BoM_Import_Max_Rows | Cfg_Settings key | `BoM_Import_Max_Rows` | Value **100** (Eid Q6 (a) 2026-11-08: Zoho subform max; was 200). To add to FIELD_DICTIONARY §2 (shared/ — Eid). |
| CSV template | file | `marwan/templates/BoM_Items_import_template.csv` | Header `Line No,Product Code,Qty`. |
| BoM Items row limit | layout (BoMs subform) | — | Left **off**: "Maximum row entries allowed" accepts only 1–100 (Observed), so the cap is checked in code. |

### Tests
| Test | Result | Note |
|---|---|---|
| 1 Completed BoM | PASS | BOM-0003 → "Items can be imported only into a Draft BoM." |
| 2 Draft, no CSV | PASS | BOM-0004 → "No .csv file attached to this BoM. Save the Excel sheet as CSV (comma) and attach it." |
| 3 Bad rows | PASS | BOM-0004 + `M-08_test_100_rows.csv` (product names, not codes) → "Nothing imported. 100 bad row(s): Row 2: product not found: Cable \| … \| ... and 90 more"; lines unchanged. First run crashed (see Findings) → fixed. |
| 4 Over the cap | PASS | `M-08_import_201_rows.csv` → "Nothing imported: 201 item rows, the maximum is 200." Also shows the newest CSV is read. |
| 5a 150 rows | FAIL (platform) | `M-08_import_150_rows.csv` → "Nothing imported: Zoho refused the update." Log: `INVALID_DATA {"api_name":"BoM_Items","info":"100"}` → **a subform holds at most 100 rows even with the row limit off** (Observed). Nothing written. |
| 5b 100 rows | PASS | `M-08_import_100_rows.csv` → "OK: 100 lines imported from M-08_import_100_rows.csv." |
| Cap 100 (after Q6) | PASS | Cfg_Settings `BoM_Import_Max_Rows` = 100; BOM-0004 + `M-08_import_101_rows.csv` → "Nothing imported: 101 item rows, the maximum is 100." |
| Non-owner user refused | NOT RUN | No second non-Admin user. |

### Findings (Observed)
- Zoho subform: max **100 rows** per record, also with the row limit off; the limit box accepts 1–100 only.
- Deluge: `"text" + (a - 10) + "text"` fails ("Error on subtracting … mismatch of types") — text is joined first even with parentheses → math in its own variable.

### Question for Eid (Q6) — answered 2026-11-08: (a) cap 100, done
The decided cap 200 is not possible in one subform (Zoho max 100). Options: **(a)** cap 100 (`BoM_Import_Max_Rows` = 100, no code change; a BoM with > 100 items is split), (b) second subform (bom_calculate, bom_submit_gate, quote creation change), (c) BoM lines as a module (design change across M-05…M-11). Recommendation: (a) — the task says ~100 items. Key left at 200 until you decide.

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
