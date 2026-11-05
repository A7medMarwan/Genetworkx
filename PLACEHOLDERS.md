# Placeholders registry (Eid fills — developers never guess)
| Placeholder | Meaning | Real value / name | Status |
|---|---|---|---|
| `{{CONN_BOOKS}}` | CRM → Books connection link name | `conn_books` (scope ZohoBooks.fullaccess.all, authorized, org-based — MCP 2026-11-05) | **Ready** 2026-11-05 |
| `{{BOOKS_ORG_ID}}` | Zoho Books organization ID | `944873589` | **Ready** 2026-11-05 (Eid) |
| `{{APOLLO_KEY}}` | Apollo.io API key (stored in connection/vault, never in code) | | Not created |
| `{{CONN_CREATOR}}` | CRM → Creator connection (bank guarantees app) | | Not created |
| `{{CONN_CRM}}` | CRM → CRM connection (read users) for shr_gov_log_event Actor | `conn_crm` (scope ZohoCRM.users.READ, authorized, org-based) | **Ready** 2026-11-02 |
