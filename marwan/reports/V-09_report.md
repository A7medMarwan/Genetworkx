# Report — V-09 — Geofence at Check In
Developer: Marwan · Date: 2026-11-18 · Status: Review — P1, T1–T4 PASS; T5 (location off) NOT RUN

## Docs
| Fact | Source | Evidence |
|---|---|---|
| Deluge number functions include sin, cos, asin, atan2, sqrt (radians); no PI constant (pi = 2·asin(1)) | [Deluge — Number functions](https://www.zoho.com/deluge/help/functions/number.html) · [cos](https://www.zoho.com/deluge/help/functions/number/cos.html) · [asin](https://www.zoho.com/deluge/help/functions/number/asin.html) · [atan2](https://www.zoho.com/deluge/help/functions/number/atan2.html) | Documented (sqrt / sin syntax inferred from the list — P1 probe) |
| Device location at Check In: vst_compute_checks (On Success during the Check In popup) fills Check_In_Location | V-02 C1 | Observed 2026-11-16 |

## Built
| Item | Type | Actual link name | Notes |
|---|---|---|---|
| Geofence_Mode | Settings row | Key `Geofence_Mode` | Value `Flag` (default, Eid 2026-11-18 11:15/11:16); `Block` = refuse |
| Geofence_Meters | Settings row (exists, V-01) | `Geofence_Meters` | 200 |
| Outside Site | Visits field, Decision box | `Outside_Site` | set by code (Flag mode) |
| Check-in Distance (m) | Visits field, Number | `Check_In_Distance` | written by code when both locations exist |
| vst_distance_m | function | `vst_distance_m` | haversine, metres |
| vst_geofence_check | function | `vst_geofence_check` | called last in the Check_In After |
| vst_after_check_in | Blueprint After (Check_In) | | + geofence call |
| Check-ins outside the site | report on Visits | | Outside_Site = true |
| Contracts without site location | report on Service_Contracts | | Site Lat is empty |

## Deviations from the task
- Field `Check_In_Distance` added: V09-T1 expects the distance "written" and the Ops report shows it.
- The optional button "Set site = my location" on the contract is not built (task: "Ops fills them (or presses a small button …)"); Ops type Site Lat / Lng.

## Tests
| Test ID | Result | Note |
|---|---|---|
| V09-P1 vst_distance_m (30, 31) → (30.003, 31) ≈ 334 m | PASS | Save & Execute → 334 (Marwan 2026-11-18). Argument type `float` (no `decimal` in Creator Functions — Observed). |
| V09-T1 site = office, Check In at the office → In Progress, distance written | PASS | 2026-11-18 (Marwan): SA-0012 Site = 30.012219, 31.430685 (the device point of the previous check-in, rounded to the 6 decimals the field accepts); visit **5015998000000044367** Check In from the same place → `geofence: INSIDE: 10 m`, In Progress, Check_In_Distance = 10, no flag. |
| V09-T2 site +0.003° lat, Mode Flag → accepted, Outside_Site, [SYS], report, Ops e-mail | PASS | 2026-11-18 (Marwan): SA-0012 Site Lat +0.003 (30.015219, 31.430685); visit **5015998000000044337** Check In from the same place → `FLAGGED: Checked in 331 m from the site (limit 200 m)`, In Progress, Outside_Site = true, [SYS] line, listed in report "Check-ins outside the site", Ops e-mail received. Earlier run: 2026-11-18 12:28 (Marwan): visit **5015998000000044397**, Check In far from the contract site (site = V-02 office point, device elsewhere) → `FLAGGED: Checked in 57678 m from the site (limit 200 m)`, stays In Progress, Outside_Site = true, `[SYS]` line + "Ops notified". Shows the On Success → After order works (Check_In_Location read in the After — Observed). |
| V09-T3 same, Mode Block → refused, back to Dispatched, message | PASS | 2026-11-18 (Marwan): Geofence_Mode = Block, visit **5015998000000034247** → `BLOCKED: Check-in refused: 331 m from the site (limit 200 m). / …`. Stage back to Dispatched, Missing Items = the message, Check In Time / Location cleared, a second Check In refused again, Mode set back to Flag (Marwan). First try: the Settings row was missing → `ERROR: Setting 'Geofence_Mode' not found` → check-in allowed with a [SYS] note (missing setting = allow + note, same as the other settings — by design). |
| V09-T4 contract without site → accepted, in the report | PASS | 2026-11-18 (Marwan): visit **5015998000000034277** on a contract without Site Lat / Lng → `geofence: NO_SITE`, check-in accepted, [SYS] "No site location on the contract". Report row: not separately confirmed. |
| V09-T5 location off, Mode Flag → accepted, flag "No location" | NOT RUN | |

## Questions / blockers
(none yet)
- T5 (location off on the phone) NOT RUN yet. Whether the phone still gives a network location with GPS off is Not Verified.
- Test data: SA-0012 Site Lat / Lng = 30.012219, 31.430685 (test point, Gad's test agreement — not a real customer site); Prepaid Visits on SA-0012 raised for the tests. Visits 5015998000000044367 / 044397 / 044337 / 034247 / 034277 are test visits.
- Settings: Geofence_Mode = Flag (added 2026-11-18).
