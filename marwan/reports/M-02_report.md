# Report — M-02 — Deal Blueprint + Mark as Lost
Developer: Marwan · Date: 2026-11-02 · Status: Done

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| BP_Deals_Stage | blueprint | `BP_Deals_Stage` | Governs stage transitions for Deals[cite: 32]. |
| Move to Solution Design | blueprint transition | `Move_to_Solution_Design` | Discovery → Solution Design. Requires MOM attachment (≥1). Field update sets Solution Phase = BoM in Progress[cite: 32]. |
| Mark as Lost | blueprint common transition | `Mark_as_Lost` | From Discovery & Solution Design → Closed Lost. Mandatory fields: Reason For Loss (`Reason_For_Loss__s`) and Loss Competitor (`Loss_Competitor`)[cite: 32]. |
| dl_on_solution_design | custom function | `dl_on_solution_design` | Executed after Solution Design transition to log governance event[cite: 32]. |
| dl_mark_as_lost | custom function | `dl_mark_as_lost` | Closes open related quotes, syncs tender if applicable, and logs governance event[cite: 32]. |
| tnd_sync_from_deal | standalone function (stub) | `tnd_sync_from_deal` | Stub for tender synchronization. |
| shr_gov_log_event | standalone function (stub) | `shr_gov_log_event` | Stub for governance logging. |

## Deviations from the task
- Tender Phase Go Decision check skipped temporarily as the `Tenders` module (`G-07`) is not built yet[cite: 20, 32].

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| M02-T1 | PASS | Blocked transition when MOM attachment was missing[cite: 32]. |
| M02-T2 | NOT RUN | Tender deal validation pending `Tenders` module creation[cite: 20, 32]. |
| M02-T3 | PASS | Required Reason For Loss and Competitor fields; successfully closed related open quotes[cite: 32]. |

## Questions / blockers
- None.

## Placeholders still open
- (none)