# Report — V-06 — Field Service Report PDF + email
Developer: Marwan · Date: 2026-11-16 · Status: Partial — waiting for Eid (photos / signatures in the PDF, see Questions)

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
| Field Service Report | record template (report All Visits › Print & PDF) | `Field_Service_Report` | v1 — kept for manual print; subform rows come out comma-joined (Observed) → replaced for the e-mail by the HTML below |
| vst_build_report_html(visit_id) | function | `vst_build_report_html` | bilingual HTML, one row per subform row; `vst_html_escape` for values |
| vst_send_report(visit_id) | function | `vst_send_report` | v2: HTML → `zoho.file.convertToPDF` → `Report_PDF` (Not Verified) + sendmail `Attachments: file: pdf`; to = contract Contact Email; from = zoho.adminuserid |
| calls | After of Complete, Customer_Sign_off; schedule Auto_Close1 | | after `vst_consume` |

## Deviations from the task
(none yet)

## Tests
| Test ID | Result | Note |
|---|---|---|
| V06-T1 Complete a visit → PDF, all sections, Arabic RTL | PARTIAL | `vst_send_report` on visit No 3 (5015998000000023152) → `SKIP: no customer contact e-mail (PDF stored)`; `zoho.file.convertToPDF` works in Creator and `Report_PDF = pdf` stores the file (Observed). PDF: one row per subform row (14 checklist rows), Arabic OK; **photos = broken image, signatures = file name only** (Observed). |
| V06-T2 email received by a test inbox with the PDF | NOT RUN | |

## Questions / blockers
1. **Logo** — the client logo file (Eid).
2. ~~Report_PDF field~~ — solved: `convertToPDF` returns a file and `v.Report_PDF = pdf` stores it (Observed 2026-11-16).
3. **Anomalies section:** the `Visit_Anomalies` form is built in V-07 → the section is added to the template in V-07.
4. **Auto-closed visits** (no customer signature) also get the report — OK?
5. **Photos / signatures in the HTML PDF (Observed 2026-11-16):** the Image field value is an `<img>` with a private Creator path → `convertToPDF` (no login) shows a broken image; a Signature field gives only the file name. Options: **(a) recommended** — e-mail two PDFs: the HTML PDF (tables, one row per subform row) + a small second record template "photos + signatures" (the record template renders images and signatures — Observed in the visit 4 PDF): `Attachments: file:pdf, template:<template2>:Visits visit_id as PDF`; (b) download each image with the Creator Download API (`/creator/v2.1/data/…/{field}/download`, OAuth — a new Creator connection from Eid) and embed it as base64 (data-URI support in convertToPDF Not Stated); (c) publish the report with a private link so images are public — security risk, not recommended.
6. **Internal notes leak into the customer PDF (Observed):** Remarks holds system lines ("CRM consume failed … INVALID_DATA …", "Dispatch refused", "Report emailed", …). Proposal: the HTML drops lines that start with the system prefixes (CRM consume failed, Dispatch refused, Completion refused, Report emailed / not emailed / PDF failed, Reassigned, Missed, Auto-closed) and keeps the engineer's own notes. OK?
