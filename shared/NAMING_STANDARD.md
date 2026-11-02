# Naming Standard (mandatory)

## Modules (custom)
- Business modules: plural Title_Case API names — `BoMs`, `Tenders`, `Service_Agreements`, `Account_Change_Requests`, `Credit_Override_Requests`, `Sales_Targets`.
- Config modules: prefix `Cfg_` — `Cfg_Approval_Matrix`, `Cfg_Payment_Terms`, `Cfg_Markup_Rules`, `Cfg_Cost_Types`, `Cfg_Engineer_Rates`, `Cfg_Opportunity_Types`, `Cfg_GoNoGo_Criteria`, `Cfg_Zones`, `Cfg_Settings`.
- System modules: `Governance_Log`, `Integration_Log`.
- Standard modules are used as-is: Leads, Accounts, Contacts, Deals, Products, Vendors, Quotes, Sales_Orders, Purchase_Orders, Meetings, Calls, Tasks.

## Fields
- API name = label words joined by `_`, Title_Case: `Account_Type`, `Tax_Card_Number`, `Solution_Phase`.
- Booleans start with `Is_` / `Has_` / `Requires_`: `Is_Renewal`, `Requires_E_Invoice`.
- Dates end with `_At` (datetime) or `_Date` (date): `Assigned_At`, `Start_Date`.
- IDs of other systems: `Books_ID`, `Creator_Bid_Bond_ID`, `Apollo_Contact_ID` (single-line text, never number).
- **If CRM generates a different API name than the one in your task, keep CRM's and report the actual name.** Never rename silently.

## Functions (Deluge)
- Prefix by area: `shr_` shared, `ld_` leads, `acc_` accounts, `dl_` deals, `bom_`, `qte_`, `ord_` (SO/PO), `tnd_` tenders, `agr_` agreements, `kpi_`.
- Verb first: `bom_calculate`, `qte_create_from_boms`, `ord_create_sales_order`.
- One function = one job. Buttons, blueprints and workflows call the same function (no copy-paste logic).

## Workflows / Blueprints / Buttons
- Workflow: `WF_<Module>_<Trigger>_<Purpose>` e.g. `WF_Leads_DateSLA_Reclaim`.
- Blueprint: `BP_<Module>_<Field>` e.g. `BP_BoMs_Status`.
- Button: `BTN_<Module>_<Action>` e.g. `BTN_Deals_ReadyForQuotation`.

## Connections & secrets
- Never type a connection name, org ID or key. Use the placeholder from your task (`{{CONN_BOOKS}}`, `{{BOOKS_ORG_ID}}`) and report it. Eid creates the real ones.

## Picklist values
- Use exactly the values written in the task (client values). Do not add "Other" or reorder unless told.
- Shared picklists are Zoho **Global Sets** (Setup › Customization › Modules and Fields › Global Sets). API name = the name in A-03 (e.g. `Business_Line`). The automatic `-None-` option is expected.
