# Report — A-15 — Reporting Hierarchy check + Pre-Sales sharing rule on Deals
Developer: Ammar · Date: 2026-11-04 · Status: Partial (sharing rule built and verified in the Data Sharing screen; A15-T1, T2, T3 NOT RUN — they need Eid to change a role/profile temporarily)

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| Deals sharing rule | Data sharing rule (Based on Record Owner) | `Deals_SalesBranch_to_PreSales` | Shared from: Role and Subordinates **Sales Manager** (`Sales_Manager`). Shared to: Role **Pre-Sales Engineer** (`Pre_Sales_Engineer`). Permission **Read Only**. Superiors Allowed: not ticked (screen shows "Excluded"). Status: on. Zoho message after saving: "Deals sharing rules execution completed successfully." |

Checked on the Data Sharing Settings screen: Default Organization Permissions are still **Private** for Leads, Accounts, Contacts, Deals, Campaigns, Tasks, Meetings; the Sharing Rules tab shows exactly one rule (Deals, 1). No other rule was added.

## Deviations from the task
- The rule name is not given in the task (Zoho requires one): `Deals_SalesBranch_to_PreSales` was chosen.
- Options Zoho offered, as the task asked to report: "Records Shared From": Groups, Roles, Roles and Subordinates; "Records Shared To": Groups, Roles, Roles and Subordinates, All Users. "Roles and Subordinates" exists, so no change of approach was needed.
- "Records Shared To" = Roles (not Roles and Subordinates): `Pre_Sales_Engineer` has no subordinate role in the org (reports to `Commercial_Manager`).

## Tests
| Test ID | Result (PASS / FAIL / NOT RUN) | Note (optional: test record name) |
|---|---|---|
| A15-T1 | NOT RUN | Needs Eid to set Ammar's profile + role = Pre-Sales Engineer and a TEST Deal owned by Marwan (role Sales_Representative or Sales_Manager, set by Eid). All active users are Administrator now, so they see every Deal. |
| A15-T2 | NOT RUN | Same user, a Deal owned by an Admin / another branch user: expected not visible. |
| A15-T3 | NOT RUN | Checks 1 to 3 below need the same temporary role changes. |

## Checks (A15-T3), status
1. Does a manager see the records of all users below him in the chain or only direct reports? **NOT RUN** (Not Verified). Needs users in a 3-level Reporting To chain with different roles.
2. A user with no Reporting To: who sees his Deals? **NOT RUN.** Observed only the data: in the org today all users except Ahmed marwan (Reporting To = Ammar Esmail) have an empty Reporting To.
3. Does a Pre-Sales user (via the new rule) see the Deal's Account name/lookup or does he need Accounts shared? **NOT RUN.** Accounts stays Private; no Accounts rule was added.

## Questions / blockers
1. **Eid:** please set, temporarily, Ammar's role and profile to Pre-Sales Engineer, and the role of Marwan to Sales_Representative (or Sales_Manager) so A15-T1, T2 and T3 can run. Also say which Deal is the TEST Deal owned by an Admin for A15-T2.
2. The role hierarchy read from Zoho: CEO > Managing_Director_GM > Commercial_Manager > {Sales_Manager > Sales_Representative, Pre_Sales_Engineer}; Operations_Manager > Field_Technical_Engineer; Accountant, Procurement, Customer_Service under Managing_Director_GM. Pre_Sales_Engineer is a sibling of Sales_Manager (not above it), which is why the rule is needed.

## Placeholders still open
- None.

## Follow-up 2026-11-10 — Accounts sharing rule (Eid, `ammar/reviews/A-15_followup-2026-11-10.md`)
Reason: in the non-Admin session (2026-11-10) Pre-Sales could open the Deal but **not its Account** (A15-T3: no permission, Accounts is Private). Eid: Pre-Sales Engineer sees the Accounts of the Sales branch, Read Only.

| Item | Type | Actual name | Notes |
|---|---|---|---|
| Accounts sharing rule | Data sharing rule (Based on Record Owner) | `Accounts_SalesBranch_to_PreSales` | Shared from: **Sales Manager (Role and Subordinates)**. Shared to: **Pre-Sales Engineer (Role)**. Permission **Read Only**. Superiors: Excluded. Status: on (green). Built 2026-11-10 ~1:50 PM by Ammar. Zoho message after saving: "Accounts sharing rules execution completed successfully." Same pattern as `Deals_SalesBranch_to_PreSales`. |

Checked on the Data Sharing Settings screen (2026-11-10 1:53 PM): Default Organization Permissions: Leads, Accounts, Contacts, Deals, Campaigns, Tasks, Meetings, Cases, Solutions all **Private** (unchanged). Sharing Rules tab: **Accounts (1)** `Accounts_SalesBranch_to_PreSales`, **Deals (1)** `Deals_SalesBranch_to_PreSales`; nothing else was added or changed.

| Test | Result | Note |
|---|---|---|
| Accounts rule saved, executed, shown with the Deals rule | PASS (screen) | see above |
| Retest: Pre-Sales opens the Account of `TEST M03 Deal 1` → visible, Read Only | **NOT RUN** | needs the next non-Admin session (Eid swaps the profile / role) |
| A15 check 1 (multi-level visibility) | stays deferred | needs real users (Eid) |
