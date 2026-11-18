# Report — V-06 — Field Service Report PDF + email
Developer: Marwan · Date: 2026-11-16 (updated 2026-11-17) · Status: Review — T1–T3 PASS on the native template; Q1 logo, Q6 System_Log, Q7 Report_PDF → Eid

## Docs (2026-11-16)
| Fact | Source | Evidence |
|---|---|---|
| sendmail with a record template: in a function `template:<template>:<form_link_name> <record_id> as PDF` (in a form workflow `template:<template> as PDF`) | [Deluge — Send mail](https://www.zoho.com/deluge/help/misc-statements/send-mail.html) | Documented |
| PDF export of a record needs a record template set in the report's **Print & PDF** tab; export URL per record exists | [Export and Print URLs](https://www.zoho.com/creator/newhelp/app-settings/print-export-url.html) | Documented |
| Saving the template PDF into a File Upload field from Deluge: only via invokeurl on the export URL (community; binary-file issues reported) | [community](https://help.zoho.com/portal/en/community/topic/how-to-download-a-file-from-deluge) | Not Verified |
| `zoho.file.convertToPDF(content_or_url, options)` → a PDF file (`isFile()`, `setFileName()`); options page-width / margins / landscape …; HTML up to 12,000,000 chars, 301 s; counts against the external-calls limit; attach with `Attachments: file: <pdf>` | [convertToPDF](https://www.zoho.com/deluge/help/functions/file/convert-to-pdf.html) · [community](https://help.zoho.com/portal/en-gb/community/topic/convert-html-to-pdf-send-as-email-attachments-in-zoho-creator-deluge) | Documented (Creator use = community) |
| Record template + subform: all rows of a subform field in ONE cell, comma-separated | PDF of visit 4 (Marwan 2026-11-16) | Observed |
| Repeating subform rows in a record template: no native option; community → Deluge-built HTML (RTF field or Page) | [community](https://help.zoho.com/portal/en/community/topic/insert-fields-into-record-summary-from-subform) | Not Stated (official) |

## Built
| Item | Type | Actual link name | Notes |
|---|---|---|---|
| Field Service Report | record template (report All Visits › Print & PDF) | `Field_Service_Report` | **final (v3)**: each subform dragged in **whole** (Fields tab) → one row per subform row, photos / signatures rendered (Observed 2026-11-17, visit 7); photo width 200 px via the element's `</>` HTML; subform column headers stay English (the builder rewrites `${… Label element}`) |
| vst_send_report(visit_id) | function | `vst_send_report` | v3: sendmail `Attachments: template:Field_Service_Report:Visits visit_id as PDF`; v2 HTML + convertToPDF functions (`vst_build_report_html`, `vst_html_escape`) removed (org + repo) |
| calls | After of Complete, Customer_Sign_off; schedule Auto_Close1 | | after `vst_consume` |

## Deviations from the task
- PDF = native record template (v3), not Deluge HTML; `Report_PDF` stays empty (Q7).
- `vst_daily_schedule` v4 (2026-11-17): the script saved in the org had **lost the parentheses** of `a && (b || c)` → `a && b || c` (Observed from the org copy), i.e. every Dispatched visit — future ones too — would have been marked Missed, past the 45-move cap. Rewritten with no mixed `&&` / `||`: one query per stage (Scheduled → Missed3, Dispatched → Missed4) and nested ifs; it also adds the `[SYS] ` notes, Customer_Signatory_Name and `vst_send_report` on Auto_Close1. Pasted in the org 2026-11-17.

## Tests
| Test ID | Result | Note |
|---|---|---|
| V06-T1 Complete a visit → PDF, all sections, Arabic RTL | PARTIAL | `vst_send_report` on visit No 3 (5015998000000023152) → `SKIP: no customer contact e-mail (PDF stored)`; `zoho.file.convertToPDF` works in Creator and `Report_PDF = pdf` stores the file (Observed). PDF: one row per subform row (14 checklist rows), Arabic OK; **photos = broken image, signatures = file name only** (Observed). |
| V06-T1 rerun (v3 native template) | PASS | 2026-11-17, visit on SA-0012 completed (contract Contact Email = Marwan's test inbox) → After: `consume: OK: 0`, `report: OK: sent to <test inbox>`. PDF from the native template: one row per subform row, photos / signatures shown. |
| V06-T2 email received by a test inbox with the PDF | PASS | 2026-11-17, e-mail with the PDF received in Marwan's test inbox; `[SYS] Report emailed …` in Remarks. |
| V06-T3 auto-close (Pending Sign-off, Check_Out_Time older than Auto_Close_Days = 3) → Completed + e-mail | PASS | 2026-11-17: visit moved to Pending Sign-off (Complete_Pending_Sign_off), Check_Out_Time set back to 12-Nov-2026, schedule executed by hand → Completed, Customer_Signatory_Name = "Auto-closed — not signed by customer / …", `[SYS]` notes written, e-mail received. `consume: NO_BALANCE` (no prepaid visits left on the contract after T1 — expected). First run with the visit still In Progress → not picked, correct (the schedule reads Pending Sign-off only). |

## Questions / blockers
1. **Logo** — the client logo file (Eid).
2. ~~Report_PDF field~~ — solved: `convertToPDF` returns a file and `v.Report_PDF = pdf` stores it (Observed 2026-11-16).
3. **Anomalies section:** the `Visit_Anomalies` form is built in V-07 → the section is added to the template in V-07.
4. **Auto-closed visits** (no customer signature) also get the report — OK?
5. **Photos / signatures in the HTML PDF (Observed 2026-11-16):** the Image field value is an `<img>` with a private Creator path → `convertToPDF` (no login) shows a broken image; a Signature field gives only the file name. Options: **(a) recommended** — e-mail two PDFs: the HTML PDF (tables, one row per subform row) + a small second record template "photos + signatures" (the record template renders images and signatures — Observed in the visit 4 PDF): `Attachments: file:pdf, template:<template2>:Visits visit_id as PDF`; (b) download each image with the Creator Download API (`/creator/v2.1/data/…/{field}/download`, OAuth — a new Creator connection from Eid) and embed it as base64 (data-URI support in convertToPDF Not Stated); (c) publish the report with a private link so images are public — security risk, not recommended.
6. **Internal notes leak into the customer PDF (Observed):** Remarks holds system lines ("CRM consume failed … INVALID_DATA …", "Dispatch refused", "Report emailed", …). Proposal: the HTML drops lines that start with the system prefixes (CRM consume failed, Dispatch refused, Completion refused, Report emailed / not emailed / PDF failed, Reassigned, Missed, Auto-closed) and keeps the engineer's own notes. OK?

## Update 2026-11-17 — native template (Marwan)
- The whole subform dragged from the Fields tab renders one row per subform row **and** the images / signatures (Observed, PDF of visit 7) → back to the record template for the e-mail; the HTML / convertToPDF path is dropped (its only gain was storing the PDF in Report_PDF).
- Photo size: `width:200px; max-width:200px; overflow:hidden;` on the Photo value div in the subform element's HTML (`</>`) → smaller photo (Observed).
- Subform column headers: the builder rewrites `${… Label element}` → headers stay **English** (Marwan 2026-11-17).
- Auto-closed visits: the daily schedule writes "Auto-closed — not signed by customer / أُغلقت تلقائياً — لم يوقّع العميل" into Customer_Signatory_Name (review 2026-11-16 18:00, Eid's decision).
- Q6 internal notes: with the native template the [SYS] lines cannot be filtered → proposal: a field **System_Log** (Multi Line, Admin only) for all system notes, Remarks only for the engineer — design change → **Eid**.
- Q7 Report_PDF: the native template PDF cannot be stored in a File Upload field from Deluge → leave Report_PDF empty (the PDF can be printed from the record any time), or keep it for a later need → **Eid**.

## Update 2026-11-18 — Eid 11:07 decisions (review V-05-V06-V08_review-2026-11-18)
- New field **Comments** (Multi Line) on Visits = the engineer's notes, shown in the PDF. **Remarks** = system / internal notes ([SYS] lines, cancel reasons) — removed from the record template.
- Blueprint Complete_Pending_Sign_off During: Remarks → **Comments**. Cancel / Cancel1 keep Remarks (internal reason).
- Record template Field_Service_Report: Remarks element removed, Comments added, placeholder logo in the header (Eid 2026-11-16 17:54).
- **Report_PDF** field deleted on Eid's instruction, 2026-11-18 (no code wrote it).
| Test | Result | Note |
|---|---|---|
| V06-T1c PDF shows Comments, no [SYS] / Remarks lines, logo | PASS | Marwan 2026-11-18 ("all done"). Visit id / link name of Comments: to confirm. |
