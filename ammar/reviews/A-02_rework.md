# A-02 — Rework (review 2026-11-02, Eid + Claude)
Built items verified in the org (11 roles + hierarchy, 10 profiles, export + mass delete off, Private sharing).
T1 + T2 run by Eid with Ammar on 2026-11-02 → **PASS** (Lead `TEST A02 Lead` owned by Marwan: hidden from Sales Representative, visible to Sales Manager).

## New requirement (Eid)
| # | Fix | Detail |
|---|---|---|
| 1 | Delete permission | Turn **Delete OFF** on all 10 non-Administrator profiles, **every module** (Leads, Contacts, Accounts, Deals, Tasks, Meetings, Calls, Products, Quotes, Sales Orders, Purchase Orders, Vendors, Invoices, Price Books, Cases, Solutions, Campaigns… and every custom module created later). Administrator keeps Delete. |
| 3 | Export Reports / Dashboards | Turn **Export Reports** and **Export Dashboards** OFF on all 10 non-Administrator profiles (Eid). |
| 2 | Report | Update `A-02_report.md`: T1, T2 = PASS (run with Eid), T4 = your result, list of modules where Delete was turned off, and Export Reports / Dashboards off. |

Note for later tasks: every new custom module (A-04, A-05, M-05, G-07…) must also get Delete OFF for non-Administrator profiles.
