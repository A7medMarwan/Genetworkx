# Report — G-07 — Round 3 (answers of 2026-11-04 14:54 applied)
Developer: Gad · Date: 2026-11-04 · Status: Partial
Full task report: `gad/reports/G-07_report.md` (updated the same day). This file lists exactly what was done for each round-3 item, what was tested, and what still needs a decision.

## Summary
- **B2 done and tested:** two RO flags + their own workflow + Before criteria. G07-T3 and Q14 now **PASS through the transitions**.
- **B3 tried and stopped:** a locked Tender hides all its Blueprint buttons → Automatically turned OFF, as you asked ("if not → stop and report").
- **B1 done and tested** (after A-16 Ready): Tender → Deal and Deal → Tender closing run the "Mark as Lost" transition through `shr_bp_transition`. G07-T2 + the 4 close-deal tests PASS, no loop.
- **Fixed while testing:** GM Go Decision After-action (GM Decision = Go) was missing; Mark as Lost / Cancel Tender were offered from RFP Study only.
- **Report corrected:** `conn_crm` scopes.

## Item by item
| # | Your decision | What I did | Result |
|---|---|---|---|
| Note | `conn_crm` = `ZohoCRM.modules.ALL` + `ZohoCRM.settings.ALL` | Corrected in `G-07_report.md` | Done |
| Note | Deleting own unused functions → ask first, write the ID | Noted. Nothing deleted in round 3. (The first Standalone `tnd_close_deal` was deleted in round 2, before this note; its ID was not recorded) | — |
| B1 | Closing through Blueprint transitions with `shr_bp_transition` (A-16) | `tnd_close_deal`: `shr_bp_transition("Deals", deal_id, "Mark as Lost", {Reason_For_Loss__s: <Draft CQ-38>, Loss_Competitor: "N/A – Tender"})`. `tnd_sync_from_deal`: `shr_bp_transition("Tenders", tender_id, "Mark as Lost", {})`. Both check the return = "OK" (A-16 report) and skip a record already closed | Done — PASS (see Tests). No loop: each Deal has Stage History = 2 (created + one closing transition) |
| B1-Draft | Loss_Competitor = "N/A – Tender" (Draft, CQ-38) | In `tnd_close_deal` data | Shown on Deals 9–11 |
| B2 | 2 RO checkboxes in System Info, set by a function; Before criteria on Submit Envelopes / Award Tender; keep `tnd_validate_phase` | Fields `Compliance_Complete` + `Award_Letter_Uploaded` (Checkbox / Boolean, System Info, Read Only on the 10 non-Administrator profiles). Function `tnd_set_phase_flags` (Automation). **New workflow** `WF_Tenders_CreateEdit_PhaseFlags` (Tenders, Create or Edit, repeat on every edit, all Tenders) — a 2nd Function action is greyed out in `WF_Tenders_CreateEdit_GoNoGoScore`. Before criteria: Submit Envelopes = `Compliance Complete IS true`; Award Tender = `Award Letter Uploaded IS true`. `tnd_validate_phase` kept for Edit | Done — PASS (see Tests). Not Verified point answered: the edit workflow **does** fire when only a subform row changes or only a file is uploaded |
| B3 | Lock from Envelopes Submitted; allowed = every field except the Compliance Matrix; test transitions + upload first | Rule `LockTendersFromEnvelopesSubmitted`: Tender Phase IS Envelopes Submitted, Technically Qualified, Awarded; All Profiles; Restricted action Edit; "Lock existing records" unticked; allowed = all 20 fields in the list (no subform is offered there) | **FAIL — stopped.** Locked record shows no Blueprint buttons. Automatically turned OFF; Manually stays Enabled (as before) |
| Tests | Re-run G07-T3 and Q14 through the transitions | Done | PASS |

## Found and fixed while testing (BP_Tenders_Phase)
| What | Before | Now |
|---|---|---|
| GM Go Decision → After | **Empty** — GM Decision was not set to Go (my round-2 report said it was) | Field update `GMDecision`: GM Decision = Go. TESTED on `TEST G07 Deal 8` → Go. `TEST G07 Deal 6` and `Deal 7` passed the button before the fix and keep GM Decision empty |
| GM No-Go Decision → After | Field update `GM Decision NO-Go` (GM Decision = No-Go) + `tnd_close_deal` | Checked, no change |
| Common `Mark as Lost` / `Cancel Tender` | Offered from RFP Study only (a Tender in Go Decision showed "No next Action(s) available") | "Include all states": Go Decision, Envelopes Submitted, Technically Qualified added (RFP Study already). Needed so `shr_bp_transition` can close the Tender from any open phase (B1). Awarded **not** added — see Questions |

## Tests (2026-11-04)
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| B2 flags — row added | PASS | `TEST G07 Deal 7`: row with Compliance Status + Datasheet → Compliance_Complete ✓ (subform-only edit fired the workflow) |
| B2 flags — row deleted | PASS | `TEST G07 Deal 6`: row deleted → Compliance_Complete ✗. Removing only the Datasheet is refused by the layout (mandatory, D10) |
| B2 flags — Award Letter | PASS | `TEST G07 Deal 7`: Award Letter uploaded → Award_Letter_Uploaded ✓ (file-only edit fired the workflow) |
| G07-T3 through the transition | PASS | `TEST G07 Deal 6` in Go Decision, empty matrix → Submit Envelopes not shown ("View configured actions" lists it → hidden by the criteria) |
| Submit Envelopes with a complete matrix | PASS | `TEST G07 Deal 7` → shown → Envelopes Submitted → Mark as Technically Qualified |
| Q14 through the transition | PASS | `TEST G07 Deal 7` Technically Qualified, no Award Letter → Award Tender not shown; after upload → shown → Award Value + Award Date → Awarded |
| GM Go Decision sets GM Decision = Go | PASS | `TEST G07 Deal 8` (Tender auto-created by `WF_Deals_Create_Tender`) |
| B3-1 lock applies from the transition | PASS | `TEST G07 Deal 6`: Submit Envelopes → Envelopes Submitted + 🔒 "Record is locked" |
| B3-2 Compliance Matrix not editable | PASS | Edit button gone |
| B3-3 allowed field editable | PASS | Booklet Cost changed and saved (1,222.00) |
| B3-4 Mark as Technically Qualified on a locked record | **FAIL** | No transition buttons at all on the locked record |
| B3-5 Award Letter upload / B3-6 Award Tender on a locked record | NOT RUN | Stopped after B3-4 |
| B3 rollback | PASS | Automatically OFF → `TEST G07 Deal 6` unlocked, Mark as Technically Qualified / Mark as Lost / Cancel Tender back |
| G07-T2 (B1) | PASS | `TEST G07 Deal 9`: GM No-Go Decision → Tender No-Go, GM Decision No-Go; Deal Closed Lost, Reason For Loss Other, Loss Competitor N/A – Tender |
| Cancel Tender → Deal (B1) | PASS | `TEST G07 Deal 10`: Tender Cancelled → Deal Closed Lost, Budget Cancelled, N/A – Tender |
| Tender Mark as Lost → Deal (B1) | PASS | `TEST G07 Deal 11`: Tender Lost → Deal Closed Lost, Competitor, N/A – Tender |
| Deal Mark as Lost → Tender (B1) | PASS | `TEST G07 Deal 12`: Deal Mark as Lost by hand (Competitor) → Tender Lost (modified by GNetworkx through the API) |
| No loop (B1) | PASS | Stage History = 2 on Deals 9–12; Tenders end in one state |

## Observed (new)
- A locked record hides all its Blueprint buttons, even when the blueprint field (Tender Phase) is in "Fields allowed to be modified".
- "Fields allowed to be modified" lists only normal fields — no subform. On a locked record both subforms (Compliance Matrix and GoNoGo) are locked.
- Turning Automatically OFF unlocks the auto-locked records at once; the rule section disappears from the page (whether the rule is kept: Not Verified).
- A workflow takes only one Function action (the 2nd is greyed out).
- A Tenders edit workflow fires on a subform-only change and on a file-only upload.
- Common transitions are offered only from the states ticked under "Include all states".
- Administrator keeps Read and Write on the RO flags, so an Administrator can tick a flag by hand and pass the Before criteria; the next save resets it through the workflow.

## Questions / blockers
1. **B3 locking — which way?** A locked Tender can never leave Envelopes Submitted. Options: (a) lock only from **Awarded** (final phase); (b) no automatic lock — Compliance Matrix stays editable after Envelopes Submitted; (c) another way.
2. **Mark as Lost / Cancel Tender from Awarded?** Now available from RFP Study → Technically Qualified. Add Awarded too?
3. **RO flags and Administrator** — Administrator can tick them by hand. OK as is?
4. **M-16 still needed?** The Deal now goes through its own Mark as Lost, so `dl_mark_as_lost` (M-02) runs as its After-action. If it already closes the open quotes, the `// TODO M-16` call in `tnd_close_deal` is not needed (not tested: no TEST quote on these Deals).
5. **Sent-quote condition** for Envelopes Submitted (task Build, Q4) is still not built.
6. **A-06** (GM exception rule) still waiting.

## Code changed (`src/deluge/`)
| File | Change | Status |
|---|---|---|
| `tnd_set_phase_flags.dg` | New (B2) | TESTED |
| `tnd_close_deal.dg` | v2: `shr_bp_transition` on the Deal (B1) | TESTED |
| `tnd_sync_from_deal.dg` | v2: `shr_bp_transition` on the Tender (B1) | TESTED |

## Placeholders still open
- (none)
