# Report — A-04 — Config modules
Developer: Ammar · Date: 2026-11-03 · Status: Done

## Built
All 9 modules are Organization modules shared with Administrator + the 10 role profiles (not Standard). Labels have a space (`Cfg Settings`), because Zoho does not accept an underscore in a module name; the API names are `Cfg_...` as in the naming standard. Zoho default fields (Email, Secondary Email, Email Opt Out, Currency, Exchange Rate, Connected To) were removed from the layouts ("No extra fields"); they are in Unused Items, not deleted. Owner, Created By, Modified By are system fields.

| Item | Type | Actual API name | Fields (label → API name, type) | Records |
|---|---|---|---|---|
| Cfg Settings | Module | Cfg_Settings (id 7668347000000747500) | Key → Name (text, unique); Value → Value (text); Description → Description (multi-line) | 14 |
| Cfg Payment Terms | Module | Cfg_Payment_Terms (id 7668347000000760335) | Name → Name; Advance Percent → Advance_Percent (percent); Days → Days (integer) | 6 |
| Cfg Cost Types | Module | Cfg_Cost_Types (id 7668347000000764159) | Name → Name | 4 |
| Cfg GoNoGo Criteria | Module | Cfg_GoNoGo_Criteria | Criterion → Name; Weight Percent → Weight_Percent (percent) | 4 (25 each) |
| Cfg Zones | Module | Cfg_Zones (id 7668347000000774683) | Zone → Name; Zone Team Leader → Zone_Team_Leader (User) | 0 (the spec gives no zones) |
| Cfg Engineer Rates | Module | Cfg_Engineer_Rates (id 7668347000000777448) | Level → Name; Hourly Rate → Hourly_Rate (decimal) | 3 (Junior, Senior, Expert; Hourly_Rate = 0 placeholder) |
| Cfg Opportunity Types | Module | Cfg_Opportunity_Types (id 7668347000000780218) | Type → Name; PreSales_Notify (checkbox); BoM_Creator (Pick List: Sales, Pre-Sales); Requires_Contract_Document (checkbox) | 3 (Tender, ITSM, Trading) |
| Cfg Markup Rules | Module | Cfg_Markup_Rules | Rule No → Name (auto-number); Business Line → Business_Line (Global Set Business_Line); Opportunity Type → Opportunity_Type (Global Set Opportunity_Type); Default Markup Percent → Default_Markup_Percent (percent); Minimum Margin Percent → Minimum_Margin_Percent (percent) | 9 (3 Business Lines x 3 Opportunity Types, 40 / 15) |
| Cfg Approval Matrix | Module | Cfg_Approval_Matrix (id 7668347000000812164) | Rule No → Name (auto-number); Opportunity Type → Opportunity_Type (Global Set Opportunity_Type); Rule Type → Rule_Type (Pick List: Margin Reduction %, Below Minimum Margin); From Percent → From_Percent (percent); To Percent → To_Percent (percent); Approver Role → Approver_Role (single line text = role API name); Active → Active (checkbox) | 6 |
| Permissions on the 9 Cfg modules | Profile permissions | n/a | Managing Director/GM: View, Create, Edit. The other 9 non-Administrator profiles: View only. Administrator (System Admin) unchanged. Delete is off for every non-Administrator profile (Eid's rule for new modules). Governance Log (A-05) stays View only for all non-Administrator profiles. | set by hand in the UI; checked on all 10 profile pages (text dump) |

Notes:
- **Cfg Settings records (14):** Lead_SLA_Working_Hours=4, Stagnation_No_Activity_Days=7, Stagnation_Days=30, Renewal_Days_Before_End=60, PO_Amount_Tolerance_Type=Amount, PO_Amount_Tolerance_Value=0, Bid_Bond_Percent=2, Performance_Bond_Percent=5, Performance_Bond_Days=10, Tender_Margin_Hurdle_Percent=15, GoNoGo_Pass_Score=70, Free_Email_Domains=gmail.com,yahoo.com,hotmail.com,outlook.com, Retry_Max_Attempts=3, Retry_Interval_Minutes=15. The Description is the "Note" column of the spec (BRD, Draft...). `Value_Type` is not built (Eid: removed from the task and the spec).
- **Cfg Payment Terms:** 100% Advance (100), 50% Advance / 50% Delivery (50), Net 15 / 30 / 60 / 90 (0, Days 15 / 30 / 60 / 90 taken from the name). Days is empty for the two advance terms (the spec gives no value).
- **Cfg Opportunity Types values:** Tender: PreSales_Notify no, BoM_Creator Pre-Sales, Requires_Contract_Document yes. ITSM: PreSales_Notify yes, BoM_Creator Pre-Sales, Requires_Contract_Document no. Trading: PreSales_Notify no, BoM_Creator Sales, Requires_Contract_Document no. The "no" values are my reading: the spec only names the "yes" cases. `Create_Project` is not built (Eid: deferred).
- **BoM_Creator:** the field was deleted and created again (Eid's permission for this field only), because the first Pick List values had been typed wrongly. The new field has the same API name `BoM_Creator`, the values `Sales` and `Pre-Sales` only, and display value = actual value. The 3 records were set again.
- **Cfg Approval Matrix rows (Draft, from Eid's review):** ITSM Margin Reduction % 0-20 (no approver), ITSM Margin Reduction % 20-100 Sales_Manager, Trading Margin Reduction % 0-20 (no approver), Trading Margin Reduction % 20-100 Sales_Manager, Tender Margin Reduction % 0-100 Managing_Director_GM, (all types) Below Minimum Margin Managing_Director_GM; all Active. An empty Approver_Role means no approval is needed; a row matches when From < value <= To (the row with From 0 also matches 0). The last row has no Opportunity Type, From or To.
- **Hourly_Rate (Cfg Engineer Rates)** = 0 is a Draft placeholder: the real rates come from the client (CQ-17). Flagged here only (Eid), no extra field.
- **Field types** (Percent, Decimal, Integer, Checkbox, Pick List, Auto-Number) were chosen by me: the spec gives no types. Hourly_Rate is Decimal. The primary field of Cfg Markup Rules and Cfg Approval Matrix is an auto-number (`Rule No`), because the spec has no name field for a rule.
- Draft values (40 / 15 markup, GoNoGo weights, Renewal 60, retry interval, free email domains, Hourly_Rate 0) come from the spec and are Draft.
- **Permission fix found while checking:** on Commercial Manager, Cfg Approval Matrix had View, Create, Edit, Delete (Zoho default for a new module); it was set to View only. All other profiles were checked after the last module was added.
- **Permissions side effects (found on the profile pages after the new modules were shared with the profiles):** (a) `Export` (Import/Export) was listed with the new modules on Sales Representative, although it was empty after A-02. It was turned off on the non-Administrator profiles (A-02 rule); all 10 profile pages show Export empty and Mass Delete off. (b) `Assignment Rules & Threshold` (Automation) now lists the new modules on the profile pages (it was empty after A-02). Not changed, see Questions. On Customer Service it lists a wider set of modules (Leads, Contacts, Accounts, Deals & 12 more) than on the other profiles. (c) The new modules were added automatically to Send Email, Mass Email, Delete Email, Mail Merge, Change Owner, Mass Transfer, Share, Lock, Print View and Record's Timeline. Import Records and Mass Update did not change on the read-only profiles (the Cfg modules are not in them); on Managing Director/GM the Import / Mass Update / Tags / Sheet View / Find and Merge lists contain the modules it can edit.
- **Data Sharing (Default Organization Permissions):** Governance Log and all 9 Cfg modules are **Private** (Zoho default for new custom modules). With Private, a user only sees records he owns (or his subordinates own); the Cfg and log records are owned by Ammar / GNetworkx, so non-Administrator users would see none, although their profiles have View. Not changed (the task does not mention Data Sharing for these modules). See Questions.

## Deviations from the task
- None against the task as changed by Eid's review (Value_Type, Create_Project and the PO keys follow his answers).
- Module labels have a space (Zoho does not accept `_` in a module name); the API names match the naming standard.
- Cfg Markup Rules and Cfg Approval Matrix have an auto-number primary field (the spec has no name field for a rule).
- Data Sharing of the new modules is still Private (see Notes and Questions).

## Tests
| Test ID | Result | Note |
|---|---|---|
| A04-T1 | PASS | Config check (Eid: config check is enough): on the Sales Representative profile page every Cfg module, Cfg_Settings included, is View only (no Create, Edit, Delete). Same on the other 8 non-Administrator profiles except Managing Director/GM (View, Create, Edit). No login test: there is no non-Administrator test user. |
| A04-T2 | PASS | All 14 keys of the spec are in Cfg_Settings (read back through MCP). |
| A04-T3 | PASS | Creating a record with an existing Key (`Lead_SLA_Working_Hours`) is refused before saving: "Duplicate values are not allowed. An existing cfg settings with the same Key has been found." No record was created. |

## Questions / blockers
1. After the new modules were shared with the profiles, Zoho listed them under `Assignment Rules & Threshold` (Automation) on the non-Administrator profiles (it was empty after A-02) and under `Export` (which I turned off per your A-02 rule). On Customer Service the Assignment Rules list is wider than on the other profiles (Leads, Contacts, Accounts, Deals & 12 more). Should I turn off `Assignment Rules & Threshold` on the 10 non-Administrator profiles? Also, Change Owner / Mass Transfer / Share now include the new modules: leave as is?
2. Data Sharing: Governance Log and the 9 Cfg modules are Private, so "everyone can read" (A-04) / "users have read" (A-05) is not true in practice: users without ownership see no record, and functions reading `Cfg_Settings` as a normal user could fail. May I set the 10 modules to Public (Read Only)? (Profiles stay View only.)

## Placeholders still open
- Engineer hourly rates: values from the client (CQ-17).
