# Report — M-05 — BoMs module + subforms + permissions
Developer: Marwan · Date: 2026-11-04 · Status: In Progress · Eid away 2026-11-04: questions collected here

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| Waste % | field (Percent) on Products | `Waste_Percent` | Default 0. |
| Item Type | field (Pick List) on Products | `Item_Type` | Goods · Service, mandatory. |
| Default Billing Type | field (Pick List) on Products | `Default_Billing_Type` | One-time · Recurring, default One-time. |
| Business Line | field (Pick List, Global Set Business_Line) on Products | `Business_Line` | Global Set from A-03. |
| Books ID | field (Single Line 30) on Products | `Books_ID` | RO non-Admin. Filled by Gad in G-02 (Products sync). |
| BoMs | module (custom) | `BoMs` | Singular BoM. |
| BoM No | primary field (Auto-Number BOM-0001) | `Name` | Hidden on create/edit (Zoho). |
| Deal | Lookup → Deals | `Deal` | Mandatory. BoM Info. |
| BoM Type | Pick List | `BoM_Type` | Standard (default) · Supplementary, mandatory. |
| Target Quote | Lookup → Quotes | `Target_Quote` | |
| BoM Status | Pick List | `BoM_Status` | Draft (default) · Pending Approval · Completed · Cancelled. RO non-Admin. **Not mandatory**: Zoho does not allow mandatory + read only together; default Draft fills it on create. |
| Collaborators | Multi-User | `Collaborators` | |
| BoM Owner | standard | `Owner` | Creator owns the BoM. |
| Total Cost | Currency | `Total_Cost` | Totals, RO non-Admin. |
| Notes | Multi-line Small | `BoMs_Notes` | Zoho refused the label "Notes" (system keyword — related list) → closest label used (FIELD_DICTIONARY header rule). |
| Status Reason | Multi-line Small | `Status_Reason` | Notes section. |
| BoM Items | subform | `BoM_Items` | Primary field Product. Fields: `Line_No` (Number, req) · `Product` (Lookup Products, req) · `Qty` (Decimal, req) · `Waste_Percent` (Percent, RO) · `Qty_incl_Waste` (Decimal, RO) · `Selected_Vendor` (Lookup Vendors, RO) · `Vendor_Unit_Price` (Currency, RO) · `Line_Cost` (Currency, RO). |
| LR BoMs TargetQuote | layout rule | `LR BoMs TargetQuote` | BoM Type is Supplementary → show Target Quote. Zoho refuses `_` in layout rule names → spaces. |
| Profile permissions (BoMs) | profiles | — | Pre_Sales_Engineer, Sales_Representative, Sales_Manager: View/Create/Edit. Other 7 non-Admin profiles: View. Delete OFF for every non-Admin profile. |
| Data sharing (BoMs) | org setting | — | Private. |
| Vendor Quotes | subform | `Vendor_Quotes` | Primary field Vendors. Fields: `Line_No` (Number, req) · `Vendors` (Lookup Vendors, req) · `Unit_Price` (Currency, req) · `Vendor_Notes` (Single Line 255). |

## Deviations from the task
- `BoM_Status` not mandatory (Zoho: mandatory and read only cannot be combined); default Draft.
- Zoho default fields `Currency` and `Exchange_Rate` cannot be removed (multi-currency org + Currency field Total_Cost). Email / Secondary Email / Email Opt Out → Unused (not deleted).
- Notes field API name `BoMs_Notes` (label "Notes" refused by Zoho).
- Vendor_Quotes: `Vendors` instead of Vendor (name reserved by Zoho), `Vendor_Notes` instead of Notes.
- Zoho requires a primary field per subform: Product (BoM Items), Vendors (Vendor Quotes).

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| M05-T1 | NOT RUN | |
| M05-T2 | NOT RUN | |
| M05-T3 | NOT RUN | |

## Questions / blockers
- (none yet)

## Placeholders still open
- (none)
