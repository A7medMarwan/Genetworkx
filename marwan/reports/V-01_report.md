# Report — V-01 — Settings + Checklist Templates + Service Contracts
Developer: Marwan · Date: 2026-11-15 · Status: Done (Review) — review fixes 2026-11-15 applied

## Built (app Field Visits `field-visits`)
| Item | Type | Actual link name | Notes |
|---|---|---|---|
| Settings | form | `Settings` | Key (Single Line, mandatory, no duplicates), Value (Single Line, mandatory), Description (Multi Line). Link names as labels: `Key`, `Value`, `Description`. |
| Settings rows | records | | Weekdays_3x_Week = Sun,Tue,Thu · Weekdays_2x_Week = Sun,Wed (Draft) · Weekdays_Weekly = Sun (Draft) · Plan_Generate_Day = 25 (Draft) · Auto_Close_Days = 3 (Draft) · Min_Photos = 2 (BRD US-5.3) · **fix:** Weekdays_Daily = Sun,Mon,Tue,Wed,Thu (Draft) · Geofence_Meters = 200 (Draft) (Eid 2026-11-15). |
| cfg_get | function (Deluge, string cfg_get(string key)) | `cfg_get` | Code: `creator/src/field-visits/cfg_get.dg`. Missing key / empty value → text "ERROR: …", never a default. |
| Checklist_Templates | form + subform Items | `Checklist_Templates` | Template Name (mandatory, no duplicates), Applies To (Visit · Equipment), Active; subform Items: Item, Required, Input Type (Yes-No · Number · Text · Photo), Order, Min, Max. Link names as labels. |
| Templates seeded | records | — | **fix:** "Default (client)" (14 rows, Yes-No, Required) and "Site Health Audit (BRD)" (14 rows, Required; 3 Ambient Temperature = Number, Min / Max empty; 7 UPS Health & Battery Runtime = Number 0 / 100; 14 = Photo) from `creator/CHECKLIST_SEED.md`. Equipment template not created (no rows yet). |
| Service_Contracts | form | `Service_Contracts` | Sections: Contract Info (Agreement No, Account Name, Services Provided, Contract Status, Visit Frequency, Start / End Date, Visit Template → Checklist_Templates — **fix:** renamed to Visit Template / `Visit_Template`, Set Filter (Field Properties › Choices): Applies To is Visit AND Active is true) · Site (Site Address, Site Lat / Lng 6 decimals) · Engineers (Primary Engineer, Secondary Engineer — **Users** fields, both mandatory) · Customer Contact (name, mobile, email) · On-Demand (Prepaid Visits, Allow On Credit) · System Info (CRM Agreement ID mandatory + no duplicates, CRM Account ID). Picklist values = CRM Service_Agreements values. Link names as labels. |

## Deviations from the task
- **Visit Template default = "Default (client)" not set:** the Lookup field has no default-value property (Observed in Field Properties; not in the Creator lookup docs). The only way would be an On Load workflow (not in the task, and it blocks offline use of the form). Proposal: V-03 sync code sets `Visit_Template` = Default (client) when it creates a contract (contracts come from CRM, not typed by hand). Question 1.
- Empty hidden section `Contract_Info` deleted (review fix 2).

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note |
|---|---|---|
| V01-T1 cfg_get("Weekdays_3x_Week") | PASS | Execute in the function editor → `Sun,Tue,Thu` |
| V01-T2 cfg_get("Not_A_Key") | PASS | Execute → "ERROR: Setting 'Not_A_Key' not found in Settings." (no default) |
| V01-T3 Service_Contracts without Secondary Engineer | PASS | Submit refused: "This field is mandatory. Select a value." |
| V01-T4 both templates 14 items, Required = Yes | PASS | Both templates 14 rows, all Required (Marwan 2026-11-15). Visit Template list on a new Service Contract shows only the 2 Visit templates (filter). |

Record IDs: not written down — Claude, please read Settings / Service_Contracts via the Gentworx-creator MCP.

## Questions / blockers
1. Visit Template default: set it in the V-03 sync code (proposal) — OK? (no default property on Creator lookups)
2. Equipment template rows — Eid / Operations.

## Placeholders still open
- none
