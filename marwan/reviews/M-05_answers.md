# M-05 — Answers to the report (Eid approved 2026-11-04 16:15)
Verified via MCP: 4 BoMs, create/edit validation code reads Cfg_Opportunity_Types; T1/T2/T3 PASS (PR #57). Good catches: subform rows not sent to validation rules, Multi-User null in getRecordById, ZDK lookup getters.

| # | Decision |
|---|---|
| Q1 | **Accepted:** collaborator item-edit block by Client Script (UI only). M-07 locks the BoM after Submit. No restore workflow. |
| Q2 | **Accepted:** Qty > 0 in Client Script (UI) + `bom_calculate` (API / import). |
| Q4 | **Yes — revoke:** when a user is removed from Collaborators, `bom_share_collaborators` removes his share (Zoho record-sharing API — revoke call Not Verified, test and report). Today the function only adds. |
| Q5 | **Procurement gets Edit on BoMs** (Vendor Quotes are Procurement work). `bom_validate_edit` already limits non-owner collaborators to Vendor Quotes — keep it. |
| Q3 / Q6 | Real share test with a non-Admin collaborator **outside** the owner's reporting chain (e.g. Gad on a temporary non-Admin profile, Reporting To ≠ Marwan): (a) before being added → BoM not visible (Q6); (b) after added → visible + can add a Vendor Quote; (c) after removed → not visible (Q4). Ask Eid for the profile change. |

M-05 → Ready after Q4 + Q5 + the share test.
