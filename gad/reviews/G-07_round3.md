# G-07 — Round 3 (Eid approved 2026-11-04 14:54)
Round 2 verified via MCP (8 TEST Tenders match the report). Good work, and correct stop at RECORD_IN_BLUEPRINT.
Note: `conn_crm` has `ZohoCRM.modules.ALL` + `ZohoCRM.settings.ALL` (MCP), not users.READ only — please correct the report.
Deleting: also your own unused functions → ask Eid first and write the ID (HOW_WE_WORK).

| # | Decision |
|---|---|
| B1 | **Deal / Tender closing goes through Blueprint transitions, never a field update.** Ammar builds `shr_bp_transition(module, record_id, transition_name, data)` (task A-16, high priority). When A-16 is Ready: `tnd_close_deal` → `shr_bp_transition("Deals", deal_id, "Mark as Lost", {Reason_For_Loss__s: <Draft CQ-38>, Loss_Competitor: "N/A – Tender"})`; `tnd_sync_from_deal` → `shr_bp_transition("Tenders", tender_id, "Mark as Lost", {})`. Keep `// TODO A-16` until then. Check there is no loop: Deal Lost → Tender Lost → (Tender already Lost → skip). |
| B1-Draft | `Loss_Competitor` = `"N/A – Tender"` for No-Go / Cancelled / Lost from Tender — **Draft until CQ-38**. |
| B2 | Phase checks on transitions: add 2 fields to the Tender (System Info, Read Only): **Compliance Complete** (`Compliance_Complete`, Checkbox) and **Award Letter Uploaded** (`Award_Letter_Uploaded`, Checkbox). A function (from the existing `WF_Tenders_CreateEdit_GoNoGoScore` workflow or one new Tenders Edit workflow) sets them: Compliance_Complete = ≥ 1 row and every row has Compliance Status + Datasheet; Award_Letter_Uploaded = Award_Letter not empty. Transition **Submit Envelopes** Before criteria: Compliance_Complete = true. **Award Tender** Before criteria: Award_Letter_Uploaded = true. Keep `tnd_validate_phase` for normal Edit. **Not Verified:** an edit workflow fires when only a file is uploaded / a subform row changes — test first and report. |
| B3 | Record Locking Configuration on Tenders: lock the record when Tender_Phase = Envelopes Submitted (and later phases); **Fields allowed to be modified** = every field except the Compliance Matrix. **Test before saving for good:** next transitions (Mark as Technically Qualified, Award Tender) and the Award Letter upload still work on a locked record. If not → stop and report. |
| Tests | Re-run G07-T3 and Q14 **through the transitions** (must be refused / not shown). G07-T2 + the 4 close-deal tests after A-16. |
