# Field Visits — Creator app design (v0.2, Claude 2026-11-15) — owner of the build: Marwan
Status: **Approved design (Eid 2026-11-15 11:47: all §8 recommendations accepted)** — Drafts stay Draft until the client confirms (weekdays 2x / Weekly, Auto_Close_Days). Tasks: marwan/tasks/V-00 … V-08.

## 0. Sources (order: client → BRD) and conflicts kept
| Source | What it says |
|---|---|
| Client MOM 19-08 §F | monthly visit plan split into weekly schedules, daily updates for urgent needs, several visits per day, show next visit; check-in/out with location, start/end, time on site, travel time, shift, overtime, "prevent fake location where possible"; customer submits required tasks in advance, technician sees checklist, task status completed / pending / blocked, customer sign-off, **auto-close after a non-response period**, reopened issue = new or linked ticket |
| Client MOM 19-08 §D | Dedicated IT: full-time on site, check-in/out, **daily logging**; daily technical report, maybe block checkout until tasks logged |
| Client ITSM matrix — "Visit Plan" sheet | Objective, Scope, Customer-Requested Tasks, Date, Time, Location, Assigned Technical Engineer, Required Equipment / Devices, Expected Outcome, Customer Contact, Engineer sign-off, Customer sign-off, Date of sign-off, Remarks |
| Client ITSM matrix — "Visit Plan Checklist" | 14 **process** items (objective confirmed … completed checklist stored) |
| BRD US-5.1 | calendar from contract frequency (UT: Oct 2026, 3x/Week Sun/Tue/Thu = 13 visits); block dispatch for Expired/Terminated without billable override; On-demand needs prepaid / credit |
| BRD US-5.2 | primary + secondary engineer per customer; auto-reassign on approved leave in Zoho People; pre-departure equipment checklist blocks dispatch |
| BRD US-5.3 | 14 **technical** points (site access … photos + PoC sign-off), numeric readings (°C, UPS %, runtime, HVAC), ≥2 geo-tagged rack photos before signature, PDF audit sheet |
| BRD US-5.4 | anomaly from mobile with photos → urgent = Desk ticket with SLA; billable parts → notify Sales Rep |
| BRD US-5.5 | engineer + customer signatures, GPS, arrival/departure; bilingual PDF emailed within 5 min; deduct consumed hours from the contract |
| Decisions already taken | Visits in Creator (2026-10-27); checklist = configurable data, default = client 14 items (2026-10-28); visits per week from Visit_Frequency (2026-10-31); On-demand gate + consumption = CRM `agr_check_dispatch` / `agr_consume_visit` (G-11, Ready) |

**Conflicts (not resolved silently):** C1 checklist content — client 14 process items vs BRD 14 technical points. C2 consumption unit — BRD "hours" vs our Service Agreement balance in visits (Balance unit config exists). C3 BRD puts engineers on the CRM Account; the engineers work in Creator.

## 1. Platform facts that shape the design
- **Online only (Eid 2026-11-16): offline mode is dropped — the engineer must be online at the client site; Eid informs the client.** History: Offline (Documented 2026-10-27): forms cached, offline submits sync later; **on load / on user input / mandatory / no-duplicate checks do NOT run offline** → every hard rule (checklist complete, photos, signatures) is checked **server-side when the status moves to Completed** (workflow on edit / Blueprint before-transition), not only in the form.
- Device GPS in a Creator mobile form: **Not Verified** (address geo-coordinates come from the typed address) → **SPIKE-V0 first** (go / no-go for check-in location + geofence).
- Signature field in Creator mobile forms: confirmed by Eid (2026-10-27). Offline support for signature / image: Not Stated.
- Feature radar (Creator): Enhanced Audit Trail with restore (F-CRE-003) → no custom audit form; formula result types (F-CRE-004); Deluge `throw` (F-CRE-001) for clean validation errors.

## 2. Forms (data model)
| Form | Purpose | Key fields |
|---|---|---|
| **Service_Contracts** (mirror) | copy of each Active CRM Service Agreement | CRM_Agreement_ID (text, unique), Agreement_No, Account_Name, CRM_Account_ID, Site_Address, Site_Lat / Site_Lng (if V0 PASS), Services_Provided, Visit_Frequency, Start_Date, End_Date, Contract_Status, Prepaid_Visits, Allow_On_Credit, **Primary_Engineer**, **Secondary_Engineer** (Creator users), Customer_Contact (name, mobile, email) |
| **Visits** | one record per visit | Visit_No (auto), Contract (lookup), Visit_Type (Scheduled / Extra / On-demand / Urgent), Scheduled_Date, Planned_Time, Assigned_Engineer, Backup_Engineer, Objective, Scope, Expected_Outcome, Status (Blueprint), Check_In_Time, Check_In_Location, Check_Out_Time, Check_Out_Location, Travel_Minutes, Time_On_Site (formula), Overtime_Minutes, Remarks, Engineer_Signature, Customer_Signatory_Name, Customer_Signature, Signed_At, Report_PDF, CRM_Consumed (checkbox), Dispatch_Result (text from `agr_check_dispatch`) |
| Visits › **Requested_Tasks** (subform) | customer-requested tasks | Task, Requested_By, Status (Completed / Pending / Blocked), Note |
| Visits › **Equipment_Check** (subform) | pre-departure tools (US-5.2) | Item (from template), Mandatory, Checked |
| Visits › **Checklist** (subform) | visit checklist (from template) | Item, Required, Input_Type (Yes-No / Number / Text / Photo), Value, Done |
| Visits › **Photos** (subform) | evidence | Photo, Caption, Taken_At |
| **Visit_Anomalies** | issue found on site (US-5.4) | Visit, Severity (Low / Medium / High / Urgent), Description, Photos, Needs_Billable_Parts, Status; Urgent → Desk ticket **later (Desk phase)** |
| **Checklist_Templates** (config) | configurable checklists | Template_Name, Applies_To (Visit / Equipment), Active, subform Items (Item, Required, Input_Type, Order, Min / Max for numbers) |
| **Daily_Logs** (if Q2 = yes) | Dedicated IT daily report | Engineer, Contract, Date, Check-in / out, Tasks done, Purchase requests |
| **Settings** (config) | all numbers | Visit weekdays per frequency (e.g. 3x/Week = Sun,Tue,Thu), Plan_Generate_Day, Auto_Close_Days, Min_Photos, Geofence_Meters, CRM org / connection names (placeholders) |

## 3. Visit lifecycle (Blueprint on Visits)
Scheduled → **Dispatch** (before: `agr_check_dispatch` ALLOWED or ALLOWED_OVERRIDE; Equipment_Check mandatory items checked) → Dispatched → **Check In** (time + location) → In Progress → **Complete** (server check: required checklist done, Requested_Tasks have a status, Min_Photos, both signatures; then PDF + email + `agr_consume_visit` in CRM) → Completed. Side: Cancel (reason), Missed (no check-in by end of day), Reassign (to backup). Customer sign-off missing → **Pending Sign-off**, auto-closed after Auto_Close_Days (MOM §F).

## 4. Automation
1. **CRM → Creator:** when a Service Agreement becomes Active / changes / ends (G-10 functions) → upsert the Service_Contracts row (CRM function, connection `conn_creator` — not created yet).
2. **Plan generator** (Creator schedule, Settings.Plan_Generate_Day): next month's Scheduled visits per Active contract from Visit_Frequency + weekdays in Settings, skipping holidays (list = CQ-36 pending) and dates outside Start / End; engineer = Primary. Test = BRD UT-5.1 (Oct 2026, Sun/Tue/Thu → 13).
3. **Extra / On-demand / Urgent visit:** created by Ops; Dispatch runs the CRM gate (G-11) → blocked attempts logged in CRM Governance_Log.
4. **Completion → CRM:** `agr_consume_visit` (G-11) once per visit (CRM_Consumed flag = idempotent).
5. **Report:** PDF from a Creator record template (bilingual — client reference for wording) → email to Customer_Contact; Creator mail channel (separate from CRM `shr_notify`).
6. **Reassign to backup:** button now; automatic on Zoho People leave = later (People phase).
7. **Anomaly:** Needs_Billable_Parts → notify the CRM Deal / Account owner; Urgent → Desk later.

## 5. Roles (Creator)
Operations Manager (all + plan + reassign + override request), Field Technical Engineer (own visits only, mobile), Customer Service (view), Admin.

## 6. Out of this phase
Desk ticket creation (Desk phase), Zoho People leave trigger (People phase), customer self-service portal (Q9), CMDB / assets (C9, separate).

## 7. Build order for Marwan (after §8 answers) — task files will be written then
V0 SPIKE GPS + signature + photo offline on a real phone · V1 Settings + Checklist_Templates + Service_Contracts · V2 Visits + subforms + Blueprint · V3 CRM → Creator sync · V4 plan generator · V5 dispatch gate + completion → CRM · V6 PDF + email · V7 anomalies + reassign · V8 Daily_Logs (if Q2).

## 8. Open questions (for Eid)
Q1 (C1) checklist: client 14 process items as the default template **and** BRD 14 technical points as a second template "Site Health Audit" chosen per contract? (recommended: yes, both, as config rows)
Q2 Dedicated IT daily log (MOM §D) in this phase? (recommended: yes, small form)
Q3 GPS: if SPIKE-V0 shows Creator cannot read device GPS → accept typed / no location, or use Zoho Forms / FSM for check-in? (decide after V0)
Q4 (C3) engineers kept per contract in Creator (recommended), not on the CRM Account.
Q5 weekdays per frequency: 3x/Week = Sun, Tue, Thu (BRD); 2x/Week and Weekly = ? (Draft: Sun + Wed; Sun) — config, client to confirm.
Q6 (C2) consumption unit = visits (current CRM model); hours only if the client asks.
Q7 Auto_Close_Days for missing customer sign-off (Draft 3 days).
Q8 Who enters customer-requested tasks: Ops / Customer Service (recommended now) vs a customer portal (later, licence cost).
