# Placeholders registry (Eid fills — developers never guess)
| Placeholder | Meaning | Real value / name | Status |
|---|---|---|---|
| `{{CONN_BOOKS}}` | CRM → Books connection link name | `conn_books` (scope ZohoBooks.fullaccess.all, authorized, org-based — MCP 2026-11-05) | **Ready** 2026-11-05 |
| `{{BOOKS_ORG_ID}}` | Zoho Books organization ID | `944873589` | **Ready** 2026-11-05 (Eid) |
| `{{APOLLO_KEY}}` | Apollo.io API key (stored in connection/vault, never in code) | | Not created |
| `{{CONN_CREATOR}}` | **conn_creator** (CRM → Creator, created by Eid 2026-11-15, authenticated — Observed via MCP) |
| `{{CONN_CRM_FROM_CREATOR}}` | **crm_conn** (Creator → CRM, created by Eid 2026-11-15 — Not Verified) |
| `{{CONN_CRM}}` | CRM → CRM connection (read users) for shr_gov_log_event Actor | `conn_crm` (scope ZohoCRM.users.READ, authorized, org-based) | **Ready** 2026-11-02 |
| `{{CONN_CRM_APIKEY}}` | Creator custom-service connection holding the CRM functions API key (V-05) | Eid | `crm-agr_check_dispatch` (service `crm_fn_apikey`) — created by Eid 2026-11-16 14:26; used for **both** agr_check_dispatch and agr_consume_visit (same key — Eid 14:28) |
| `{{CONN_CRM_OAUTH_USERS}}` | Creator connection to CRM with users read (V-05 override user lookup) | Eid | `zoho_oauth_connection` — created + tested by Eid 2026-11-18 |
