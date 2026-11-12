# Marwan — review 2026-11-12 14:55 (Claude, MCP) — PR #146
## M-05 — **Verified**
Observed: BOM-0004 modified 2026-11-12 14:36 by Esmail (collaborator) → Vendor Quote saved (test 2 re-run). Good debugging: the real cause was the validation rule (`Status_Reason` sent empty by the page), not BoM Type as the review guessed — my inference was wrong.
- Q5 (a collaborator can clear Target Quote / Notes / Status Reason): accepted as a known limit (low risk; Deal and BoM Type stay protected). (Claude — delegated)
- 2c (BoM Type change by a collaborator) NOT RUN: accepted — the compare for filled values is unchanged.
- Lesson (Observed): editing a validation-rule function in Developer Hub → Functions did not change the code the rule runs; paste it from inside the rule. → added to project lessons.
- Delete `bom_debug_save_probe` + the DEBUG copies when M-05 is Ready (Wave 2).
## M-13 follow-up — **Verified**
Observed: `qte_create_negotiation_clone` in the org = one-line wrapper of `qte_copy_quote`; `QT-2026-0026-V5-Clone-V1-Clone-V1-Edit-V1` (Draft, Parent = the Edited quote) exists.
- Q5 return `OK: <subject>`: accepted (no caller change); Gad reads the new quote by Parent_Quote + subject.
- Q6: known limit (M-11), accepted.
- Q7: G-09 is for quotes accepted **through the Blueprint** (all quotes in production); old test quotes outside the process are ignored. (Claude — delegated)
- `QT-2026-0045-V1-Edit-V1` 7668347000001629001 (made by mistake on Gad's G09-T2 record) + `test_m13_edit_copy` → your Wave 2 list.
