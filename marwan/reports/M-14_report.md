# Report — M-14 — Quote PDF (AR/EN) + Send with CC
Developer: Marwan · Date: 2026-11-08 · Status: Review (Q1 open: tax on quote lines)

## First step (Clarification): can the Inventory Template show Selling_Unit_Price and hide List Price (cost)? — YES (Observed)
- Template editor › TABLE › Add Subform › **Quoted Items** lists every line field incl. **Selling Unit Price** (formula), Markup %, Vendor, Vendor Unit Price, Waste %, Purchase Qty, Source BoM, Item / Billing Type; columns are picked one by one, so List Price / vendor / cost columns are simply not added.
- Print Preview of `TEST M12 F ITSM` (Cable, Qty 1, List Price 100, Markup 40, Discount 10.12) with template `GNETWORX Quote EN`: Selling Unit Price **140.00**, Amount **140.00**, Discount 10.12, Total After Discount **129.88**, Tax 0.00, Total **129.88** → every amount is on the **selling** price, no cost shown.
- Template column "Amount" = our line formula (API `Total`, label Amount), "Total" = net line total after discount + tax.
- Tax on the selling price: **Not Verified** yet — see Tax findings.

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| GNETWORX Quote EN | Inventory Template (Quotes) | `GNETWORX Quote EN` | Header table (no borders): QUOTATION · Quote No (Subject) · Customer (Account Name) · Date (Created Time) · Contact (Contact Name) · Valid Until. Line table (Quoted Items): S.NO, Product Name, Quantity, **Selling Unit Price**, Amount, Discount, Tax, Total — no List Price / Markup / Vendor / Vendor Unit Price / Waste / Purchase Qty / Source BoM. Totals: Sub Total, Discount, Tax, Adjustment, **Grand Total**. Payment Terms + placeholder "[Terms and conditions — wording from client]". |
| GNETWORX Quote AR | Inventory Template (Quotes) | `GNETWORX Quote AR` | Clone of EN, Arabic labels (عرض سعر، رقم العرض، العميل، التاريخ، جهة الاتصال، صالح حتى، م · الصنف · الكمية · سعر الوحدة · القيمة · الخصم · الضريبة · الإجمالي، الإجمالي الفرعي … الإجمالي النهائي، شروط الدفع، placeholder). Column order still left-to-right (see Q3). |
| Send to Customer | process (no code) | — | Quote › **Send Email**: To + **CC**, inventory template attached as PDF (AR or EN); or Print Preview › PDF download; then Blueprint transition **Send to Customer** → Sent (After `qte_after_transition`, unchanged). A During checklist was tried and dropped: Zoho would not save the checklist item (red border) and the task does not ask for it. |

## Tests
| Test ID | Result | Note |
|---|---|---|
| First step | PASS | See above. |
| M14-T1 | PASS (tax part open) | Print Preview `TEST M12 F ITSM`, EN and AR: Selling Unit Price 140, Amount 140, Discount 10.12, Total 129.88, Sub Total / Grand Total 129.88 — no cost, markup or vendor visible. Tax line 0 (quote lines carry no tax — Q1). |
| M14-T2 | PASS | Send Email from a quote with To + CC (own test addresses) and the template PDF → both received. |

## Tax findings (Observed 2026-11-08)
- Taxes are defined on Products › Tax field › Customize Tax Rates: "ضريبة المبيعات" 0 %, "ضريبة القيمة المضافة" 14 % (existing, not changed). Preferences **off**: "Can modify tax rates in the inventory line items" and "Auto populate the associated taxes of the Products in the inventory line items".
- Test product Cable (TEST-CABLE): Tax = VAT 14 %, Taxable ✔ (set for this test).
- Quote line created by our functions (API v6, no Line_Tax sent): Tax 0, tax pencil says "No tax associated with this product." → **quotes made by Create Quote / clone / Add lines carry no tax today.**

## Questions / blockers
1. **Tax on quote lines (blocks the tax part of M14-T1):** our functions create lines without tax and "Auto populate" is off. Options: **(a)** turn on "Auto populate the associated taxes…" (Products module setting — not an M-14 module; whether it also applies to API-created lines is Not Verified); **(b)** functions send `Line_Tax` from the Product's Tax field on every line (changes `qte_create_from_boms` M-11, `qte_create_negotiation_clone` + `qte_add_lines_from_bom` M-13); (c) other. Also: should "Can modify tax rates in the inventory line items" stay off?
2. Contact, Valid Until and Payment Terms are empty on the test quote (manual quote) — check on the client's first real quote; template wording / logo from the client later.
3. AR template: should the line table run right-to-left (م on the right)? The editor kept the EN column order.
