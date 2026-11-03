# G-01 — SPIKE-01: Quote price/tax/PDF, Kiosk, Wizard Report

**Owner:** Mohamed Gad  
**Status:** Review  
**Date:** November 2026  

---

## 1. Executive Summary & Overview
This spike evaluates three core functional areas in Zoho CRM to validate custom configurations, pricing/tax calculations, Kiosk capabilities, and Account creation wizards before downstream development tasks (such as Marwan's quote tasks M-10, M-11, M-14)[cite: 3]. All created test artifacts follow strict naming conventions prefixed with `TEST_` to ensure seamless identification and cleanup in task **G-13**[cite: 3].

---

## 2. Findings & Check Results

### Check 1 — Quote: Tax Base + PDF
* **Answer (Question A):** On a Quote line, VAT is calculated directly on the **List Price** rather than custom selling-price formula fields[cite: 5].
* **Answer (Question B):** Yes, inventory templates can be cloned and customized (`TEST_Quote_Template`) to display custom selling prices while omitting or hiding list prices and standard amount columns[cite: 5].
* **Observed / Not Verified:** 
  * Created `TEST_Product` with Unit Price 100, marked as taxable[cite: 5].
  * Configured Quoted Items subform with custom fields `TEST_Markup_Percent` and `TEST_Selling_Price`[cite: 5].
  * Tested calculation logic: Grand totals and taxes apply based on the standard List Price framework[cite: 5].
* **Recommendation:** Maintain List Price as the core calculation base, utilizing hidden custom cost/selling fields to manage margins without disrupting native tax engine behaviors.

### Check 2 — Kiosk Studio: Multi-Select Related Records
* **Answer:** Kiosks on a module (tested on Deals linked to Contacts) can successfully render related record lists, enable multi-selection, and pass selected IDs to a Deluge function[cite: 6].
* **Observed / Not Verified:** 
  * Created `TEST Deal Kiosk` linked with test contacts (`TEST Contact 1/2/3`)[cite: 6].
  * Configured `TEST_Kiosk_Pick` to capture multi-select states and trigger `test_kiosk_receive(deal_id, contact_ids)`[cite: 6].
  * Verified that received IDs are successfully written into the Deal **Description** field[cite: 6].
* **Recommendation:** Fully viable for batch-processing related records via Kiosk UI triggers.

### Check 3 — Wizard on Accounts
* **Answer:** Wizards are fully available in this edition, enabling a multi-step guided layout for record creation[cite: 7].
* **Observed / Not Verified:** 
  * Created `TEST_Account_Wizard` on the **Accounts** module with 3 distinct screens: `Basic`, `Tax & E-Invoice`, and `Commercial`[cite: 7].
  * Successfully created and saved a test account record (`TEST Account Wizard`) through the wizard interface[cite: 7, 8].
* **Recommendation:** Approved for streamlining complex data entry workflows where step-by-step validation is required.

---

## 3. Acceptance Tests Table

| Test | Expected Result | Status | Notes |
|---|---|---|---|
| G01-T1 | Check 1 answered (both layouts), numbers written | **PASS**[cite: 8] | Verified tax calculation base and customized template PDF output[cite: 5]. |
| G01-T2 | Check 2 answered | **PASS**[cite: 8] | Verified multi-select related contacts and Deluge description update[cite: 6]. |
| G01-T3 | Check 3 answered | **PASS**[cite: 8] | Verified 3-step wizard creation and successful account generation[cite: 7, 8]. |
| G01-T4 | Report lists every `TEST_` item created for G-13 cleanup | **PASS**[cite: 8] | Documented below in the cleanup manifest[cite: 8]. |

---

## 4. `TEST_` Items Manifest (For G-13 Cleanup)

| Module | Item Name / Type | Identifier / API Name |
|---|---|---|
| Products | Test Product | `TEST_Product`[cite: 5] |
| Taxes | Test VAT 14% | `TEST_VAT 14%`[cite: 5] |
| Quotes / Subform | Markup & Selling Price Fields | `TEST_Markup_Percent`, `TEST_Selling_Price`[cite: 5] |
| Quotes (Templates) | Test Quote Template | `TEST_Quote_Template`[cite: 5] |
| Deals / Kiosk | Deal Kiosk Pick | `TEST Deal Kiosk` / `TEST_Kiosk_Pick`[cite: 6] |
| Accounts | Account Wizard & Test Record | `TEST_Account_Wizard`, `TEST Account Wizard`[cite: 7, 8] |

---