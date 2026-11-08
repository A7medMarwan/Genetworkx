# Report — M-14 — Quote PDF (AR/EN) + Send with CC
Developer: Marwan · Date: 2026-11-08 · Status: In Progress (draft)

## First step (Clarification): can the Inventory Template show Selling_Unit_Price and hide List Price (cost)? — YES (Observed)
- Template editor › TABLE › Add Subform › **Quoted Items** lists every line field incl. **Selling Unit Price** (formula), Markup %, Vendor, Vendor Unit Price, Waste %, Purchase Qty, Source BoM, Item / Billing Type; columns are picked one by one, so List Price / vendor / cost columns are simply not added.
- Print Preview of `TEST M12 F ITSM` (Cable, Qty 1, List Price 100, Markup 40, Discount 10.12) with template `GNETWORX Quote EN`: Selling Unit Price **140.00**, Amount **140.00**, Discount 10.12, Total After Discount **129.88**, Tax 0.00, Total **129.88** → every amount is on the **selling** price, no cost shown.
- Template column "Amount" = our line formula (API `Total`, label Amount), "Total" = net line total after discount + tax.
- Tax on the selling price: **Not Verified** yet — see Tax findings.

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| GNETWORX Quote EN | Inventory Template (Quotes) | `GNETWORX Quote EN` | Draft: line table S.NO, Product Name, Quantity, Selling Unit Price, Amount, Discount, Total After Discount, Tax, Total. Header / totals / wording still to do (neutral placeholders). |

## Tests
| Test ID | Result | Note |
|---|---|---|
| First step | PASS | See above. |

## Tax findings (Observed 2026-11-08)
- Taxes are defined on Products › Tax field › Customize Tax Rates: "ضريبة المبيعات" 0 %, "ضريبة القيمة المضافة" 14 % (existing, not changed). Preferences **off**: "Can modify tax rates in the inventory line items" and "Auto populate the associated taxes of the Products in the inventory line items".
- Test product Cable (TEST-CABLE): Tax = VAT 14 %, Taxable ✔ (set for this test).
- Quote line created by our functions (API v6, no Line_Tax sent): Tax 0, tax pencil says "No tax associated with this product." → **quotes made by Create Quote / clone / Add lines carry no tax today.**

## Questions / blockers
1. **Tax on quote lines (blocks the tax part of M14-T1):** our functions create lines without tax and "Auto populate" is off. Options: **(a)** turn on "Auto populate the associated taxes…" (Products module setting — not an M-14 module; whether it also applies to API-created lines is Not Verified); **(b)** functions send `Line_Tax` from the Product's Tax field on every line (changes `qte_create_from_boms` M-11, `qte_create_negotiation_clone` + `qte_add_lines_from_bom` M-13); (c) other. Also: should "Can modify tax rates in the inventory line items" stay off?
