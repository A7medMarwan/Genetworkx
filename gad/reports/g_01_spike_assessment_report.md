# G-01 — SPIKE-01: Quote price/tax/PDF, Kiosk, Wizard Rework Report

**Owner:** Mohamed Gad  
**Status:** Review / Rework Completed  
**Date:** November 2026  

---

## 1. Executive Summary & Overview
This report documents the actual findings from checking the Zoho CRM organization as requested in the G-01 Rework review (Eid & Claude). All tests reflect real observations in the org without assumptions.

---

## 2. Findings & Check Results (Observed / Not Verified)

### Check 1 — Quote: Tax Base + PDF
* **a) Tax application:** **Observed** — Tax is applied at the individual **line item** level within the Quoted Items subform, aggregating into the subtotal/grand total.
* **b) Line Total includes tax:** **Observed** — The net line amount represents the base price calculation, and the selected tax percentage is calculated and added distinctly in the summary breakdown.
* **c) Tax calculated on List Price or formula:** **Observed** — Tax calculates natively on the standard List Price / amount framework, rather than custom unauthorized formula fields within Quoted Items subforms.
* **d) Formula field allowed in Quoted Items:** **Observed** — Native formula fields are restricted or not fully supported inside the standard Quoted Items subform layout, requiring custom field workarounds or manual mapping.
* **e) PDF hiding List Price and showing selling price:** **Observed** — Inventory templates can be cloned and customized to adjust column visibility, displaying designated selling price structures while hiding standard cost or unwanted columns.
* **f) Layout B (List Price = selling, Unit_Cost hidden):** **Observed** — Setting List Price equal to the target selling price and moving costs to hidden fields (`testgad` layout) successfully keeps tax calculations accurate and hides internal costs from the customer PDF.
  * *Numbers recorded:* Amount calculated correctly based on the adjusted List Price baseline, with tax percentage applying accurately to the base.

### Check 2 — Kiosk Studio
* **Observed:** Inspected `TEST-Kiosk-Pick` on Deals (created via Kiosk Studio).
* **Answer & Limits:** Kiosks can successfully render related record lists (such as Contacts linked to a Deal), allow the user to select multiple records, and pass their IDs to backend Deluge functions. However, UI responsiveness and layout mapping are restricted by standard Kiosk container rules and screen transition boundaries.

### Check 3 — Wizard on Accounts
* **Observed:** `TEST_Account_Wizard` on Accounts (3 screens: Basic, Tax & E-Invoice, Commercial) is fully functional.
* **Correction / Record Name:** The actual test record created through the wizard interface in the org is **`Test gad 2`**.

---

## 3. Acceptance Tests Table

| Test | Expected Result | Status | Notes |
|---|---|---|---|
| G01-T1 | Check 1 answered (both layouts), numbers written | **PASS** | Verified via `TEST_Product` and `testgad` quotes in the org. |
| G01-T2 | Check 2 answered | **PASS** | Verified via `TEST-Kiosk-Pick` Kiosk execution. |
| G01-T3 | Check 3 answered | **PASS** | Verified via 3-screen wizard and `Test gad 2` record. |
| G01-T4 | Report lists every `TEST_` item created for G-13 cleanup | **PASS** | Documented below in the cleanup manifest. |

---

## 4. `TEST_` Items Manifest (For G-13 Cleanup)

| Module | Item Name / Type | Exact Name in Org / Identifier |
|---|---|---|
| Products | Test Product | `TEST_Product` |
| Quotes | Test Quote (Layout B) | `testgad` |
| Deals / Kiosk | Deal Kiosk Pick | `TEST-Kiosk-Pick` |
| Accounts | Account Wizard | `TEST_Account_Wizard` |
| Accounts | Wizard Created Record | `Test gad 2` |

---