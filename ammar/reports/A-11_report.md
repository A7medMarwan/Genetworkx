# Report — A-11 — Leads: fields, statuses, questionnaire, dedup
Developer: Ammar · Date: 2026-11-08 · Status: Partial (structure built and tested; `ld_dedup`, its workflow and A11-T1/T2/T3 NOT built / NOT RUN — see "Not done")

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| Lead Source | Standard pick list, **Local** | `Lead_Source` | Values in order: LinkedIn, Apollo.io, Existing Data, Social Media, Website Form, WhatsApp, Exhibition, Phone, Referral, Partner. Required. **Not linked to Global Set `Lead_Source`** — see Deviations 1. |
| Lead Status | Standard pick list, **Local**, record categories ON | `Lead_Status` | Values in order: New, No Answer, Busy, Callback Requested, Not Interested, Qualified, Non-Qualified, Converted, SLA Breached - Pending Reallocation. Required. Categories: Open = New, No Answer, Busy, Callback Requested, SLA Breached - Pending Reallocation · Qualified = Qualified, Converted · Not Qualified = Not Interested · Junk = Non-Qualified. See Deviations 2–4. |
| Corporate Email | Label change | `Email` | Standard Email, label "Corporate Email". |
| Business Line | Pick list, linked to Global Set `Business_Line` | `Business_Line` | Required. Linked to the Global Set (confirmed by Ammar). |
| Opportunity Type | Pick list, linked to Global Set `Opportunity_Type` | `Opportunity_Type` | Not required. Linked to the Global Set (confirmed by Ammar). |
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
| Removed default blueprint | Blueprint deleted | "Lead nurturing process" (Leads, field Lead Status) | Was OFF, never modified; Zoho refused to remove old Lead Status values while it used them. **Deleted with Eid's OK (2026-11-08).** |

`Customer_Size` not built (FIELD_DICTIONARY: Number of Users covers it — Eid).

## Not done (and why)
| Item | Why not yet |
|---|---|
| Function `ld_dedup(lead_id)` | Waiting for an answer on the follow-up Task due date: "due = next working day" (task Clarifications). No shared function gives "next working day" — `shr_bh_add_hours` adds working **hours** — and I will not invent a number of hours. Question 1. |
| Workflow on Lead Create → `ld_dedup` | Needs the function first. |
| Note + Task on the existing record, Lead → Non-Qualified / Duplicate / Owner = existing owner, `shr_gov_log_event` | Part of `ld_dedup`. |
| Help-text (tooltip) on fields that have a rule (UX_LAYOUT_STANDARD §2) | Not added yet. |
| Collapse System Info by default (UX standard "collapsed where possible") | Not checked in the section properties yet. |
| A11-T1, A11-T2, A11-T3 | Need `ld_dedup` and its workflow. |

## Deviations from the task
1. **Lead Source and Lead Status are Local, not linked to the Global Sets** (task: "link to GS only if Zoho allows — report"). Zoho allows it, but the link screen says: *"All the unmapped local values will get deleted permanently"* (the field still held Zoho's old values, e.g. Arabic ones). I did not link. The "Convert to Global Set" option was not used either (it would create a duplicate set next to `Lead_Source` / `Lead_Status`).
2. **Blueprint "Lead nurturing process" deleted** (see Built) — outside the task list, done on Eid's confirmation.
3. **Record category "Qualified" added** (Eid): Zoho's categories were Open / Junk / Not Qualified only. I kept the categories ON (Eid) and renamed Zoho's mandatory default value instead of deleting it.
4. **Category of each value is my choice, the task gives none:** Converted → Qualified, Not Interested → Not Qualified, Non-Qualified → Junk, the rest Open. To be confirmed by Eid (Question 3).
5. Zoho's standard Lead fields not in FIELD_DICTIONARY (Title, Phone, Fax, Website, Rating, Annual Revenue, No. of Employees, Skype ID, Secondary Email, Twitter, Email Opt Out, Exchange Rate, Currency, …) stay in the layout; not removed (rules 9 and 11).

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| A11-T1 (lead with email of an existing Contact) | NOT RUN | `ld_dedup` not built |
| A11-T2 (gmail.com, domain dedup skipped) | NOT RUN | `ld_dedup` not built |
| A11-T3 (import 3 leads incl. 1 duplicate) | NOT RUN | `ld_dedup` not built |
| Layout Rule: Lead Status = Non-Qualified | PASS | Create Lead: Non-Qualified Reason appears with the Required mark |
| Layout Rule: other status | PASS | Not Interested: the field is hidden |
| Lead Source / Lead Status values | PASS | Create Lead drop-downs show the values in order; the status bar on the record shows the 9 statuses |
| Mobile normalised to E.164 | PASS | `TEST_A11_1`: `01001234567` → `+201001234567` after save (visible after refresh) |
| Mobile normalised on Edit | NOT RUN | |
| Read Only on the 3 system fields for a non-Admin user | NOT RUN | permissions set (Set Permission dialog), not tested as a non-Admin |
| API names of all the new fields | PASS | read back from Developer Space › API names (all as in FIELD_DICTIONARY) |

Test record left in the org (not deleted): `TEST_A11_1`.

## Questions / blockers
1. **"Next working day" for the follow-up Task** (blocks `ld_dedup`): how should the Due Date be calculated? (a) `shr_bh_add_hours` with a number of hours that Eid gives and that goes into `Cfg_Settings`, or (b) another rule. Until answered, `ld_dedup` is not written.
2. **Global Set link** for Lead Source / Lead Status (Deviations 1): keep Local, or link and accept that Zoho deletes the old values permanently?
3. **Record categories** (Deviations 3–4): confirm Qualified = Converted + Qualified, Not Qualified = Not Interested, Junk = Non-Qualified.
4. **`ld_dedup` matching, not clear in the sources:** which Account field is compared with the lead's Mobile (Accounts have no Mobile, only Phone)? Which Contact field is compared with the domain (Email domain)? Accounts domain = Website (task).
5. **Not Verified:** that Zoho's search on Email ignores upper/lower case (needed for the case-insensitive match). Will be tested with `ld_dedup`.
6. **Country code:** `"+20"` is passed in the code as written in the task; no `Cfg_Settings` key exists (same as A-08 / A-10).
7. **Zoho's default Lead fields** stay in the layout (Deviations 5). Remove or keep?

## Placeholders still open
- (none)
