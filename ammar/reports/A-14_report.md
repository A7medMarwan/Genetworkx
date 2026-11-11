# Report — A-14 — Lead channels
Developer: Ammar · Date: 2026-11-11 · Status: Partial (Exhibition channel built and tested; web form removed, waiting for Eid; Excel template built, not tested; Apollo = check only)

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| Exhibition Lead Form | Zoho Forms form | — | Name chosen by Ammar (no rule in NAMING_STANDARD for form names). Fields: First Name*, Last Name*, Company*, Email*, Mobile, Business Line* (drop-down, 3 values copied from the CRM Global Set `Business_Line`), Description, Lead Source (hidden), Lead Status (hidden). * = mandatory |
| Hidden Lead Source | Zoho Forms field | `Lead_Source` | Single Line, Initial Value `Exhibition`, Visibility = Hide. "Set as mandatory" ticked in the integration mapping (Zoho Forms refuses to integrate without it) |
| Hidden Lead Status | Zoho Forms field | `Lead_Status` | Single Line, Initial Value `New`, Visibility = Hide. **Temporary, see Deviations / Question 3** |
| Zoho Forms → Zoho CRM integration | Integration (org GNetworkx, module Leads, layout Standard) | — | Mapping: Last Name→Last_Name, First Name→First_Name, Company→Company, Corporate Email→Email, Mobile→Mobile, Description→Description, Business Line→Business_Line, Lead Source→Lead_Source, Lead Status→Lead_Status |
| Lead import template | CSV file (opens in Excel) | — | `ammar/templates/A-14_lead_import_template.csv` (same format as `marwan/templates/BoM_Items_import_template.csv`; `*.xlsx` is in .gitignore). Row 1 = labels, row 2 = API names; 13 columns of FIELD_DICTIONARY §3 Lead Info + Company Profile: First_Name, Last_Name, Company, Email, Mobile, Lead_Source, Business_Line, Opportunity_Type, Lead_Status, Industry, Customer_Type, Number_of_Users, Company_Domain |

Web form: a CRM Webform `Website Lead Form` (module Leads) was built (7 task fields + hidden Lead_Source = Website Form) and then **removed completely by Ammar** after Eid said the web form is used inside his website with an embed code and not from the CRM Webforms. Nothing of it exists in the org now.

## Deviations from the task
1. **First Name and Email are mandatory** in the Exhibition form (and were in the removed web form). The task does not make them mandatory; Email is the `ld_dedup` key (FIELD_DICTIONARY §3). Ammar's decision, Eid to confirm.
2. **Hidden Lead Status = `New`** added to the Exhibition form. Not in the task field list. Reason: Lead_Status is mandatory in CRM and Zoho Forms refused to integrate until it was mapped to a form field ("Select a field"). `New` is the first value of the Lead_Status list; no file defines a default. Ammar's decision, **waiting for Eid**.
3. **Web form removed** (see Built). No web form channel exists now.
4. The import template is a **CSV** (opens in Excel), not .xlsx: `*.xlsx` is ignored by the repo's .gitignore and the other developer's template is CSV too. Folder `ammar/templates/` created for it.

## Tests
| Test ID | Result | Note |
|---|---|---|
| A14-T1 (web form twice, same email → 1 lead + Note) | **NOT RUN** | Web form removed, waiting for Eid's decision on the tool |
| A14-T2 (Zoho Forms entry → Lead with source Exhibition) | **PASS** | Lead `TEST_A14 Exhibition1` / `TEST_A14_Company`: Lead_Source = Exhibition, Business_Line = Telecom & Cabling Infrastructure, Email exh1@a14test.com, Mobile +201000014001, Lead_Status = New, Description "A14-T2 test", Lead Owner = Ammar Esmail. Checked by Ammar on screen; not checked by MCP |
| Zoho Forms entry with an existing e-mail → `ld_dedup` (Note + Non-Qualified/Duplicate) | NOT RUN | Not in the task; ld_dedup itself was tested in A-11 |
| Excel template used in a real import | NOT RUN | Not in the task |
| Apollo | Check only | Zoho Marketplace search "Apollo", "Apollo.io", "Apollo io" → no extension found (Observed, 2026-11-11). Nothing installed or configured |

The test Lead `TEST_A14 Exhibition1` is still in the org (not deleted).

## Questions / blockers
1. **Web form tool (Eid):** the CRM Webform was removed because Eid said the form is embedded in his website with an embed code and not from CRM Webforms. Which tool gives the embed code (Zoho Forms embed? another)? Until answered, A14-T1 cannot run.
2. **Website platform / page URL (Eid):** still unknown (CQ-04, deferred to integration time). The CRM Webform asked for a "Form Location URL"; no value was known.
3. **Lead Status default (Eid):** Lead_Status is mandatory in CRM and the task gives no value for the channels. Which value for Exhibition (now `New`, temporary) and for the web form?
4. **Mandatory fields (Eid):** are First Name and Email mandatory in the forms (now yes)? If Email and Mobile are both empty, `ld_dedup` has no key and nothing is checked (Email → Mobile → domain; the form has no Company_Domain).
5. **Lead owner / Assignment Rule (A-12 Question 8):** the Zoho Forms Lead got Owner = Ammar Esmail (the user of the integration), not the round-robin Assignment Rule. So this channel does **not** use the rule. Which owner should Exhibition Leads get? Not Verified for other channels (import, API).
6. **Business Line values in Zoho Forms:** Zoho Forms cannot use the CRM Global Set, so the 3 values were typed as a manual drop-down. If the Global Set changes, the form must be changed by hand (a wrong value may be refused by CRM).
7. **Excel template:** (a) row 2 (API names) is read as data in an import if left in the file: Not Verified, to be tested with a small import; (b) `First_Name` / `Last_Name` are not written as API names in FIELD_DICTIONARY ("standard"), the Zoho standard names were used; (c) Import is OFF for the custom profiles (A-02), only Administrator can import.
8. **Apollo (Eid):** CQ-06 answer was "API integration (API key / plugin ready)", but no Apollo extension exists in Marketplace. Continue with the API key (`{{APOLLO_KEY}}` needed) or with Excel import of an Apollo export using the template? Nothing configured yet (Lead_Source = Apollo.io and `Apollo_Contact_ID` mapping not built).
9. **Form names:** `Exhibition Lead Form` (and the removed `Website Lead Form`) were chosen by Ammar; NAMING_STANDARD has no rule for form names.

## Placeholders still open
- {{APOLLO_KEY}}
