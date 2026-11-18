# Report — V-07 — Anomalies + reassign to backup
Developer: Marwan · Date: 2026-11-16 → 2026-11-17 · Status: Done (Review)

## Built (app Field Visits)
| Item | Type | Actual link name | Notes |
|---|---|---|---|
| Visit_Anomalies | form | | Visit (lookup), Severity (Low · Medium · High · Urgent), Description, subform Photos (Photo, Caption), Needs Billable Parts, Status (Open · Resolved) — design §2 |
| vst_anomaly_validate | form workflow (Created or Edited, On Validate) | | ≥ 1 photo, else refused (V07-T1) |
| vst_anomaly_notify | form workflow (Created, On Success) | | Billable parts → CRM Account owner e-mail (crm_conn); Urgent → Ops (Settings `Ops_Notify_Emails`); [SYS] lines in the visit Remarks |
| vst_crm_account_owner_email | function | | `GET /crm/v6/Accounts/{id}?fields=Owner` through crm_conn |
| Reassign_Requests | form ("button" for Ops) | | Contract, From Date, To Date, Result (read-only); Added User / Added Time = who / when |
| vst_reassign_request | form workflow (Created, On Success) | | Scheduled / Dispatched visits in range: Assigned ↔ Backup, Dispatched → Scheduled, [SYS] line; others untouched |

## Deviations from the task
- "Button Reassign to backup" = a small form **Reassign_Requests** (Ops picks contract + date range and submits); its rows are the log (who / when / result). A report button cannot ask for a date range.

## Tests
| Test ID | Result | Note |
|---|---|---|
| V07-T1 anomaly without photo → refused | PASS | no photo → "Add at least one photo of the anomaly. / أضف صورة واحدة على الأقل للمشكلة.", not saved; with a photo → saved (Marwan 2026-11-17) |
| V07-T2 billable parts = Yes → owner notified | PASS | anomaly on a SA-0012 visit, Needs Billable Parts ✓ → CRM Account owner (via crm_conn) e-mailed, visit Remarks "[SYS] Billable parts: Account owner … notified" (Marwan 2026-11-17) |
| V07-T2b (extra) Severity Urgent → Ops notified | PASS | e-mail to Settings Ops_Notify_Emails (test value = Marwan), "[SYS] Urgent: Ops notified" in the visit Remarks (Marwan 2026-11-17) |
| V07-T3 reassign 3 open visits for one week → 3 reassigned, completed untouched | PASS | TEST V04 Daily, 03–07 Jan 2027. Request 1 (visits without Backup) → "Reassigned 0 visit(s); skipped (no backup engineer): 55, 56, 57, 58, 59" — skip path (Observed). Backup set to gnetworkx on all 5, visit 58 Cancelled, request 2 → **"Reassigned 4 visit(s)"** (55, 56, 57, 59 Scheduled; 58 Cancelled not picked) — Assigned ↔ Backup swapped (gnetworkx ↔ Marwan), [SYS] line in Remarks, 58 unchanged (Marwan 2026-11-17). Dispatched → Scheduled path: code-reviewed only (dispatch on TEST V04 Daily is refused by CRM — not a real agreement). |

## Questions / blockers
1. **Ops_Notify_Emails** (Settings, Draft) — who gets Urgent anomalies? (Eid — value; e-mail list, no Desk yet).

## Test records kept
Visit_Anomalies test rows (T1 with photo, T2, T2b) on SA-0012 visits; Reassign_Requests rows 1 (skip) and 2 (4 reassigned); visits 55–59 of TEST V04 Daily now Assigned = gnetworkx, Backup = Marwan (58 Cancelled). Settings `Ops_Notify_Emails` = Marwan's e-mail (test value, Draft). Delete / reset after Verified.

## Code — `creator/src/field-visits/`
`vst_anomaly_validate.dg` · `vst_anomaly_notify.dg` · `vst_crm_account_owner_email.dg` · `vst_reassign_request.dg`. All system notes start with `[SYS] ` (review 2026-11-16 18:00).

## Follow-up 2026-11-17 (review V-07_review-2026-11-17)
- Visit_Anomalies.Status default value = **Open** — done in the org by Marwan (2026-11-17).
- Ops_Notify_Emails real value → client (Eid).

## P1 — org copy checked 2026-11-18 (review V-05-V06-V08_review-2026-11-18)
- **Parentheses LOST in the org** (Observed, Marwan's paste): `Visits[Contract == … && … <= To_Date && Stage == "Scheduled" || Stage == "Dispatched"]` = `(… && Scheduled) || Dispatched` → every Dispatched visit of **every contract** was reassigned by each request.
- v2 pasted: one query per stage (Scheduled, Dispatched), ids collected first, no mixed && / ||.
- Retest V07-T3 (two contracts) and data check of earlier requests: see below.
| Test | Result | Note |
|---|---|---|
| V07-T3b (v2) reassign on contract A must not touch a Dispatched visit of contract B | PASS | 2026-11-18 (Marwan): Reassign_Requests **5015998000000043044** on TEST V04 Daily, 03–07 Jan 2027 → "Reassigned 4 visit(s)" (55, 56, 57, 59; 58 Cancelled not picked). Dispatched visit **5015998000000038033** on SA-0011 not picked (count 4 — with the lost parentheses it would have been included). |
