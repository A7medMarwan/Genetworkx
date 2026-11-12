# Report — M-05 — BoMs module + subforms + permissions
Developer: Marwan · Date: 2026-11-04 (follow-up 2026-11-10, rework 2026-11-12) · Status: Review (rework 2026-11-12: Status_Reason false positive in bom_validate_edit fixed, test 2 re-run PASS)

## Built
| Item | Type (module/field/function/workflow/blueprint/button/config row) | Actual API name | Notes |
|---|---|---|---|
| Waste % | field (Percent) on Products | `Waste_Percent` | Default 0. |
| Item Type | field (Pick List) on Products | `Item_Type` | Goods · Service, mandatory. |
| Default Billing Type | field (Pick List) on Products | `Default_Billing_Type` | One-time · Recurring, default One-time. |
| Business Line | field (Pick List, Global Set Business_Line) on Products | `Business_Line` | Global Set from A-03. |
| Books ID | field (Single Line 30) on Products | `Books_ID` | RO non-Admin. Filled by Gad in G-02 (Products sync). |
| BoMs | module (custom) | `BoMs` | Singular BoM. |
| BoM No | primary field (Auto-Number BOM-0001) | `Name` | Hidden on create/edit (Zoho). |
| Deal | Lookup → Deals | `Deal` | Mandatory. BoM Info. |
| BoM Type | Pick List | `BoM_Type` | Standard (default) · Supplementary, mandatory. |
| Target Quote | Lookup → Quotes | `Target_Quote` | |
| BoM Status | Pick List | `BoM_Status` | Draft (default) · Pending Approval · Completed · Cancelled. RO non-Admin. **Not mandatory**: Zoho does not allow mandatory + read only together; default Draft fills it on create. |
| Collaborators | Multi-User | `Collaborators` | |
| BoM Owner | standard | `Owner` | Creator owns the BoM. |
| Total Cost | Currency | `Total_Cost` | Totals, RO non-Admin. |
| Notes | Multi-line Small | `BoMs_Notes` | Zoho refused the label "Notes" (system keyword — related list) → closest label used (FIELD_DICTIONARY header rule). |
| Status Reason | Multi-line Small | `Status_Reason` | Notes section. |
| BoM Items | subform | `BoM_Items` | Primary field Product. Fields: `Line_No` (Number, req) · `Product` (Lookup Products, req) · `Qty` (Decimal, req) · `Waste_Percent` (Percent, RO) · `Qty_incl_Waste` (Decimal, RO) · `Selected_Vendor` (Lookup Vendors, RO) · `Vendor_Unit_Price` (Currency, RO) · `Line_Cost` (Currency, RO). |
| LR BoMs TargetQuote | layout rule | `LR BoMs TargetQuote` | BoM Type is Supplementary → show Target Quote. Zoho refuses `_` in layout rule names → spaces. |
| Profile permissions (BoMs) | profiles | — | Pre_Sales_Engineer, Sales_Representative, Sales_Manager: View/Create/Edit. **Procurement: View/Edit** (Eid answer Q5). Other 6 non-Admin profiles: View. Delete OFF for every non-Admin profile. **Export and Import OFF on BoMs for all 10 non-Admin profiles** (review 2026-11-05: Export was ON for Procurement; Import turned off too). The Zoho system profile "Standard" cannot be changed (system-defined) — not used. |
| Data sharing (BoMs) | org setting | — | Private. |
| bom_validate_create | validation rule (function, on field Deal, Save Only) | `bom_validate_create` | Phase + creator role (Cfg_Opportunity_Types.BoM_Creator) on create. Code: `src/deluge/bom_validate_create.dg`. |
| bom_validate_edit | validation rule (function, on field BoM Type, Save Only) | `bom_validate_edit` | Draft only; owner / Admin all; collaborators header unchanged; others blocked. Zoho: one validation rule per field → second rule on BoM Type. Code: `src/deluge/bom_validate_edit.dg`. |
| bom_share_collaborators | function (automation, `Int bom_id`) | `bom_share_collaborators` | Reads Collaborators via API v6 (getRecordById returns null for Multi-User — Observed) and shares the BoM `read_write`, `type private`, `shared_with {id, type users}` with each collaborator except the owner (`POST /crm/v6/BoMs/{id}/actions/share`, conn_crm). **Q4 revoke:** reads the current shares (`GET …/actions/share`); same set → does nothing; different → `DELETE …/actions/share` (revokes all shares of the BoM, also manual ones) then POST the current list. Code: `src/deluge/bom_share_collaborators.dg`. |
| WF_BoMs_CollaboratorsChange_Share | workflow (BoMs, Create or Edit, all BoMs) | `WF_BoMs_CollaboratorsChange_Share` | Function `bom_share_collaborators`, bom_id = BoMs - BoM Id. Runs on every save: Zoho does not offer a Multi-User field in "Specific field(s) gets modified" (Observed) → the function skips when nothing changed. |
| conn_crm scope | connection (owned by A-05/A-06) | `conn_crm` | Scope `ZohoCRM.share.ALL` added (task Clarification), connection re-authorized. Ammar informed. |
| bom_validate_items / bom_validate_items_edit / bom_validate_items_clone | Client Script (BoMs, Standard, Create / Edit / Clone page, Page Event onSave) | `bom_validate_items`, `bom_validate_items_edit`, `bom_validate_items_clone` | Qty > 0 on every item line; on edit a collaborator (not owner / Admin) cannot change BoM Items (Line No, Product, Qty). UI only (does not run on API / import). Code: `marwan/client_scripts/bom_validate_items.js` (same code in all 3 scripts). |
| Vendor Quotes | subform | `Vendor_Quotes` | Primary field Vendors. Fields: `Line_No` (Number, req) · `Vendors` (Lookup Vendors, req) · `Unit_Price` (Currency, req) · `Vendor_Notes` (Single Line 255). |

## Deviations from the task
- `BoM_Status` not mandatory (Zoho: mandatory and read only cannot be combined); default Draft.
- Zoho default fields `Currency` and `Exchange_Rate` cannot be removed (multi-currency org + Currency field Total_Cost). Email / Secondary Email / Email Opt Out → Unused (not deleted).
- Notes field API name `BoMs_Notes` (label "Notes" refused by Zoho).
- Vendor_Quotes: `Vendors` instead of Vendor (name reserved by Zoho), `Vendor_Notes` instead of Notes.
- Zoho requires a primary field per subform: Product (BoM Items), Vendors (Vendor Quotes).

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| M05-T1 | PASS | 2026-11-04, Ammar Esmail moved to a non-Admin profile for the test and added to Collaborators of `BOM-0001` (owner Ahmed marwan). Changed Qty → Save refused: "Collaborators can edit Vendor Quotes only." (Client Script `bom_validate_items_edit`). |
| M05-T2 | PASS | Same user / BoM: added a Vendor Quotes row → saved. Needed 3 fixes first — see "Fixes after the collaborator test". |
| M05-T3 | PASS | `TEST M05 Deal 1` (not BoM in Progress) → new Standard BoM refused: "A BoM can be created only when the Deal is in BoM in Progress." |
| Create OK | PASS | `TEST M04 Deal 1` (BoM in Progress) → `BOM-0001` created (1 item `TEST M05 Product 1`, 1 vendor quote `TEST M05 Vendor 1`). |
| Qty > 0 (validation rule) | FAIL (Zoho limit) | `BOM-0001` Qty changed to 0 → saved. Same Finding → moved to Client Script. |
| Qty > 0 (Client Script) | PASS | Create page and Edit page (`BOM-0001`): Qty 0 → "Qty must be greater than 0 on every item line.", not saved; Qty 2 → saved (Admin passes). Client Script does not run on Quick Create (Zoho FAQ) → full Create page only. Clone page script added and checked in the preview (Qty 0 blocked). |
| Share with collaborators | PASS (call) / NOT RUN (real share) | `BOM-0002` (collaborators Mohamed Gad, Ammar Esmail): workflow called the function (Timeline). Execute → API format accepted after 2 fixes (`type: private`, `shared_with`); final answer `INVALID_DATA — cannot share to the user` for both. Both users have the Administrator profile (checked) — Admins see every record, so Zoho refuses to share to them. A real share needs a non-Admin user. |
| Share — revoke call (Q4) | PASS (call) / NOT RUN (real) | `BOM-0004` + Mohamed Gad (Admin) via Execute: GET shares → 204 (none); DELETE without shares → 400 "No sharing through this record is available to revoke" (now skipped when there is no share); POST → "cannot share to the user" (Admin). Real add / remove needs a non-Admin user. |

### Finding — validation rules do not see subform data (Observed 2026-11-04)
- Zoho allows one validation rule per field; a function rule must pick a field → `bom_validate_create` on Deal, `bom_validate_edit` on BoM Type, both "Save Only".
- Debug message inside `bom_validate_edit` (removed after the test), on `BOM-0001` with only Qty changed: the rule **runs** on edit, `record` has the header fields and `id` (keys: Status_Reason, Owner, BoM_Status, BoMs_Notes, Deal, Name, Target_Quote, BoM_Type, Connected_To__s…) but **`BoM_Items` = null**. Reading `crmAPIRequest.body` gave no message at all (no data there).
- So: Draft-only, owner/collaborator/others and the header checks work; **checks on subform rows (collaborator changes items, Qty > 0) cannot run in a validation rule.**

### Fixes after the collaborator test (2026-11-04, all Observed with debug messages, removed after)
1. **Client Script — field names on the page:** subform rows read `Line_No` / `Qty` directly; `JSON.stringify` prints them without underscores (`LineNo`) — misleading.
2. **Client Script — fetched record:** in `ZDK.Apps.CRM.BoMs.fetchById` the lookups are **getter methods** (`Product()`, `Owner()`), not values → the script now calls them. Before: the saved Product read as empty → every collaborator save was refused (T2 failed). Also wrapped in try/catch: a script error used to block the save with no message.
3. **`bom_validate_edit` — request data:** the validation request sends `Collaborators` as `""` (text) and lookups as JSON text → "Mismatch of data type expression. Expected List but found String" (Functions → Failures). Now the Collaborators / items comparisons run only when a list is sent.


## Answers applied (`marwan/reviews/M-05_answers.md`, Eid 2026-11-04)
| # | Done |
|---|---|
| Q1, Q2 | Accepted as built. |
| Q4 | `bom_share_collaborators` now revokes and re-shares when the collaborators differ from the current shares (see Built). |
| Q5 | Procurement profile: Edit on BoMs. |
| Q3 / Q6 | Real share test (a) not visible before, (b) visible + adds a Vendor Quote after being added, (c) not visible after removal — **waiting for Eid** to move a user outside the owner's reporting chain (e.g. Gad) to a non-Admin profile. |

## Non-Admin session 2026-11-10 (Eid, `shared/TEST_SESSION_NON_ADMIN.md`)
Share (a) not visible before being added, (b) visible + Vendor Quote saved after being added (BOM-0004), (c) not visible after removal: **PASS** (Eid + MCP). One issue → follow-up below.

## Follow-up 2026-11-10: collaborator Qty change refused with no message (`marwan/reviews/M-05_followup-2026-11-10.md`)
**Cause (Observed).** BOM-0004 has 100 item lines (M-08 import). The temporary probe `bom_debug_save_probe` (onSave, Edit page, always stops the save) was run in the Client Script preview as Admin, one step at a time:

| Step | Result |
|---|---|
| Read the 100 page lines | 11–42 ms |
| `ZDK.Apps.CRM.BoMs.fetchById` | 0.4–1.4 s |
| Line No + Qty of the 100 saved lines | 0–1 ms |
| `Product()` getter on the 100 saved lines (what the old script did) | **Timeout**: no alert, save refused, nothing in the console |
| Properties of a saved line | The Product id is plain text under `_Product_Lookup_Id` (char codes 95.80…). `showAlert` displayed it as `ProductLookup_Id`, and reading that name gives undefined. |
| New compare (Line No \| `_Product_Lookup_Id` \| Qty, no getter) | Unchanged → `changed: false` (481 ms). Qty 2 → 4 → `changed: true` (655 ms). |

So each getter on a fetched line calls the server; 100 calls exceed the Client Script time limit, and Zoho stops the script before the `showAlert`.

**Fix (same behaviour, lighter check).** In `bom_validate_items.js` (same code in the Create, Edit and Clone scripts):
- The Product id of a saved line is read from the property found with `Object.getOwnPropertyNames` (name without `_`, lower case = `productlookupid`). There is no server call per line. The getter is used only if no such key exists.
- Owner and Admin are decided from the page with no server call.
- The whole script runs inside try/catch, so an error shows "BoM check failed: …" instead of blocking silently.
- Only one server read remains (`fetchById`), and only for collaborators.

**Not done as suggested:** the follow-up suggested comparing only the changed rows with onChange. Knowing which rows changed still needs the saved values, and keeping state between an onLoad/onChange script and onSave is Not Verified. Comparing 100 lines without getters takes under 5 ms, so the full compare stays on save.

| Test | Result | Note |
|---|---|---|
| Probe STOP 1–5 (Admin, preview, BOM-0004) | PASS (Observed) | See the table above. The probe is now **Inactive**; its code is in `marwan/client_scripts/bom_debug_save_probe.js` as the record. |
| Collaborator retest (non-Admin Ammar, BOM-0004): Qty change → message "Collaborators can edit Vendor Quotes only.", not saved; Vendor Quote → saved | **NOT RUN** | Waiting for Eid's profile change. |

### Session 2 — 2026-11-12 (Ammar Esmail, profile Pre-Sales Engineer, collaborator on BOM-0004)
| Test | Result | Note |
|---|---|---|
| Test 3: collaborator changes a line Qty → refused with a message | PASS | Client Script popup "Collaborators can edit Vendor Quotes only.", not saved. |
| Test 2: collaborator edits a Vendor Quote only → saved | **FAIL** | Not saved. The message "Collaborators can edit Vendor Quotes only." is shown **next to the BoM Type field** (validation rule, easy to miss when the user is down at Vendor Quotes). |
| Test 2 re-run after the fix (rule pasted from inside the BoM Type rule) | PASS | 2026-11-12, Ammar edits a Vendor Quote on BOM-0004 → saved. |
| Client Script on the test 2 save (temporary DEBUG copy of `bom_validate_items_edit`) | PASS (Observed) | "page rows 100 \| vendor rows 2 \| profile Pre-Sales Engineer \| fetchById +792 ms \| saved rows 100 \| keys +823 ms \| equal true \| … -> true". No Timeout; the follow-up fix works. |
| Cause (temporary DEBUG copy of `bom_validate_edit`) | Observed | "DEBUG header Status_Reason \| new(0)=[] \| old(4)=[test]": the request sends **Status_Reason empty** while the saved value is "test". Ammar did not touch it, so every collaborator save on a BoM with a Status Reason was refused. Why the page sends it empty for this profile (field permission / hidden) is Not Verified. |

**Observed:** editing `bom_validate_edit` in Developer Hub → Functions (audit 02:04 PM) did **not** change the code the validation rule runs; the rule still showed the old code. The debug copy took effect only when it was pasted from inside the rule (BoMs → Validation Rules → BoM Type → function).

**Fix (follow-up 2026-11-12):** `bom_validate_edit` compares a header field only when the request sends a **filled** value (`new_txt != "" && new_txt != old_txt`), the same "compare only what is sent" rule already used for Collaborators and BoM_Items. Code: `src/deluge/bom_validate_edit.dg` (TESTED: test 2 re-run PASS). Limit: a collaborator who **clears** Target Quote, Notes or Status Reason is not blocked (Deal and BoM Type are mandatory, so they cannot be cleared). → Question 5.


**Rework 2026-11-12 (`marwan/reviews/M-05_review-2026-11-12.md`):** the review inferred a BoM Type compare problem in the Client Script. The debug run above shows the real cause: the **validation rule** `bom_validate_edit` (attached to BoM Type, so Zoho shows its message in red on that field) refused because of **Status_Reason** (request empty, saved "test"). The Client Script compared the items correctly (equal true) and checks no header field.

| Review step | Result | Note |
|---|---|---|
| 1. Same type on both sides, values logged in a probe | Done | DEBUG copies of the Client Script and the rule (values above). Header fields are compared as stored text / lookup id; empty request value = not sent. |
| 2a. Collaborator: Vendor Quote saves | PASS | Test 2 re-run above. |
| 2b. Collaborator: Qty change refused | PASS | Test 3 (Client Script unchanged by this fix). |
| 2c. Collaborator: BoM Type change refused | NOT RUN | Needs a collaborator again (Ammar was removed in test 7). |
| 3. Delete `bom_debug_save_probe` | NOT RUN | Wave 2, after M-05 is Ready. |

Test record: BOM-0004, line 1 Qty changed during the probe runs. Restore it to the value in its Timeline.

## Questions / blockers
1. **Collaborator retest (follow-up 2026-11-10)**: needs Eid to switch Ammar to a non-Admin profile again.
2. **Real share test (Q3 / Q6)**: done 2026-11-10, PASS (see above).
3. **Workflow on every save:** Zoho has no "field modified" trigger for Multi-User → `WF_BoMs_CollaboratorsChange_Share` runs on each BoM save; the function only reads the shares (1 GET + 1 GET) when nothing changed.
5. **Clearing a header field (Session 2 fix):** with the fix, a collaborator can clear Target Quote, Notes or Status Reason without being blocked, because the request sends hidden fields empty and an empty value cannot be told apart from a cleared one. OK, or should these fields be Read Only for non-owner profiles?
4. **Revoke removes manual shares too:** a share the owner made by hand to a non-collaborator is removed on the next collaborator change. OK?

## Placeholders still open
- (none)
