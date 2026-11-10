# shr_notify sender — follow-up for Ammar (Eid 2026-11-10)
Reason: Zoho refuses `from: "gnetworx@outlook.com"` at compile (Organization Email Authentication Status "Not Applicable", A-12 report 3a). Observed 17:00: `shr_notify` in the org is still the stub (body commented, `return "";`).

Eid decision: sender = **`zoho.loginuserid`**.

## Fix list
1. In `src/deluge/shr_notify.dg`: un-comment the body, `from :zoho.loginuserid` (drop `sender_email`), update the header comments (contract line + sender line) and `Status`.
2. Paste in the org, save (compiles), then one test: Execute with your own email as `emails` → mail received (PASS / FAIL in the report).
3. Re-run one caller that notifies (e.g. the A-12 reclaim retest from `A-12_review2-2026-11-10.md`) and note whether the email arrived. Note: in a workflow run, `zoho.loginuserid` = the user who triggered it (Not Verified for date/scheduled workflows — write what you see).
4. Report in `ammar/reports/A-12_report.md` (Question 3a → solved) and in the next PR.
