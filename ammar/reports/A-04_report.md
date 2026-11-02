# Report — A-04 — Config modules
Developer: Ammar · Date: 2026-11-02 · Status: Partial

## Built
All modules are Organization modules, shared with Administrator + the 10 role profiles (not Standard). Labels have a space (`Cfg Settings`), because Zoho does not accept an underscore in a module name; the API names are `Cfg_...` as in the naming standard. Zoho default fields (Email, Secondary Email, Email Opt Out, Currency, Exchange Rate, Connected To) were removed from the layouts ("No extra fields"); they are in Unused Items, not deleted. Owner, Created By, Modified By are system fields.

| Item | Type | Actual API name | Fields (label → API name, type) | Records |
|---|---|---|---|---|
| Cfg Settings | Module | Cfg_Settings (id 7668347000000747500) | Key → Name (text, unique); Value → Value (text); Description → Description (multi-line) | 12 (see Notes) |
| Cfg Payment Terms | Module | Cfg_Payment_Terms (id 7668347000000760335) | Name → Name; Advance Percent → Advance_Percent (percent); Days → Days (integer) | 6 |
| Cfg Cost Types | Module | Cfg_Cost_Types (id 7668347000000764159) | Name → Name | 4 |
| Cfg GoNoGo Criteria | Module | Cfg_GoNoGo_Criteria | Criterion → Name; Weight Percent → Weight_Percent (percent) | 4 (25 each) |
| Cfg Zones | Module | Cfg_Zones (id 7668347000000774683) | Zone → Name; Zone Team Leader → Zone_Team_Leader (User) | 0 (the spec gives no zones) |
| Cfg Engineer Rates | Module | Cfg_Engineer_Rates (id 7668347000000777448) | Level → Name; Hourly Rate → Hourly_Rate (decimal) | 3 (Junior, Senior, Expert; Hourly_Rate = 0 placeholder) |
| Cfg Opportunity Types | Module | Cfg_Opportunity_Types (id 7668347000000780218) | Type → Name; PreSales_Notify (checkbox); BoM_Creator (Pick List: Sales, Pre-Sales); Requires_Contract_Document (checkbox) | 3 (Tender, ITSM, Trading) |
| Cfg Markup Rules | Module | Cfg_Markup_Rules | Rule No → Name (auto-number); Business Line → Business_Line (Global Set Business_Line); Opportunity Type → Opportunity_Type (Global Set Opportunity_Type); Default Markup Percent → Default_Markup_Percent (percent); Minimum Margin Percent → Minimum_Margin_Percent (percent) | 9 (3 Business Lines x 3 Opportunity Types, 40 / 15) |

Notes:
- **Cfg Settings records (12):** Lead_SLA_Working_Hours=4, Stagnation_No_Activity_Days=7, Stagnation_Days=30, Renewal_Days_Before_End=60, Bid_Bond_Percent=2, Performance_Bond_Percent=5, Performance_Bond_Days=10, Tender_Margin_Hurdle_Percent=15, GoNoGo_Pass_Score=70, Free_Email_Domains=gmail.com,yahoo.com,hotmail.com,outlook.com, Retry_Max_Attempts=3, Retry_Interval_Minutes=15. The Description is the "Note" column of the spec (BRD, Draft...).
- **Cfg Payment Terms:** 100% Advance (100), 50% Advance / 50% Delivery (50), Net 15 / 30 / 60 / 90 (0, Days 15 / 30 / 60 / 90 taken from the name). Days is empty for the two advance terms (the spec gives no value).
- **Cfg Opportunity Types values:** Tender: PreSales_Notify no, BoM_Creator Pre-Sales, Requires_Contract_Document yes. ITSM: PreSales_Notify yes, BoM_Creator Pre-Sales, Requires_Contract_Document no. Trading: PreSales_Notify no, BoM_Creator Sales, Requires_Contract_Document no. The "no" values are my reading: the spec only names the "yes" cases.
- **BoM_Creator Pick List:** I first typed the values wrongly (`ITSM=Pre-Sales`, `Trading=Sales`, `Tender=Pre-Sales`) and then renamed them. The display values and the records are correct (`Sales`, `Pre-Sales`), but Zoho keeps the old text as the internal `actual_value` of the two kept values, and `Tender=Pre-Sales` remains as an unused value. Not rebuilt because the no-delete rule applies (see Questions).
- **Field types** (Percent, Decimal, Integer, Checkbox, Pick List, Auto-Number) were chosen by me: the spec gives no types. Hourly_Rate is Decimal.
- **Primary field of Cfg Markup Rules** is an auto-number (`Rule No`), because the spec has no name field for a rule.
- Draft values (40 / 15 markup, GoNoGo weights, Renewal 60, retry interval, free email domains, Hourly_Rate 0) come from the spec and are Draft.

## Deviations from the task
- **Not built yet:** Cfg_Approval_Matrix (the Draft rows in the spec are ambiguous, see Questions).
- **Not built yet:** `Value_Type` in Cfg_Settings (the task asks for it, but the spec gives no type or values; the spec column is called `Type`).
- **Not created yet:** the two Cfg_Settings keys for `PO_Amount_Tolerance_Type / Value = Amount / 0` (one key or two?).
- **Not built:** `Create_Project` in Cfg_Opportunity_Types (marked "deferred" in the spec, no type given).
- **Not done yet: permissions.** "Only System Admin + GM can edit Cfg_ modules; everyone can read" is not set on the profiles yet. Delete must also be off for non-Administrator profiles (Eid's rule for new modules).
- Hourly_Rate "flagged Draft": there is no Draft field and no extra fields are allowed, so the placeholders are not flagged in the data (only in this report).

## Tests
| Test ID | Result | Note |
|---|---|---|
| A04-T1 | NOT RUN | Permissions are not set yet; no non-Administrator test user. |
| A04-T2 | FAIL | 12 keys exist; missing: the PO_Amount_Tolerance key(s) and Value_Type (open questions). |
| A04-T3 | NOT RUN | Key has "Do not allow duplicate values" turned on (Zoho shows `(Unique)`); a duplicate was not tried. |

## Questions / blockers
1. `Cfg_Settings.Value_Type`: the task requires it but the spec has no type or values (the spec column is called `Type`). Which values should the Pick List have (e.g. Number / Percent / Text / Boolean), and which value for each of the keys?
2. `PO_Amount_Tolerance_Type / Value = Amount / 0`: two keys (`PO_Amount_Tolerance_Type` = Amount and `PO_Amount_Tolerance_Value` = 0) or one?
3. `Cfg_Engineer_Rates`: "Hourly_Rate = 0 flagged Draft" — there is no Draft field and no extra field is allowed. May I flag it in a Description field, or only in the report?
4. `Cfg_Opportunity_Types.Create_Project` is marked "deferred": skip it or build it (type: Checkbox?)?
5. `Cfg_Approval_Matrix`: the Draft rows ("<=20% margin reduction -> no approval; >20% -> Sales Manager; Tender any discount -> GM; below Minimum Margin -> GM") need From_Percent / To_Percent / Opportunity_Type / Approver_Role per row. Please give the 4 rows (or confirm my proposal), and say whether Approver_Role stores the role name (my proposal, single line) or the role id.
6. `Cfg_Opportunity_Types.BoM_Creator`: the internal `actual_value` of the Pick List values still holds the wrong first text (see Notes). Is this acceptable, or may I delete and recreate the field?

## Placeholders still open
- Engineer hourly rates: values from the client (CQ-17).
