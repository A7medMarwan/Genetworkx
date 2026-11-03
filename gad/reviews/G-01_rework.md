# G-01 — Rework (review 2026-11-03 12:30, Eid + Claude)
Status: **Rework**. Rewrite the report from **what you actually did in the org**. Push to your branch → same PR #28.

## What the org shows (MCP)
- Kiosk `TEST-Kiosk-Pick` on Deals (created 10:19) — **not in your report**.
- Quotes `TEST_Product` (11-02 15:48) and `testgad` (11-02 17:09) — **not in your report**.
- Wizard `TEST_Account_Wizard` on Accounts, 3 screens — ✔ correct.
- Account created through the wizard is `Test gad 2` — your report says `TEST Account Wizard` (does not exist).

## Problems in the report
| # | Problem |
|---|---|
| 1 | "Check 1 = Multi-layout" and "Check 2 = Layout rules" are **not in the task** and are marked PASS. The task's Check 1 = **Quote tax base + PDF**, Check 2 = **Kiosk multi-pick**. |
| 2 | "Deviations: None" — not true. |
| 3 | Names: everything you create must start with `TEST_` (`testgad`, `Test gad 2` do not). Do **not** rename/delete now — just list them exactly as they are. |

## What to deliver
| Check | Answer these (from what you saw) |
|---|---|
| **1 — Quote tax + PDF** (open `gad/tasks/G-01.md`, Check 1) | a) Tax applied on the **line** or on the **whole Quote**? Which one does the org use? b) Line Total includes the tax? c) Tax calculated on List Price × Qty (after discount) or on your formula field? d) Formula field allowed in Quoted Items? e) PDF: can it hide List Price and show the selling price? f) Layout B (List Price = selling, Unit_Cost hidden): tax + PDF correct? Write the numbers (Amount, Discount, Tax, Total) for each Quote. |
| **2 — Kiosk** | Can the kiosk list the Deal's related records, let the user tick several, and pass the IDs to a function? What did `TEST-Kiosk-Pick` actually do? Limits? |
| **3 — Wizard** | Keep (it's correct) — fix the record name. |

Each answer: **Observed** (you saw it) or **Not Verified** (couldn't test — say why). A check you did not finish = NOT RUN, not PASS.
List every item you created (module, exact name, ID) for G-13.
