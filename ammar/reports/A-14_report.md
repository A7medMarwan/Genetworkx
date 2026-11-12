# Report — A-14 — Lead channels (rework 2026-11-11)
Developer: Ammar · Date: 2026-11-11 · Status: Partial (all channels built and tested except: Assignment Rule distribution Not Verified (no Sales Representative users), Apollo = Excel import only, API later)

Rework follows Eid's decisions of 2026-11-11 14:24 (`ammar/reviews/A-batch_review-2026-11-11.md`).

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| Exhibition Lead Form | Zoho Forms form | — | Fields: First Name*, Last Name*, Company*, Email*, Mobile*, Business Line* (drop-down, 3 values typed from the CRM Global Set `Business_Line`), Description, Lead Source (hidden), Lead Status (hidden). * = mandatory (Eid c: First Name, Email, Mobile) |
| Website Lead Form | Zoho Forms form (**new**, Eid a) | — | Made with **Copy** of the Exhibition form: the **Zoho CRM integration was copied too** (Observed). Same fields; hidden Lead Source Initial Value = `Website Form` |
| Hidden fields | Zoho Forms fields (Single Line, Initial Value, Visibility = Hide) | `Lead_Source`, `Lead_Status` | Lead Source = `Exhibition` / `Website Form`; Lead Status = `New` for every channel (Eid b). "Set as mandatory" ticked on Lead Source in the mapping (Zoho Forms refuses to integrate without it) |
| Zoho Forms → Zoho CRM integration (both forms) | Integration (org GNetworkx, module Leads, layout Standard) | — | Mapping: Last Name→Last_Name, First Name→First_Name, Company→Company, Corporate Email→Email, Mobile→Mobile, Description→Description, Business Line→Business_Line, Lead Source→Lead_Source, Lead Status→Lead_Status. Actions ticked: **Automation & Process Management** (so `WF_Leads_Create_Dedup` runs) and **Assignment Rules** = `AR_Leads_RoundRobin_SalesReps` (Eid d: the option exists in the integration, Observed). Upsert NOT ticked |
| Lead import template | CSV (opens in Excel) | — | `ammar/templates/A-14_lead_import_template.csv` (same format as `marwan/templates/BoM_Items_import_template.csv`; `*.xlsx` is in .gitignore). **One header row with API names** (follow-up 2026-11-12, see below), 14 columns: First_Name, Last_Name, Company, Email, Mobile, Lead_Source, Business_Line, Opportunity_Type, Lead_Status, Industry, Customer_Type, Number_of_Users, Company_Domain, Apollo_Contact_ID |
| Import test files | CSV | — | `ammar/test_files/A-14_import_test_2_leads.csv` (with the API-name row) and `A-14_import_test_2_leads_no_api_row.csv` (used for the import) |

The CRM Webform `Website Lead Form` built on 2026-11-11 morning was removed by Ammar (Eid: the web form is Zoho Forms). Nothing of it exists in the org.

## Deviations from the task
1. First Name, Email and Mobile mandatory in the forms: **Eid's decision (c)**, not a deviation any more.
2. Hidden `Lead_Status = New` in the forms: **Eid's decision (b)**.
3. The import template is a **CSV** (opens in Excel), not .xlsx: `*.xlsx` is ignored by the repo's .gitignore and Marwan's template is CSV too. Folder `ammar/templates/` created for it.
4. Apollo: Excel import only (Eid e); no API/plugin configured (no Marketplace extension found, `{{APOLLO_KEY}}` not created).

## Tests
| Test ID | Result | Note |
|---|---|---|
| A14-T1 (web form twice, same e-mail → 1 lead + Note) | **PASS** | Zoho Forms `Website Lead Form`: `TEST_A14 Web1` (web1@a14web.com, +201000014002, Website Form, New, Note "Duplicate inquiry via Website Form on 2026-11-11 ...", Task "Follow up duplicate inquiry" due 2026-11-12) and `TEST_A14 Web2` (same e-mail) = Non-Qualified / Non_Qualified_Reason Duplicate. Checked by Ammar on screen; Governance_Log not checked by me |
| A14-T2 (Zoho Forms entry → Lead with source Exhibition) | **PASS** | `TEST_A14 Exhibition1`: Lead_Source = Exhibition, Business_Line, Email, Mobile +201000014001, Description, Lead_Status New. Run **before** the Actions (Assignment Rule / Automation) were ticked and Mobile became mandatory; **not re-run after** the rework |
| Mobile format | PASS | `TEST_A14 Mob1`: Mobile typed `+201000014004` is stored `+201000014004` (Zoho Forms keeps the "+"). `TEST_A14 Web1`: Mobile typed in the local format is stored `+201000014002` (`ld_normalize_phone`). `Web2` shows `201000014003`: typing mistake (copy), not a form behaviour |
| Dedup by Mobile through a form (same number, other e-mail) | NOT RUN | Not in the task |
| Excel import through ld_dedup | PASS (with a finding) | File without the API-name row, as Administrator, "Add as new Leads", Skip = None, **Trigger Automation and Process Management ticked**, Assignment Rules NOT ticked: `TEST_A14 Imp1` / `Imp2` created, Lead_Source = Apollo.io, Lead_Status New, Owner Ammar Esmail. First Name was not auto-mapped in the first run and was mapped by hand (auto-mapped in the second run, Zoho probably kept the mapping: Not Verified); empty columns (Opportunity Type, Sector, Customer Type, Number of Users, Company Domain) were not auto-mapped (no data to map) |
| Assignment Rule on form Leads (Eid d) | Not Verified | The option is in the integration and `AR_Leads_RoundRobin_SalesReps` was selected. All form Leads have Owner = Ammar Esmail because there are no Sales Representative users: distribution to be checked with the first rep users (A-12 Question 8) |

## Findings (Observed)
1. **Import ran twice by mistake** (Ammar did not wait for the first import; 03:08 and 03:10 PM, same file): the dedup is **asynchronous and takes some minutes** on an import (statuses changed on refresh). Result: `Imp2` = one Non-Qualified/Duplicate + one New (Note + Task on the New one), correct; `Imp1` = **both** Non-Qualified/Duplicate (each workflow run found the other copy still New and marked its own copy Duplicate), so **no original is left**. A file with the same e-mail twice (or two imports at the same time) can lose the original. `ld_dedup` was not changed (A-11 function): see Question 4.
2. **The API-name row (row 2) of the template is read as a data row** by the import (Observed in the Field Mapping sample data: `First_Name`, `Last_Name`, ... shown as data). It must be deleted before an import.
3. Zoho Forms **Copy form** copies the CRM integration (Observed on `Website Lead Form`).
4. Lead Source "Set as mandatory" in the mapping is required by Zoho Forms for the hidden field.

## Questions / blockers
1. **Import template, row 2 (Eid):** the task says one header row with API names in row 2, but the import reads row 2 as a record (Finding 2). Keep the template as the task says with the instruction "delete row 2 before importing", or deliver one header row?
2. **Apollo_Contact_ID in the import (Eid):** the task says Apollo.io leads must map `Apollo_Contact_ID`, but the template has only Lead Info + Company Profile (System Info is excluded by the clarification). Add an `Apollo_Contact_ID` column to the template for Apollo exports?
3. **Owner of imported Leads (Eid):** the import wizard has "Assign owner based on assignment rules" (not ticked, Owner = Ammar). Should the import use `AR_Leads_RoundRobin_SalesReps` like the forms (A-12 Question 8)?
4. **ld_dedup race (Eid / Claude) — low priority:** it happened only because the same file was imported twice within two minutes by mistake during the test (Ammar did not wait for the first import). Both copies stay in the org as Non-Qualified/Duplicate with a Note + Task each, so no data is lost, but no original stays `New`. It can also happen with the same e-mail twice in one file (Not Verified). Accepted as it is, or should `ld_dedup` keep one lead (A-11 change)? No change made.
5. **Embed code (Eid):** Eid puts the `Website Lead Form` embed code in the website. Ammar did not open the Share / embed tab of the form; the form is ready to be embedded. Website platform and page URL are still unknown (CQ-04).
6. **Business Line values in Zoho Forms:** typed by hand from the CRM Global Set (Zoho Forms cannot use it); must follow the Global Set if it changes (accepted by Claude, review Q6).
7. **Form names:** `Exhibition Lead Form`, `Website Lead Form` chosen by Ammar (NAMING_STANDARD has no rule; accepted, review Q9).
8. **Cleanup:** the test Leads are still in the org: `TEST_A14 Exhibition1`, `TEST_A14 Web1`, `Web2`, `TEST_A14 Mob1`, `TEST_A14 Imp1` ×2, `Imp2` ×2 (+ their Notes and Tasks). Not in `CLEANUP_TASK_2026-11-10.md`; to be added to Wave 2 by Claude/Eid with their IDs.

## Follow-ups of the review 2026-11-12 (done 2026-11-12)
Answers of Claude (delegated), `ammar/reviews/A-batch_review-2026-11-12.md`:
1. **Template = one header row** (API names only): row 2 removed from `ammar/templates/A-14_lead_import_template.csv` (Question 1 answered).
2. **`Apollo_Contact_ID` column added** (Question 2 answered). Not Verified: the field is Read Only in the layout (FIELD_DICTIONARY, System Info); whether the import writes it is to be checked with the first Apollo file.
3. **Import owner** = "Assign owner based on assignment rules" = `AR_Leads_RoundRobin_SalesReps`, same rule as the forms (Question 3 answered). Not Verified: distribution (no Sales Representative users).
4. **Dedup race accepted** as a known limit (Question 4). Template note (a CSV cannot hold a note without it becoming a data row, so it is written here): **one row per e-mail, run one import at a time, wait for the dedup (some minutes) before the next import.** Re-check when real Apollo files arrive.
5. Embed code stays with Eid (Question 5).
6. Cleanup of the A-14 test Leads: Wave 2, IDs to be added.
7. **Eid (2026-11-12, by Ammar): the template must come with data.** Added `ammar/templates/A-14_lead_import_example_with_data.csv` (same 14 columns, 3 sample rows, fake `.example` domains, Apollo.io / New, values from the picklists; Apollo_Contact_ID = APOLLO-SAMPLE-000x). The empty `A-14_lead_import_template.csv` stays for real imports (a sample row inside it would be imported as a Lead). Imported 2026-11-12 13:19 as a test (**PASS**): wizard Add as new Leads, Assign owner based on assignment rules = `AR_Leads_RoundRobin_SalesReps` ticked, Trigger Automation ticked, Manual Lead Approval NOT ticked. 3 Leads created (`Sample One` / `Two` / `Three`), all `New`, no Duplicate. Checked on `Sample One`: Lead_Source Apollo.io, Business_Line, Opportunity_Type Tender, Industry Telecom, Customer_Type Private, Number_of_Users 120, Company_Domain, **Apollo_Contact_ID = APOLLO-SAMPLE-0001 (the import wrote the Read Only field - Observed)**, Assigned_At / SLA_Due_At filled (ld_set_sla ran on import: SLA Due Sun 15 Nov 09:19). Owner = Ammar Esmail (no Sales Representative users: Assignment Rule distribution still Not Verified). **Finding:** with the API-name header only `Company` and `Mobile` were auto-mapped (2 of 14); the other 12 were mapped by hand from the field list (Auto Map not enough). Question for Eid: headers as API names (Eid / review: one header row, API names) or as the CRM labels (First Name, Corporate Email, Sector ...) which auto-map better? Cleanup: the 3 `Sample` Leads (Created 2026-11-12 13:19) go to Wave 2.

## Placeholders still open
- {{APOLLO_KEY}} (API later; Excel import now)
