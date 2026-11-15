# Report — V-01 — Settings + Checklist Templates + Service Contracts
Developer: Marwan · Date: 2026-11-15 · Status: Partial (Review) — template items wait for the client (Eid)

## Built (app Field Visits `field-visits`)
| Item | Type | Actual link name | Notes |
|---|---|---|---|
| Settings | form | `Settings` | Key (Single Line, mandatory, no duplicates), Value (Single Line, mandatory), Description (Multi Line). Link names as labels: `Key`, `Value`, `Description`. |
| Settings rows | records | | Weekdays_3x_Week = Sun,Tue,Thu · Weekdays_2x_Week = Sun,Wed (Draft) · Weekdays_Weekly = Sun (Draft) · Plan_Generate_Day = 25 (Draft) · Auto_Close_Days = 3 (Draft) · Min_Photos = 2 (BRD US-5.3). `Geofence_Meters` not added (value from Eid). |
| cfg_get | function (Deluge, string cfg_get(string key)) | `cfg_get` | Code: `creator/src/field-visits/cfg_get.dg`. Missing key / empty value → text "ERROR: …", never a default. |
| Checklist_Templates | form + subform Items | `Checklist_Templates` | Template Name (mandatory, no duplicates), Applies To (Visit · Equipment), Active; subform Items: Item, Required, Input Type (Yes-No · Number · Text · Photo), Order, Min, Max. Link names as labels. |
| Templates seeded | records | — | **Not seeded** — items come from the client via Eid (see Deviations). |
| Service_Contracts | form | `Service_Contracts` | Sections: Contract Info (Agreement No, Account Name, Services Provided, Contract Status, Visit Frequency, Start / End Date, Visit Template → Checklist_Templates) · Site (Site Address, Site Lat / Lng 6 decimals) · Engineers (Primary Engineer, Secondary Engineer — **Users** fields, both mandatory) · Customer Contact (name, mobile, email) · On-Demand (Prepaid Visits, Allow On Credit) · System Info (CRM Agreement ID mandatory + no duplicates, CRM Account ID). Picklist values = CRM Service_Agreements values. Link names as labels. |

## Deviations from the task
- Templates **Default (client)** and **Site Health Audit (BRD)** are not seeded: the source files (client sheet "Visit Plan Checklist", BRD US-5.3) are not in the repo. Eid 2026-11-15 (via Marwan): Eid adds the items later when he gets them from the client. Equipment template also empty (rows from Eid / Operations).
- Visit Template default = "Default (client)" not set yet (the record does not exist).

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note |
|---|---|---|
| V01-T1 cfg_get("Weekdays_3x_Week") | PASS | Execute in the function editor → `Sun,Tue,Thu` |
| V01-T2 cfg_get("Not_A_Key") | PASS | Execute → "ERROR: Setting 'Not_A_Key' not found in Settings." (no default) |
| V01-T3 Service_Contracts without Secondary Engineer | PASS | Submit refused: "This field is mandatory. Select a value." |
| V01-T4 both templates 14 items, Required = Yes | NOT RUN | items wait for the client (Deviations) |

Record IDs: not written down — Claude, please read Settings / Service_Contracts via the Gentworx-creator MCP.

## Questions / blockers
1. Template items (14 client + 14 BRD) + Equipment rows — Eid, from the client. Then V01-T4 and the Visit Template default.
2. **Geofence_Meters** value (V-00 = GO) — Eid.
3. Visit_Frequency has **Daily**, but the task has no `Weekdays_Daily` key — V-04 needs a rule for Daily (every working day?). Not added.

## Placeholders still open
- none
