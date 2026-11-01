# GNETWORX — System Overview (read this first)
Version: 2026-10-28 · Owner: Eid (TSK Global) · Status: Design agreed, not built

## 1. Who is the customer
GNETWORX is an Egyptian B2B **IT system integrator and managed-service provider**.
It sells to companies (banks, government, telecom, hospitality, oil & gas…).

Three **Business Lines**:
1. **Telecom & Cabling Infrastructure** — cabling projects (Cat6, fiber, racks), BoM with waste factor.
2. **Managed IT Services & Outtasking** — IT run for the customer under contract. Service models:
   **ITO: Dedicated** (engineer on site full time = outsourcing), **ITSM: Hybrid + Remote**, **ITSM: Remote Only**.
3. **Cloud & Cyber/Physical Security** — CCTV/NVR, firewalls, licenses, renewals.

Three **Opportunity Types** (how a sale runs): **Tender**, **ITSM** (outsourcing is inside ITSM), **Trading** (buy & resell).
One Deal = one Business Line. A customer opening work in another line = a new Deal.

## 2. How GNETWORX makes money (end-to-end flow)
Lead (round-robin to Sales, 4 working-hour SLA)
→ qualification (call outcomes + pre-analysis questionnaire / BANT)
→ convert: Account (Prospect) + Contact + Deal (stage **Discovery**)
→ Discovery meeting, MOM uploaded → **Solution Design**
→ one or more **BoMs** (items + vendor prices; system picks cheapest; GM approves) — ITSM: Pre-Sales, Trading: Sales
→ "Ready for Quotation" → **Quote** from selected BoMs (markup, discount, approval matrix, versions, negotiation clones)
→ customer accepts (Customer PO / signed quote / award letter) → gates (PO match, e-invoice data, credit)
→ **Create Sales Order**: SO + one **Purchase Order per vendor** (goods only, stock-checked) + **Service Agreement** for recurring lines
→ PO cycle → SO cycle → SO **Confirmed** → pushed to **Zoho Books** (SO then POs) → Deal **Closed Won**
→ recurring services billed by Books recurring invoices; renewals before contract end.

Tenders run the same commercial flow plus a **Tender** record (Go/No-Go by GM, compliance matrix, phases, bank guarantees in Creator).

## 3. Apps and who owns what
| App | Scope |
|---|---|
| **Zoho CRM** | everything above (this project phase) |
| **Zoho Books** | finance system of record: SO → invoice, POs → bills, recurring invoices, taxes (VAT 14%, WHT 1/3/5%), ETA e-invoice |
| **Zoho Creator** | field visits app (mobile), customer asset register (CMDB), bank guarantees app (existing) — later phases |
| Zoho Desk / Analytics / People | later phases (tickets, KPI reports, HR) |
| Zoho Projects | deferred |

## 4. Rules that apply to every task (non-negotiable)
1. **Source of truth order:** client sources → BRD → nothing else. Your task file already applies this. Do not reinterpret.
2. **No hardcoded numbers.** Every %, threshold, day count, rate, approver or matrix is read from a **config module / setting** (see CRM_DESIGN_SPEC §2).
3. **Use the shared functions** (SHARED_FUNCTIONS.md). Never write your own logging, retry, business-hours or Books-ID logic.
4. **Naming standard** (NAMING_STANDARD.md) for every module, field, function, workflow.
5. **Never invent** an API name, ID, connection, org value or business rule. Missing → write it in your report under *Questions* and stop that part.
6. **Drafted ≠ Tested.** A task is Done only when its acceptance tests ran and passed (verified in the org by Claude via MCP, confirmed by Eid).
7. Environment is **Development / not live**. Still: no bulk deletes or changes outside your task scope.
8. **Smart & simple.** No field, section, button or automation that is not used by a rule, a report or a user. Field + section order and labels follow UX_LAYOUT_STANDARD.md (labels must be clear to the client). Prefer no-code (layout rules, validation rules, blueprint) → Client Script (UX only) → Deluge.

## 5. Roles (users)
Managing Director / GM · Commercial Manager · Sales Manager · Sales Representative · Pre-Sales Engineer · Procurement ·
Operations Manager · Field Technical Engineer · Customer Service · Accountant · System Admin.

## 6. Glossary
- **BoM** — Bill of Materials: the technical solution + vendor costs. Owned by its creator. Approved by GM.
- **Customer PO** — purchase order document *the customer sends us*. **Purchase Order (PO)** — the order *we send a vendor*.
- **Prospect / Customer** — Account Type. Becomes Customer (and is created in Books) when the first SO is created.
- **Markup** — Selling = Effective Unit Cost × (1 + Markup %).
- **Margin Reduction %** — discount amount ÷ standard markup amount (basis of the approval matrix).
- **Solution Phase** — inside Solution Design: *BoM in Progress* → *Quotation*.
- **Governance Log** — immutable record of business events (approvals, overrides, breaches).
