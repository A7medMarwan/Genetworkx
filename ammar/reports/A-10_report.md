# Report — A-10 — Contacts
Developer: Ammar · Date: 2026-11-08 · Status: Partial (all built; A10-T1 PASS; two points Not Verified, see Questions)

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| Normalise Mobile + Phone | Function (Automation, Int `contact_id`) | `con_normalize_phone` | Reads the Contact, passes Mobile and Phone through `shr_e164(x, "+20")`, updates only when a value changed (loop guard). Code in `src/deluge/con_normalize_phone.dg`. |
| Normalise trigger | Workflow rule (Contacts) | `WF_Contacts_CreateEdit_NormalizePhone` | Create or Edit, all contacts, executes whenever, instant action = `con_normalize_phone`. |
| Duplicate Mobile on Create | Function (Validation Rule) + validation rule on field `Mobile` (Save Only) | `con_validate_mobile` | Create only (no record id). Compares the new Mobile in E.164 and as typed against Contacts. Message `Exists: <Full_Name> (<id>)`. |
| Duplicate Email on Create | Function (Validation Rule) + validation rule on field `Email` (Save Only) | `con_validate_email` | Create only. `searchRecords` on `Email:equals`. Message `Exists: <Full_Name> (<id>)`. |

No new fields (standard fields only: Email, Mobile, Phone).

## Deviations from the task
(none)

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| A10-T1 | PASS | `TEST_A10_1` (ali.test@example.com) saved; a second Contact with the same Email blocked: `Exists: TEST_A10_1 (7668347000001108239)` |
| A10-T2 (Mobile → E.164) | PASS | `TEST_A10_2`: `01001234567` → `+201001234567` after save (visible after refresh, not instantly). Repeated: `TEST_A10_3` `01223334445` → `+201223334445`; `TEST_A10_4` `01112223334` → `+201112223334` |
| A10-T3 (Email in capitals) | PASS (blocked) — see Questions 2 | `ALI.TEST@example.com` blocked, but with Zoho's own text "Duplicate values are not allowed. An existing contact with the same Email has been found", not with our `Exists:` message |
| A10-T4 (Mobile duplicate, typed `010 0123-4567`) | PASS | Blocked: `Exists: TEST_A10_2 (7668347000001108244)` |
| A10-T5 (Phone → E.164) | PASS | `TEST_A10_5`: Phone `01223334445` → `+201223334445`, Mobile empty |
| Edit of an existing Contact (normalise on Edit) | PASS | 2026-11-08 (Eid's follow-up): `TEST_A10_1` Mobile changed to `01012345678` → `+201012345678` after save. The duplicate check is on Create only (by design). |
| API / Import write | NOT RUN | Not Verified that the validation rules run on API / import (A-08: they do not) |

Test records left in the org (not deleted): `TEST_A10_1` … `TEST_A10_5`.

## Questions / blockers
1. **Function prefix:** NAMING_STANDARD has no prefix for Contacts. I used `con_` (same logic as `acc_`). Confirm or give the right one.
2. **Email duplicate:** the field `Email` on Contacts has **"Do not allow duplicate values" ON** (Observed in Layouts › Email Properties; I do not know who enabled it). Zoho's own check therefore blocks duplicates, case-insensitively (T3), and in T3 its message was shown instead of ours. Not Verified: that `con_validate_email` alone ignores upper/lower case. Do we keep Zoho's check on, or switch it off so only `Exists: <name> (<id>)` shows? I did not change it (not in the task).
3. **Order "Email then Mobile":** Zoho allows one validation rule per field, so Email and Mobile are two independent rules, not one function with a fixed order. OK?
4. **Country code:** `"+20"` is passed in the code as written in the task; there is no `Cfg_Settings` key for it (same as A-08).
5. **UI only:** validation rules do not run on API / import writes (A-08 Observed). Not tested here. Is UI only enough?

## Placeholders still open
- (none)
