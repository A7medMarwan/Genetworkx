# Treasury Creator app — decision 2026-11-15 (Eid)
- Bank Facilities (.ds "banking facilities") + Cheques (.ds "cheques") → **one app "Treasury"**, **complete (both parts) for GNETWORX**; Visits stays a separate app.
- **Redesign, not a copy-paste merge.** Findings from the two .ds (Claude read ~2,000 of ~5,700 lines each + a scan of the workflow / blueprint sections):
  1. Books journal code repeated ~7 times inside blueprint transitions → one shared function.
  2. Cheques: placeholder picklists ("Choice 1…"), default stages (Stage1–3), **hardcoded Books org IDs** ("869860407", "868725068") → config.
  3. Cheques move records between forms with delete (Issued → Used) → one Cheque record + status (keeps audit; Creator audit trail F-CRE-003).
  4. Customers / Vendors / Chart of Accounts stored as copies synced by buttons → read Books live (datasource / API) or keep Books IDs only.
  5. `bankfacilit` / `deletebankfacilt` use `input.lgamount` (not an argument) → facility-used update likely wrong (Not Verified).
  6. Arabic amount in words for cheques → Deluge `toWords('ar')` (F-CRE-001, Candidate).
- G-08 (Tender ↔ bank guarantees) moves to **Marwan** with the Creator work (Eid 2026-11-15). Design of Treasury follows the Visits design.
