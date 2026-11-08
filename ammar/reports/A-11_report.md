# Report — A-11 — Leads: fields, statuses, questionnaire, dedup
Developer: Ammar · Date: 2026-11-08 · Status: Partial (built and tested; A11-T1/T2/T3 PASS; open: the follow-up Task has **no Due Date** — Question 1; Accounts domain check not testable — Question 11; Read Only as non-Admin NOT RUN — Question 13)

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| Lead Source | Standard pick list, **Local** | `Lead_Source` | Values in order: LinkedIn, Apollo.io, Existing Data, Social Media, Website Form, WhatsApp, Exhibition, Phone, Referral, Partner. Required. **Not linked to Global Set `Lead_Source`** — see Deviations 1. |
| Lead Status | Standard pick list, **Local**, record categories ON | `Lead_Status` | Values in order: New, No Answer, Busy, Callback Requested, Not Interested, Qualified, Non-Qualified, Converted, SLA Breached - Pending Reallocation. Required. Categories: Open = New, No Answer, Busy, Callback Requested, SLA Breached - Pending Reallocation · Qualified = Qualified, Converted · Not Qualified = Not Interested · Junk = Non-Qualified. See Deviations 2–4. |
| Corporate Email | Label change | `Email` | Standard Email, label "Corporate Email". |
| Business Line | Pick list, linked to Global Set `Business_Line` | `Business_Line` | Required (confirmed by Ammar: Global Set). |
| Opportunity Type | Pick list, linked to Global Set `Opportunity_Type` | `Opportunity_Type` | Not required (confirmed by Ammar: Global Set). |
| Budget Bracket | Pick list (Local) | `Budget_Bracket` | < 100K EGP · 100K–500K EGP · 500K–1M EGP · > 1M EGP. Section Qualification (BANT). |
| Decision Maker | Single Line (120) | `Decision_Maker` | BANT. |
| Pain Point | Multi Line (Small) | `Pain_Point` | BANT. |
| Expected Timeline | Pick list (Local) | `Expected_Timeline` | < 1 month · 1–3 months · 3–6 months · > 6 months. BANT. |
| Competitor Info | Multi Line (Small) | `Competitor_Info` | BANT. |
| Non-Qualified Reason | Pick list (Local) | `Non_Qualified_Reason` | No Budget · No Need · No Authority · Bad Timing · Competitor · Not Reachable · Duplicate. BANT. |
| Sector | Label change + pick list | `Industry` | Label "Sector"; values: Telecom, Banking & Finance, Healthcare, Oil & Gas, Government, Manufacturing, Education. Section Company Profile. |
| Customer Type | Pick list (Local) | `Customer_Type` | Private · Government · Multinational. |
| Number of Users | Number | `Number_of_Users` | Section Company Profile. |
| Company Domain | Single Line (100) | `Company_Domain` | Section Company Profile. |
| Assigned At | Date/Time | `Assigned_At` | System Info; Read Only for the non-Administrator profiles, Administrator Read and Write. |
| SLA Due At | Date/Time | `SLA_Due_At` | Same. |
| Apollo Contact ID | Single Line (50) | `Apollo_Contact_ID` | Same. |
| Layout sections | Layout (Standard) | n/a | Lead Information · Qualification (BANT) · Company Profile · System Info. Zoho's own Address Information and Description Information stay between Company Profile and System Info. |
| Layout Rule | Layout rule | `Leads NonQualified Reason` (Zoho removed the underscores) | Lead Status IS Non-Qualified → Show Fields + Set Mandatory Fields on Non-Qualified Reason. |
| Normalise Mobile | Function (Automation, Int `lead_id`) | `ld_normalize_phone` | `shr_e164(Mobile, "+20")`, update only when the value changed (loop guard). Code in `src/deluge/ld_normalize_phone.dg`. |
| Normalise trigger | Workflow rule (Leads) | `WF_Leads_CreateEdit_NormalizePhone` | Create or Edit, executes whenever, Mobile is not empty → `ld_normalize_phone`. |
| Dedup | Function (Automation, Int `lead_id`) | `ld_dedup` | Order Email (lower case) → Mobile (E.164 and as typed) → domain (email domain or Company_Domain, free domains from `Cfg_Settings` key `Free_Email_Domains` skipped). Email + Mobile in Leads and Contacts; domain in Leads (Company_Domain) and Accounts (Website). First match wins. On match: Note on the existing record, Task for its owner (no Due Date, Question 1), the new lead → Non-Qualified / Duplicate / Owner = existing owner, `shr_gov_log_event` (event `Lead_Duplicate`). Code in `src/deluge/ld_dedup.dg`. |
| Dedup trigger | Workflow rule (Leads) | `WF_Leads_Create_Dedup` | Create only, all leads → `ld_dedup`. |
| Help text (tooltips, Info Icon) | Field property "Show Tooltip" | n/a | Corporate Email: "Used to detect duplicate inquiries." · Mobile: "Saved as +20… (E.164). Used to detect duplicate inquiries." · Company Domain: "Lower-case, no www. Used to detect duplicate inquiries." · Non-Qualified Reason: "Required when Lead Status is Non-Qualified. "Duplicate" is set automatically." (UX_LAYOUT_STANDARD §2: tooltip on every field that has a rule). |
| Tab order | Section property | n/a | Lead Information and Qualification (BANT): Tab Order = Top to Bottom, so the tab follows the FIELD_DICTIONARY order (left column first); the default "Left to Right" jumped between the columns. Checked by Ammar on Create Lead. |
| Removed default blueprint | Blueprint deleted | "Lead nurturing process" (Leads, field Lead Status) | Was OFF, never modified; Zoho refused to remove old Lead Status values while it used them. **Deleted with Eid's OK (2026-11-08).** |

`Customer_Size` not built (FIELD_DICTIONARY: Number of Users covers it — Eid).

## Not done (and why)
| Item | Why not |
|---|---|
| Due Date of the follow-up Task | "due = next working day" (task Clarifications): no shared function gives a next working day — `shr_bh_add_hours` adds working **hours** — and I will not invent a number of hours. Question 1. |
| Mobile compared with Accounts, domain compared with Contacts | The sources do not say which field (Accounts have Phone, no Mobile). Question 4. |
| System Info collapsed by default (UX standard "collapsed where possible") | Not possible here: the section menu has only Section Layout, Tab Order and Delete (Observed). Question 12. |
| Read Only on the 3 system fields tested as a non-Admin user | Needs a non-Admin session (role/profile change by Eid). Question 13. |

## Deviations from the task
1. **Lead Source and Lead Status are Local, not linked to the Global Sets** (task: "link to GS only if Zoho allows — report"). Zoho allows it, but the link screen says: *"All the unmapped local values will get deleted permanently"* (the field still held Zoho's old values). I did not link. "Convert to Global Set" was not used either (it would create a duplicate set next to `Lead_Source` / `Lead_Status`).
2. **Blueprint "Lead nurturing process" deleted** (see Built) — outside the task list, done on Eid's confirmation.
3. **Record category "Qualified" added** (Eid): Zoho's categories were Open / Junk / Not Qualified only. Categories kept ON (Eid); Zoho's mandatory default value was renamed instead of deleted.
4. **Category of each value is my choice, the task gives none:** Converted → Qualified, Not Interested → Not Qualified, Non-Qualified → Junk, the rest Open (Question 3).
5. Zoho's standard Lead fields not in FIELD_DICTIONARY (Title, Phone, Fax, Website, Rating, Annual Revenue, No. of Employees, Skype ID, Secondary Email, Twitter, Email Opt Out, Exchange Rate, Currency, …) stay in the layout; not removed (rules 9 and 11).
6. **`ld_dedup` does not match a Lead that is itself a duplicate** (Lead_Status = Non-Qualified and Non_Qualified_Reason = Duplicate), besides Converted leads. Reason (Observed in test): without it, the third inquiry attached its Note and Task to the second inquiry (a duplicate lead) instead of the original Contact. The task text says only "not Converted".
7. **Event name `Lead_Duplicate`** for `shr_gov_log_event` is mine; the task gives none (Question 9).

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| A11-T1 (lead with email of an existing Contact) | PASS | `TEST_A11_2` (ali.test@example.com) → Non-Qualified / Duplicate; Note "Duplicate inquiry via Apollo.io on 2026-11-08: TEST_A11_2, ali.test@example.com," on Contact `TEST_A10_1`; `TEST_A10_1` Open Activities = 1 (the Task's subject was not read); Governance_Log `Lead_Duplicate` (before New, after Non-Qualified / Duplicate, `Duplicate_Of` Contacts …108239 by Email). The Owner change is Not Verified: the new lead and the Contact have the same owner. |
| A11-T2 (gmail.com, domain dedup skipped) | PASS | `TEST_A11_3` (first.a11@gmail.com) and `TEST_A11_4` (second.a11@gmail.com): both stay New |
| Domain match (not a free domain) | PASS | `TEST_A11_5` / `TEST_A11_6` (Company Domain acmea11.com, p1/p2@acmea11.com): `TEST_A11_6` → Non-Qualified. The Governance_Log text "matched by Domain" and the Note on `TEST_A11_5` were not read (Not Verified) |
| A11-T3 (import 3 leads incl. 1 duplicate) | PASS | `TEST_A11_L1`, `L3` New; `TEST_A11_L2` (ali.test@example.com) → Non-Qualified / Duplicate. Import with "Trigger configured automations…" ticked. Earlier batches: `K1` New, `K2` → Contact `TEST_A10_1` by Email, `K3` → Lead `TEST_A11_J1` by Mobile (all as expected after fix 6) |
| Match by Mobile | PASS | `TEST_A11_J3` → Lead `TEST_A11_I3` (Log: matched by Mobile); `K3` → `TEST_A11_J1` |
| Duplicates chain onto the original (fix 6) | PASS | `K2` Log: Contacts …108239 (TEST_A10_1) by Email, not a duplicate lead |
| Import without "Trigger configured automations…" ticked | Observed | `TEST_A11_I1` kept Mobile `01011111111` (not normalised) and no dedup ran: unticked import skips the workflows (Question 8) |
| Layout Rule: Lead Status = Non-Qualified | PASS | Create Lead: Non-Qualified Reason appears with the Required mark |
| Layout Rule: other status | PASS | Not Interested: the field is hidden |
| Lead Source / Lead Status values | PASS | Create Lead drop-downs show the values in order; the status bar on the record shows the 9 statuses |
| Mobile normalised to E.164 | PASS | `TEST_A11_1`: `01001234567` → `+201001234567`; also `J1`, `J3` after import (ticked) |
| Mobile normalised on Edit | PASS | `TEST_A11_1`: Mobile changed to `01023456789` → `+201023456789` after save |
| Read Only on the 3 system fields for a non-Admin user | NOT RUN | permissions set (Set Permission dialog), not tested as a non-Admin |
| API names of all the new fields | PASS | read back from Developer Space › API names (all as in FIELD_DICTIONARY) |
| Domain match against Accounts (Website) | NOT RUN | The Accounts layout (A-08) has **no Website field**, so no Account can get a Website from the UI (`TEST_A11_ACC` and `TEST_A11_8` test: no match, invalid test). `Website:contains:` not tested. Question 11 |
| Task + Note on a Lead target | PASS | `TEST_A11_7` (Mobile = `TEST_A11_K1`) → Non-Qualified / Duplicate; `TEST_A11_K1`: Notes 1, Open Tasks 1 "Follow up duplicate inquiry" (owner Ammar Esmail, Not Started, Normal). **The first version (`Who_Id` = lead id) created no Task on `TEST_A11_I3`** (Observed); changed to `What_Id` + `$se_module` for Leads / Accounts, `Who_Id` stays for Contacts |
| Observed, not explained | — | `TEST_A11_J1` (Mobile `01011111111` = `TEST_A11_I1`) stayed New in its batch although `J3` and later `K3` were handled; not repeated |

Test records left in the org (not deleted): `TEST_A11_1`, `TEST_A11_2` … `TEST_A11_6`, `TEST_A11_I1`–`I3`, `TEST_A11_J1`–`J3`, `TEST_A11_K1`–`K3`, `TEST_A11_L1`–`L3`, with their Notes, Tasks and Governance_Log rows.

## Questions / blockers
1. **"Next working day" for the follow-up Task** (the Task has no Due Date now): how should it be calculated? (a) `shr_bh_add_hours` with a number of hours that Eid gives and that goes into `Cfg_Settings`, or (b) another rule.
2. **Global Set link** for Lead Source / Lead Status (Deviations 1): keep Local, or link and accept that Zoho deletes the old values permanently?
3. **Record categories** (Deviations 3–4): confirm Qualified = Converted + Qualified, Not Qualified = Not Interested, Junk = Non-Qualified.
4. **`ld_dedup` matching, not clear in the sources:** which Account field is compared with the lead's Mobile (Accounts have only Phone)? Which Contact field is compared with the domain? Now built: Email + Mobile → Leads, Contacts; domain → Leads (Company_Domain), Accounts (Website).
5. **Not Verified:** that Zoho's search on Email ignores upper/lower case inside `ld_dedup` (all tests used the same case; on Contacts the native unique setting covers it).
6. **Country code:** `"+20"` is passed in the code as written in the task; no `Cfg_Settings` key exists (same as A-08 / A-10).
7. **Zoho's default Lead fields** stay in the layout (Deviations 5). Remove or keep?
8. **Import and the dedup:** an import without the option "Trigger configured automations and processes for new and updated records" skips `ld_dedup` and the Mobile normalisation (Observed). Who ticks it, or should there be another guard (task: "used by manual create, import, web form and API")?
9. **Event name** `Lead_Duplicate` in the Governance Log (Deviations 7): confirm or give the right name.
10. **Duplicate leads as match targets** (Deviations 6): confirm that a lead already marked Non-Qualified / Duplicate is not a match target.
11. **Website on Accounts:** the task compares the lead's domain with the Account Website, but the Accounts layout (A-08, FIELD_DICTIONARY §4) has no Website field, so that check cannot match anything entered through the UI (it can through API / import). Add Website to Accounts (an A-08 change), or leave the Accounts domain check out?
12. **System Info collapsed by default:** the layout editor has no such option (section menu: Section Layout, Tab Order, Delete). Leave it expanded?
13. **Read Only test as a non-Admin user** (Assigned At, SLA Due At, Apollo Contact ID): needs Eid to change a role/profile temporarily (same as A-15). When?

## Placeholders still open
- (none)
