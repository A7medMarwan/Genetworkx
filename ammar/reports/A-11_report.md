# Report — A-11 — Leads: fields, statuses, questionnaire, dedup
Developer: Ammar · Date: 2026-11-09 · Status: Review (rework 2026-11-08 done; headers of `ld_dedup` and `acc_set_website_from_contact` re-saved in the org 2026-11-10 (review 2026-11-09, fix 2); the Contacts-domain match PASSES since the `conn_crm` scope was added (2026-11-10); Read Only as non-Admin and the Thursday→Sunday Due Date test NOT RUN)

Answers used: `ammar/reviews/A-11_answers-2026-11-08.md` and `ammar/reviews/A-11_review-2026-11-08.md` (Q1–Q13 and the 6-item fix list).

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| Lead Source | Standard pick list, **Local** | `Lead_Source` | Values in order: LinkedIn, Apollo.io, Existing Data, Social Media, Website Form, WhatsApp, Exhibition, Phone, Referral, Partner. Required. Local = identical to Global Set `Lead_Source` (answers Q2: keep Local). |
| Lead Status | Standard pick list, **Local**, record categories ON | `Lead_Status` | Values in order: New, No Answer, Busy, Callback Requested, Not Interested, Qualified, Non-Qualified, Converted, SLA Breached - Pending Reallocation. Required. Categories (accepted as Draft, answers Q3): Open = New, No Answer, Busy, Callback Requested, SLA Breached - Pending Reallocation · Qualified = Qualified, Converted · Not Qualified = Not Interested · Junk = Non-Qualified. |
| Corporate Email | Label change | `Email` | Standard Email, label "Corporate Email". |
| Business Line / Opportunity Type | Pick lists linked to Global Sets `Business_Line` / `Opportunity_Type` | `Business_Line` (Required), `Opportunity_Type` | Confirmed Global Set. |
| BANT | 6 fields | `Budget_Bracket`, `Decision_Maker`, `Pain_Point`, `Expected_Timeline`, `Competitor_Info`, `Non_Qualified_Reason` | As FIELD_DICTIONARY §3 (Budget Bracket, Expected Timeline and Non-Qualified Reason are Local pick lists). |
| Company Profile | 4 fields | `Industry` (label Sector), `Customer_Type`, `Number_of_Users`, `Company_Domain` | Sector values: Telecom, Banking & Finance, Healthcare, Oil & Gas, Government, Manufacturing, Education. |
| System Info | 3 fields | `Assigned_At`, `SLA_Due_At`, `Apollo_Contact_ID` | Read Only for the non-Administrator profiles, Administrator Read and Write. |
| Layout sections | Layout (Standard) | n/a | Lead Information · Qualification (BANT) · Company Profile · System Info (+ Zoho's Address Information and Description Information). |
| Layout Rule | Layout rule | `Leads NonQualified Reason` (Zoho removed the underscores) | Lead Status IS Non-Qualified → Show Fields + Set Mandatory Fields on Non-Qualified Reason. |
| Help text | Field property "Show Tooltip" | n/a | Corporate Email, Mobile, Company Domain, Non-Qualified Reason (UX_LAYOUT_STANDARD §2). |
| Tab order | Section property | n/a | Lead Information and Qualification (BANT): Top to Bottom (follows the FIELD_DICTIONARY order). |
| Normalise Mobile | Function (Automation, Int `lead_id`) | `ld_normalize_phone` | `shr_e164(Mobile, "+20")`, update only when changed. |
| Normalise trigger | Workflow rule (Leads) | `WF_Leads_CreateEdit_NormalizePhone` | Create or Edit, executes whenever, Mobile is not empty. |
| Dedup | Function (Automation, Int `lead_id`) | `ld_dedup` | Order Email (lower case) → Mobile (E.164 and as typed) → domain (email domain or Company_Domain; free domains from `Cfg_Settings` key `Free_Email_Domains` skipped). **Email** → Leads, Contacts. **Mobile** → Leads.Mobile, Contacts.Mobile, Accounts.Phone. **Domain** → Leads.Company_Domain, Accounts.Website (`equals`), Contacts: Email ends with `@domain` (COQL). First match wins; Leads: not Converted, not itself, not a lead already marked Duplicate. On match: Note on the existing record, Task for its owner with **Due_Date = next working day** (`shr_bh_add_hours(<today> 23:59:00, 0.02)`, date part), new lead → Non-Qualified / Duplicate / Owner = existing owner, `shr_gov_log_event` (event `Lead_Duplicate`). Task link: Contacts `Who_Id`; Leads and Accounts `What_Id` + `$se_module`. |
| Dedup trigger | Workflow rule (Leads) | `WF_Leads_Create_Dedup` | Create only, all leads → `ld_dedup`. |
| Account Website | Standard Accounts field `Website` on the layout | `Website` | Shown in the Profile section; Read Only for the non-Administrator profiles, Administrator Read and Write (Eid 2026-11-08, Q11). No new field. |
| Fill the Website | Function (Automation, Int `contact_id`) | `acc_set_website_from_contact` | Contact with an Email whose domain is NOT in `Free_Email_Domains` and an Account with an EMPTY Website → Account.Website = that domain (lower case, no `www.`). A filled Website is never overwritten. Code in `src/deluge/acc_set_website_from_contact.dg`. |
| Fill trigger | Workflow rule (Contacts) | `WF_Contacts_CreateEdit_AccountWebsite` | Create or Edit, whenever; Account Name is not empty AND Email is not empty → `acc_set_website_from_contact`. |
| Removed default blueprint | Blueprint deleted | "Lead nurturing process" (Leads, field Lead Status) | Was OFF, never modified; Zoho refused to remove old Lead Status values while it used it. **Deleted with Eid's OK (2026-11-08).** |

`Customer_Size` not built (FIELD_DICTIONARY: Number of Users covers it — Eid).

## Import procedure (for the user guide, answers Q8)
When importing leads: on the last step ("Assign") tick **"Trigger configured automations and processes for new and updated records"**. Without it Zoho skips every workflow: `ld_dedup` and the Mobile normalisation do not run (Observed: `TEST_A11_I1`–`I3`). Import is Admin-only today (rule C0). The T3 run (`TEST_A11_L1`–`L3`) used the option ticked.

## Deviations from the task
1. **Lead Source and Lead Status are Local, not linked to the Global Sets.** Linking asks to map or permanently delete the old values (a delete is Eid only); the task allows Local (answers Q2).
2. **Blueprint "Lead nurturing process" deleted** — outside the task list, Eid's OK.
3. **Record category "Qualified" added** (Eid); Zoho's mandatory default value renamed instead of deleted. Category of each value is my Draft mapping (answers Q3).
4. Zoho's standard Lead fields not in FIELD_DICTIONARY (Title, Phone, Fax, Website, Rating, …) stay in the layout (answers Q7: keep).
5. **`ld_dedup` does not match a lead already marked Non-Qualified / Duplicate** (OK'd, answers Q10): the Note and Task must land on the original record.
6. Event name `Lead_Duplicate` (OK'd, answers Q9).
7. **Accounts layout (A-08) changed:** `Website` added to Profile, Read Only for non-Admin (Eid 2026-11-08, Q11). FIELD_DICTIONARY §4 still has no Website row (Claude/Eid to add; I do not edit `shared/`).
8. Technical value in `ld_dedup`: `0.02` hours (1 minute) passed to `shr_bh_add_hours` because the function returns the start unchanged for 0 hours (answers Q1 allows it). Not a business value.

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| A11-T1 (lead with email of an existing Contact) | PASS | `TEST_A11_2` → Non-Qualified / Duplicate; Note + Task on Contact `TEST_A10_1`; Governance_Log `Lead_Duplicate` |
| A11-T2 (gmail.com, domain dedup skipped) | PASS | `TEST_A11_3` / `_4` stay New |
| A11-T3 (import 3 leads incl. 1 duplicate) | PASS | `TEST_A11_L1`, `L3` New; `L2` (ali.test@example.com) → Non-Qualified / Duplicate, import with the automation option ticked |
| Fix 1 — Due_Date next working day | PASS | `TEST_A11_9` (Monday 2026-11-09): Task "Follow up duplicate inquiry" Due Date **2026-11-10** (Tuesday; work week Sun–Thu). The Thursday → Sunday case: NOT RUN (needs a Thursday/Friday) |
| Fix 6 — Website fill from Contact email | PASS | `TEST_A11_C1` (c1@acmetest.com) on Account `TEST_A11_ACC2` with empty Website → Website `acmetest.com` (the URL field accepts a bare domain) |
| Fix 6 — free domain leaves Website empty | PASS | `TEST_A11_C2` (c2@gmail.com) on `TEST_A11_ACC3` → Website stays empty |
| Fix 6 — Lead domain vs Account.Website | PASS | `TEST_A11_9` (y@acmetest.com) → Non-Qualified / Duplicate of Account `TEST_A11_ACC2` (Log: matched by Domain); Note 1 + Task 1 on the Account |
| Fix 2 — Mobile vs Accounts.Phone | PASS | Account `TEST_A11_ACC4` Phone `+201012121212`; Lead `TEST_A11_10` Mobile `01012121212` (no email) → Duplicate of the Account (Log: matched by Mobile) |
| Fix 2 — domain vs Contacts (Email ends with @domain) | **PASS** (retest 2026-11-10 after Eid added `ZohoCRM.coql.READ` to `conn_crm`) | Lead `TEST_A11_14` (w2@contactonly.com, created 01:10 PM) → Non-Qualified / Duplicate; Governance_Log `Lead_Duplicate`: After Snapshot `Duplicate_Of: "Contacts 7668347000001237076 (TEST_A11_C3) by Domain"`, Reason "Duplicate of Contacts 7668347000001237076 matched by Domain". On Contact `TEST_A11_C3` (z@contactonly.com): Note "Duplicate inquiry via Social Media on 2026-11-10: TEST_A11_14, w2@contactonly.com" and Open Task "Follow up duplicate inquiry" due **Nov 11, 2026** (the next working day after Tuesday). Earlier (2026-11-09) the same check answered 401 (`TEST_A11_11` stayed New). |
| Fix 3 — Email case | PASS | `TEST_A11_12` (`ALI.TEST@example.com`) → Duplicate of Contact `TEST_A10_1` (Log: matched by Email) |
| Fix 4 — Owner change | PASS | Contact `TEST_A11_C4` owned by another user (Ahmed marwan); `TEST_A11_13` (owner@ownertest.com, created by me) → Non-Qualified / Duplicate and **Lead Owner = Ahmed marwan** (Log: Duplicate of Contacts …(TEST_A11_C4) by Email) |
| Fix 5 — `TEST_A11_J1` stayed New | Documented | Per the review: when the dedup ran, J1's Mobile was already E.164 (the normalise workflow ran first) and `TEST_A11_I1` holds the raw `01011111111` (imported without automations). Real data is always E.164 → no code change. Not reproduced since |
| Task + Note on a Lead target | PASS | `TEST_A11_7` → `TEST_A11_K1`: Notes 1, Open Tasks 1 (What_Id + $se_module). The first version (Who_Id) created no Task on a Lead |
| Import without "Trigger configured automations…" | Observed | `TEST_A11_I1`: Mobile stays `01011111111`, no dedup |
| Layout Rule: Non-Qualified shows / other status hides the reason | PASS | |
| Lead Source / Lead Status values | PASS | Create Lead drop-downs and the status bar |
| Mobile normalised on Create and on Edit | PASS | `TEST_A11_1`: `01001234567` → `+201001234567`; edit to `01023456789` → `+201023456789` |
| API names of all the new fields | PASS | Developer Space › API names |
| Read Only on the 3 system fields for a non-Admin user | NOT RUN | permissions set; no non-Admin session yet (answers Q13: follow-up when real users exist) |

Test records left in the org (not deleted): Leads `TEST_A11_1`–`13`, `TEST_A11_I1`–`I3`, `J1`–`J3`, `K1`–`K3`, `L1`–`L3`; Accounts `TEST_A11_ACC`, `ACC2`, `ACC3`, `ACC4`; Contacts `TEST_A11_C1`–`C4`, and a Contact named `TEST_A11_ACC3` created by mistake (no email, no Account); with their Notes, Tasks and Governance_Log rows.

## Questions / blockers
1. **COQL scope for `conn_crm` — SOLVED 2026-11-10:** Eid added `ZohoCRM.coql.READ`; the domain ↔ Contacts check now works (see Fix 2 in the tests). (Original question kept in git history.)
2. **Not Verified:** that `shr_bh_add_hours` gives Sunday for a Thursday run (the work week is Sun–Thu; only Monday → Tuesday was tested).
3. **Read Only test as a non-Admin user** (Assigned At, SLA Due At, Apollo Contact ID): follow-up when real users exist (answers Q13, A06-T1 / M-12 precedent).
4. **FIELD_DICTIONARY §4:** add the `Website` row to Accounts (Eid's decision of 2026-11-08); I do not edit `shared/`.
5. **Country code:** `"+20"` is passed in the code as written in the task (answers Q6: OK).

## Placeholders still open
- (none)

## `shr_notify` retest asked by Eid (A-15 follow-up 2026-11-10 11:41; G-06 Q15) — NOT RUN, blocked
- **Org state (Observed 2026-11-10, function editor):** `shr_notify` in the org is still the **stub** (body commented, `return "";`), so it sends no mail at all. That alone explains the G-06 Q15 symptom (the Dead alert of `shr_schedule_retry` at 13:56 never left): the log of 13:56 shows a call that returns at once.
- **Attempt 1 and attempt 2 (after Eid's second request, 2026-11-10 afternoon):** pasting the real body of `src/deluge/shr_notify.dg` and pressing Save gives **"Compilation Failed — The \"from\" address can only be either zoho.loginuserid or a verified email address. Please specify a valid email address and try again. (Line: 27)"** (the `from :sender_email` line, sender `gnetworx@outlook.com`). Not saved; the stub stays. So no Execute and no mail could be tested.
- **Why (Observed + Inferred):** Setup › Channels › Email › Email Configuration › Organization Emails lists `GNETWORX gnetworx@outlook.com`, Accessible To Profiles 12, **Authentication Status "Not Applicable"**, with the note "All **authenticated** organization email address can be used as sender address in custom function". The address is confirmed but not authenticated (outlook.com: no SPF/DKIM for us).
- **Decision needed from Eid** (A-12 report Question 3a has the same text): (1) a sender that is authenticated (an address on the company domain with SPF/DKIM, added under Organization Emails); or (2) `zoho.loginuserid` as the sender (the mail comes from the user who triggers the function, not from the admin address of A-06 decision 2a); or (3) the native Email Notification action of the workflow / date workflow instead of `sendmail` in a function. I did not change the sender myself. Until then: the reclaim email of A-12 and the Dead alert of G-06 (G06-T2 alert part) stay NOT RUN.
