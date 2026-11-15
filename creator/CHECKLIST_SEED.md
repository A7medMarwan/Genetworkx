# Checklist seed — Field Visits (for V-01 Checklist_Templates)
Copied by Claude 2026-11-15 from Eid's source files (wording exact). Input types / Min / Max = **Proposed** (Claude) unless marked.

## Template 1 — "Default (client)" · Applies_To = Visit
Source: `client refrence/ITSM_Workflow_Matrix_Complete.xlsx`, sheet **Visit Plan Checklist** (all Required = Yes in the source).
| Order | Item | Required | Input_Type (Proposed) |
|---|---|---|---|
| 1 | Visit objective confirmed | Yes | Yes-No |
| 2 | Customer-requested tasks reviewed | Yes | Yes-No |
| 3 | Assigned Technical Engineer confirmed | Yes | Yes-No |
| 4 | Visit date, time and location confirmed | Yes | Yes-No |
| 5 | Required equipment/devices checked | Yes | Yes-No |
| 6 | Technical tasks completed | Yes | Yes-No |
| 7 | Customer-requested tasks completed | Yes | Yes-No |
| 8 | Issues/observations documented | Yes | Yes-No |
| 9 | Actions taken documented | Yes | Yes-No |
| 10 | Customer confirmation obtained | Yes | Yes-No |
| 11 | Technical Engineer sign-off completed | Yes | Yes-No |
| 12 | Customer sign-off completed | Yes | Yes-No |
| 13 | Visit status updated | Yes | Yes-No |
| 14 | Completed checklist stored/attached | Yes | Yes-No |

## Template 2 — "Site Health Audit (BRD)" · Applies_To = Visit
Source: BRD US-5.3 (VST-03), acceptance criteria 1–3 ("all 14 mandatory" → Required = Yes).
| Order | Item | Required | Input_Type | Min / Max |
|---|---|---|---|---|
| 1 | Site Access Clearance | Yes | Yes-No | |
| 2 | Client PoC Alignment | Yes | Yes-No | |
| 3 | Ambient Temperature | Yes | **Number** (°C — BRD AC2) | **Open (Eid)** — BRD says "valid physical ranges", no values |
| 4 | Humidity & Cleanliness | Yes | Yes-No | |
| 5 | Rack Cabling Hygiene | Yes | Yes-No | |
| 6 | PDU Power Distribution | Yes | Yes-No | |
| 7 | UPS Health & Battery Runtime | Yes | **Number** (Battery Health % — BRD AC2) | 0 / 100 (percent) |
| 8 | Generator/ATS Power Backup | Yes | Yes-No | |
| 9 | Server Hardware LED Diagnostics | Yes | Yes-No | |
| 10 | Core Switch & Firewall Status | Yes | Yes-No | |
| 11 | Patch Panel Labeling & Port Integrity | Yes | Yes-No | |
| 12 | SAN/NAS Storage Drive Status | Yes | Yes-No | |
| 13 | Local Backup Appliance State | Yes | Yes-No | |
| 14 | Time-stamped Photographic Evidence with PoC Sign-Off | Yes | **Photo** (≥ Min_Photos = 2: Server Rack Front + Back — BRD AC3) | |

Open (Eid / client): BRD AC2 also asks for **UPS load runtime** and **HVAC status** as inputs, but they are not separate points in the 14 → one extra Number row (runtime, minutes) + one Yes-No row (HVAC OK) under point 7 / 3, or keep them inside point 7 / 3? Until answered: seed the 14 rows only.

## Template 3 — Equipment (Applies_To = Equipment)
No source rows — empty until Eid / Operations send the pre-departure list (client sheet task "Provide Visit Plan & Checklist Sheets" = Operations, Status TBD).
