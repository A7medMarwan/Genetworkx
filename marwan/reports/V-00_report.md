# Report — V-00 — SPIKE — Creator mobile: GPS, signature, photos offline
Developer: Marwan · Date: 2026-11-15 · Status: Done (Review)

## Docs read (2026-11-15)
| Fact | Source | Evidence |
|---|---|---|
| Form property **Capture Location** (Form builder → Properties → Form Properties › Location Data → Capture Location → "I understand, Proceed"). Off by default, per form, needs user consent. Web + mobile. | [Understand Capturing Location](https://help.zoho.com/portal/en/kb/creator/developer-guide/forms/manage-forms/articles/understand-capturing-location) · [Manage Capturing Location](https://help.zoho.com/portal/en/kb/creator/developer-guide/forms/manage-forms/articles/manage-capturing-location) | Documented |
| Device lat / lng → nearest address → system field **Added Location** (create) / **Modified Location** (edit). Whether raw lat / lng are stored or readable in Deluge: **not stated**. | same | Documented / Not Stated |
| Mobile: the form opens only after the user allows location access. | Understand Capturing Location | Documented |
| Unchecking Capture Location **deletes** the location data already collected. | Manage Capturing Location | Documented |
| Offline: "Capturing added location during offline form submission is supported." | [Understanding offline access](https://help.zoho.com/portal/en/kb/creator/developer-guide/mobile/articles/understanding-offline-access) · [Offline components](https://help.zoho.com/portal/en/kb/creator/developer-guide/mobile/articles/adding-and-managing-offline-components) | Documented |
| Offline not available for forms with: formula fields depending on other inputs, integration fields, workflows before submit (on load, on user input, field rules). Mandatory / No duplicate checked only on reconnect. Offline enabled in the **mobile app**: Settings → Offline Components → Add Component. Auto-sync every 24 h; iOS syncs only while the app is active; sign-out drops unsynced entries. | same | Documented |
| Signature / Image fields offline | — | **Not Stated** → tested here |
| Address field "Capture geo coordinates" = coordinates of the **typed** address, not the device | [Address geo coordinates](https://help.zoho.com/portal/en/kb/creator/developer-guide/forms/add-and-manage-fields/articles/address-capture-geo-coordinates) | Documented |

## Built
| Item | Type | Actual API name | Notes |
|---|---|---|---|
| Test app | Creator app | Field Visits (`field-visits`, created by Eid, owner gnetworkx) | the spike form + workflow were built inside this app, not in a separate `TEST_V00_Spike` app (see Deviations) |
| Test form | form | `Spike_Visit` (report `All_Spike_Visits`) | Signature, Image ×2, Decimal Lat / Lng, Single Line Note (mandatory); Capture Location ON |
| v00_location_probe | form workflow (Spike_Visit, Created, Successful form submission, Deluge) | `v00_location_probe` | `r = Spike_Visit[ID == input.ID]; r.Lat = input.Added_Location.latitude.toDecimal(); r.Lng = input.Added_Location.longitude.toDecimal();` — works (Observed 2026-11-15). |

## Deviations from the task
- No separate `TEST_V00_Spike` app: the spike form `Spike_Visit`, report `All_Spike_Visits` and workflow `v00_location_probe` are inside the real app **Field Visits** (`field-visits`), created by Eid. They must be deleted before V-01 builds the real forms (see Questions).
- No .ds export: Eid 2026-11-15 — Claude reviews through the `Gentworx-creator` MCP; export only if Claude asks (task file updated the same day).

## Tests
| Test ID | Device | Result (PASS / FAIL / NOT RUN) | Note (record ID / screenshot) |
|---|---|---|---|
| V00-T1 | Android | NOT RUN | no Android device available |
| V00-T1 | iPhone | PASS | Online, 2026-11-15 13:28, record 5015998000000020004: Added Location = "Districts of El Tagamoa El Khames, New Cairo City, Cairo, 11835, Egypt" (district level; the user was really there). Map pin opens a Zoho Maps (MapLibre) popup. JSON export: Added_Location is text only, no lat / lng. Signature + 2 photos saved. System fields not shown in the mobile form (filled after submit). Second record "Test 2" (online) with workflow `v00_location_probe`: Lat 30.012247, Lng 31.430552 filled from `input.Added_Location.latitude / .longitude` (Observed). Google Maps on the same phone: 30.0122, 31.4305 = same place → device GPS, not the district centre. |
| V00-T2 | Android | NOT RUN | no Android device available |
| V00-T2 | iPhone | PASS (with a finding on time) | Airplane mode → submit → reconnect: records "Test offline" (no photos taken) and "T2 offline photos" (2 camera photos) synced with signature, both photos, Added Location and Lat / Lng (workflow `v00_location_probe` ran at sync). **Added Time = the sync time (when the network came back), not the offline submit time** (Observed). |
| V00-T3 | iPhone | PASS (differs from the docs) | Airplane mode, Note (Mandatory) left empty → Submit → the app said the field is required and did not submit (Observed). The docs say Mandatory is checked only on reconnect; on the iPhone app it was checked on the device. |

## Go / no-go (design §1, Q3)
**GO** for check-in location in Creator (iPhone):
- Device GPS is captured (Capture Location) online and offline, and Deluge reads it as numbers: `input.Added_Location.latitude / .longitude` (6 decimals, matches Google Maps) → geofence (distance to Site_Lat / Site_Lng vs Geofence_Meters) is possible. No need for Zoho Forms / FSM.
- Signature + camera photos survive offline submit + sync.
- Mandatory is checked on the device offline (iPhone).
- Limits: Added Time = sync time; Android not tested; the location only exists when the user allows location access (the form does not open without it on mobile — Documented).

## Questions / blockers
1. **Check-in time offline:** Added Time is the sync time, not the submit time (V00-T2). The Visits design uses times for Check_In_Time / Check_Out_Time / Time_On_Site / travel / overtime → they need a time taken on the device. Probe of a device-side time field skipped (Marwan 2026-11-15: not important for now). Check-in time when offline: OK to use the sync time, or does it need a probe in V-02?
2. Delete `Spike_Visit` (form + report + records) and the workflow `v00_location_probe` from Field Visits now that the report is in Review, or keep them until Claude has checked via MCP? (task: "delete after the report").

## Placeholders still open
- none (account / owner confirmed by Eid 2026-11-15: GNETWORX Zoho One, owner Eid, Marwan = app Admin)

## Evidence
- Records (app Field Visits, report All_Spike_Visits): "Test notes" 5015998000000020004 (T1 online), "Test 2" (T1 lat / lng), "Test offline" + "T2 offline photos" (T2). T3 created no record (refused on the device). Claude: read them via the Gentworx-creator MCP.
- No .ds export (Eid 2026-11-15).
