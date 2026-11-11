# Report — A-02 follow-up — Import OFF on every non-Admin profile
Developer: Ammar · Date: 2026-11-10 · Status: Done as reported by Ammar for the 10 custom profiles (read back by Claude via MCP still to do); Administrator and Standard not changed

Source: `ammar/reviews/A-02_import-decision-2026-11-10.md` (Eid 2026-11-10 11:07): Import OFF on the 10 custom profiles, all modules (Import skips validation rules and layout rules, Observed in A-09); no user gets the built-in Standard profile (Zoho locks it). Nothing else was changed (Export, Mass Update, Mass Delete, Change Owner and every other permission stay as they were).

## Built
| Item | Type | Actual name | Notes |
|---|---|---|---|
| Import OFF | Profile permission (Setup › Users and Control › Security Control › Profiles › Import/Export) | the "Import Records" toggle of the profile | Turned OFF on the 10 custom profiles (table below). On the page it is one toggle with a module drop-down: Sales Representative showed "Leads, Contacts, Accounts, Deals & 13 more" (17 modules) before the change. |

## Profiles (12 in the org)
| Profile | Import before | Import after | Export (from the previous follow-up) |
|---|---|---|---|
| Sales Representative | ON (17 modules: Leads, Contacts, Accounts, Deals + 13) | OFF | OFF |
| Managing Director/GM | ON | OFF (as reported by Ammar) | OFF |
| Commercial Manager | ON | OFF (as reported by Ammar) | OFF |
| Sales Manager | ON | OFF (as reported by Ammar) | OFF |
| Pre-Sales Engineer | ON | OFF (as reported by Ammar) | OFF |
| Operations Manager | ON | OFF (as reported by Ammar) | OFF |
| Field Technical Engineer | ON | OFF (as reported by Ammar) | OFF |
| Accountant | ON | OFF (as reported by Ammar) | OFF |
| Procurement | ON | OFF (as reported by Ammar) | OFF |
| Customer Service | ON | OFF (as reported by Ammar) | OFF |
| Standard | not changed (Zoho locks it: "This permission cannot be modified for this profile") | not changed | ON for 27 modules, locked |
| Administrator | not touched | not touched | not touched |

The module counts of the other 9 profiles before the change were not written down this time (the previous report noted 13–14 modules each, e.g. Leads, Contacts, Accounts, Deals).

## Deviations from the task
(none)

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note |
|---|---|---|
| Import toggle OFF on the 10 custom profiles | PASS (as reported by Ammar 2026-11-10; screenshot of Sales Representative before the change only) | |
| Read back of each profile after a reload | NOT RUN | to be done by Claude via MCP (check-in) |
| Export, Mass Update, Change Owner and the other permissions unchanged | PASS | not touched (Sales Representative page before: Export OFF, Mass Update ON, Mass Delete OFF, Change Owner ON) |

## Questions / blockers
1. **Standard profile:** Import and Export stay ON and locked. Per the decision no user may have Standard: which users have it today? (The 4 active users are Administrator; to be checked by Eid.)
2. **Mass Update and Change Owner** are ON on the Sales Representative profile (Mass Update on 17 modules). Not part of this follow-up; tell me if Eid wants them closed too.

## Placeholders still open
- (none)
