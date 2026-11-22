# Report — G-08 — Tender ↔ Treasury bank guarantees (task v2, Eid 2026-11-22 14:17)
Developer: Marwan · Date: 2026-11-22 · Status: In Progress — step 0 (probe P0) first, build NOT started

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| Cfg_Settings Creator_Treasury_App | config row (CRM) | | = treasury (task v2) |
| tnd_probe_g08_p0 | CRM standalone (TEST) | | step 0 probe — delete after G-08 |
| tnd_probe_g08_rate | CRM standalone (TEST) | | probe P0b (CRM rate + direction) — delete after G-08 |
| trs_probe_g08 | Creator function (TEST) | | probe P1 — delete after G-08 |
| Tenders: 8 Bank Guarantees fields (+ Draft in both status pick lists) | CRM fields | | FIELD_DICTIONARY §12 (v2) |
| tnd_bond_create_run | CRM standalone | | Draft L/G in Treasury (Bid Bond / Performance), rate = 1 / CRM rate, idempotent, Integration_Log + retry |
| tnd_bond_create_retry + shr_retry_dispatch branch | CRM standalone | | retry with the row key (V-03 pattern) |
| tnd_request_bid_bond_btn | CRM button function + button "Request Bid Bond" | | Go Decision only, once per Tender |
| tnd_bond_on_phase + WF_Tenders_PhaseModified_Bonds | CRM automation + workflow | | Awarded → Performance Draft (Release / Cancel part waits for Q2) |
| tnd_check_performance_bond + 1 call in ord_check_so_gates | CRM standalone | | SO gate (Awarded → Performance Issued ≥ %) |

## Deviations from the task
- Treasury L/G 5015998000000060002 (Draft Bid Bond, T1 run 1 — its Tender shows Status Draft with an empty ID) and L/G 5015998000000061002 (T1 run 2); probe P1 L/G (Advance Payment 1,000, Requested)

## Tests
| Test ID | Result | Note |
|---|---|---|
| P1 executeTransition from a function runs the After script | PASS | 2026-11-22 14:08 (Marwan), new TEST Draft L/G (Advance Payment, 1,000, TEST Bank TR): `trs_probe_g08(<id>, <Request link name>)` → "stage Draft -> Requested \| new remarks: [SYS] Requested on 22-Nov-2026 14:08 by gnetworkx." → the After script ran. 1st run on an L/G already Requested → "The mentioned transition is either incorrect or unavailable in the blueprint LG_Process" |
| G08-P0 USD Draft without rate via API | DONE — REFUSED (Observed) | 2026-11-22 14:29 (Marwan): `tnd_probe_g08_p0` → zoho.creator.createRecord through conn_creator → `{"code":3001,"error":[{"task":"alert","alert_message":["Exchange Rate is required for USD. / سعر الصرف مطلوب.\n"]},{"task":"cancel_submit","message":"Failed to add data."}]}` → On Validate (trs_lg_validate v3) runs on an API insert and its alert comes back in the response. Nothing created. Per task: STOP — Question 3 |
| G08-P0b CRM exchange rate: where + direction | DONE (Observed) | 2026-11-22 14:35 (Marwan), Tender 7668347000001578001 (TEST_A13_R9_Co): `GET /crm/v6/Tenders/<id>?fields=Currency,Exchange_Rate` → Currency "EGP", Exchange_Rate 1 → Tenders HAS the multi-currency fields; home currency = EGP (rate 1). `GET /crm/v6/org/currencies` via conn_crm → 401 OAUTH_SCOPE_MISMATCH (no settings.currencies scope). Setup → Company Details → Currencies (UI, screenshot by Marwan): home EGP, **US Dollar 0.017941** (Manual, modified Nov 1, 2026) = USD per 1 EGP → **the opposite direction** of Treasury / Books (EGP per 1 USD, e.g. 50 in F1) → CRM sends Exchange_Rate = round(1 / Tender.Exchange_Rate, 6) (0.017941 → 55.738...) only when Tender Currency ≠ EGP |
| G08-T1 Request Bid Bond (Go Decision, Estimated 1,000,000) | PASS (run 2) | 2026-11-22 (Marwan). Run 1: Treasury Draft L/G Bid Bond 20,000 created + Bid_Bond_Status Draft + Integration_Log Success, but Bid Bond ID stayed empty — the field API name was `Bid_Bond_ID` (CRM updateRecord ignored the unknown key `Creator_Bid_Bond_ID` without an error); a 2nd click found the same L/G in Treasury by CRM_Tender_ID (no duplicate) and answered "sent" → API name renamed to `Creator_Bid_Bond_ID` (FIELD_DICTIONARY). Run 2 on a new TEST Tender: "Bid Bond sent to Treasury as Draft (L/G 5015998000000061002)", Tender Bid Bond ID 5015998000000061002 + Status Draft |
| G08-T1b refused in RFP Study / 2nd click | PASS | "A Bid Bond can be requested only in Tender Phase \"Go Decision\" (now: RFP Study)." / "A Bid Bond was already requested for this Tender (Treasury L/G 5015998000000061002)." — no new L/G |
| G08-T4 Award → Performance Draft 200,000 + deadline D + 10 | PASS (Performance part) | 2026-11-22 (Marwan): Tender of T1 run 2 → Award_Value 4,000,000, Award_Date today → Awarded → WF_Tenders_PhaseModified_Bonds → Performance Draft L/G in Treasury + Tender Performance Bond ID / Status Draft / Deadline as expected ("كله دن", IDs: Claude via MCP). Bid Bond → Release Requested part waits for Q2 |
| G08-T5 Create-SO gate | PASS (block part, function run directly) | 2026-11-22 (Marwan): no Accepted Quote on the TEST Deal, so `tnd_check_performance_bond(<Deal of the Awarded TEST Tender>)` was executed → the expected text "Tender performance bond: the Performance Bond must be Issued in Treasury before the Sales Order (now: Draft, …)". Full path through ord_check_so_gates (Create SO) → UAT; "allowed after Issued" waits for Q4 (trs_sync_tender) |
| G08-T2, T3, T6, T7 | NOT RUN | wait for Q2 / Q4 (Treasury → CRM + Release / Cancel) |

## Questions / blockers
1. (v1 questions — answered by task v2: Draft only from CRM, Treasury picks the bank; conn_creator exists with data / blueprint CREATE.)
3. **Answered — Eid 2026-11-22 (to Marwan):** CRM sends the exchange rate it already has with the L/G (so the Draft passes trs_lg_validate). Probe P0b reads where CRM keeps it and its direction. Was: **P0 refused → Eid / Claude decide:** (a) CRM sends the Tender currency and L/Gs from CRM stay EGP only (a USD tender cannot get a bond from CRM), or (b) the Exchange_Rate rule in trs_lg_validate skips stage Draft and the Request After script checks the rate instead (the Treasury user enters the rate with the bank before Request). Marwan leans to (b): it keeps foreign-currency tenders possible and the check stays server-side before any journal.
2. **How CRM runs Release Requested / Cancel in Treasury (Awarded / Lost):** no Creator REST call for a blueprint transition found in the docs (searched 2026-11-22); `executeTransition` runs only inside Creator (P1: it runs the After script). Proposal: a system field `CRM_Action` on Letters_of_Guarantee (text, hidden / read-only) — CRM writes `Request_Release` or `Cancel` with zoho.creator.updateRecord; a Treasury On Success (Edited) workflow runs executeTransition and clears it. Not in the task → Eid OK needed.
4. **crm_conn in Treasury** (Treasury → CRM, trs_sync_tender): Marwan has no access to Connections → Eid: is it in Treasury, with Tenders UPDATE scope? (task: add it if missing).

## Test records (cleanup)
- Treasury L/G 5015998000000060002 (Draft Bid Bond, T1 run 1 — its Tender shows Status Draft with an empty ID) and L/G 5015998000000061002 (T1 run 2); probe P1 L/G (Advance Payment 1,000, Requested)
