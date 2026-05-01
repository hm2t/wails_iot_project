---
phase: 24-sensor-unit-config
plan: 01
subsystem: ui, backend
tags: [sensor, unit, deviceType, device-settings, Go, React, TypeScript]

requires:
  - phase: 22-ui-management-interface
    provides: device edit dialog, device store
provides:
  - UpdateDeviceUnit Go method for persisting unit changes
  - DeviceType field in SensorDevice binding for reliable sensor routing
  - Unit input field in DeviceSettingsDialog
  - unit prop propagation to TempCard, HumidityCard, and SensorHistoryDialog
  - deviceType-based routing in App.tsx replacing fragile unit-based routing
affects: [card components, sensor-history-dialog]

tech-stack:
  added: []
  patterns:
    - "Sensor routing uses deviceType field instead of unit string matching"
    - "Unit field is conditionally rendered when currentUnit prop is provided"

key-files:
  created: []
  modified:
    - app.go
    - frontend/wailsjs/go/main/App.d.ts
    - frontend/wailsjs/go/main/App.js
    - frontend/src/types/device.ts
    - frontend/src/stores/device-store.ts
    - frontend/src/components/features/device-settings-dialog.tsx
    - frontend/src/components/features/temp-card.tsx
    - frontend/src/components/features/humidity-card.tsx
    - frontend/src/App.tsx

key-decisions:
  - "Unit is user-set via existing device edit dialog with optional currentUnit prop"
  - "deviceType field added to SensorDevice binding to decouple routing from unit value"
  - "device_discovered event now emits SensorDevice struct instead of raw database.Device for consistent shape"
  - "Unit field in dialog only rendered when currentUnit !== undefined (sensor-only concern)"

patterns-established:
  - "Sensor routing uses deviceType: 'temp' / default (humidity) instead of checking unit === '℃'"

requirements-completed: []

duration: 15min
completed: 2026-05-01
---

# Phase 24 Plan 01: Sensor Unit Configuration Summary

**Sensor units user-configurable via device edit dialog, with deviceType field for reliable routing and unit prop propagation to card components**

## Performance

- **Duration:** 15 min
- **Started:** 2026-05-01
- **Completed:** 2026-05-01
- **Tasks:** 9
- **Files modified:** 9

## Accomplishments
- Added `UpdateDeviceUnit` Go method following `UpdateDeviceName` pattern for persisting unit changes to the database
- Added `DeviceType` field to `SensorDevice` Go struct and all binding points (GetInitialState, handleSensorUpdate events)
- Exposed `UpdateDeviceUnit` in the Wails bridge (TypeScript and JavaScript)
- Added `deviceType: string` to frontend `SensorDevice` interface
- Added `updateDeviceUnitLocal` to Zustand device store (interface + implementation)
- Extended DeviceSettingsDialog with optional `currentUnit` prop and conditional unit input field
- Updated TempCard to display unit from props (default: "℃")
- Updated HumidityCard to display unit from props (default: "%")
- Changed App.tsx routing from `sensor.unit === '℃'` to `sensor.deviceType === 'temp'`, passing `unit` prop to both card components

## Task Commits

Each task was committed atomically:

1. **Task 1: Add UpdateDeviceUnit to Go backend** - `7380480` (feat)
2. **Task 2: Add DeviceType to SensorDevice bindings** - `373381f` (feat)
3. **Task 3: Update Wails bridge files** - `a967b7e` (feat)
4. **Task 4: Add deviceType to SensorDevice interface** - `bb0f514` (feat)
5. **Task 5: Add updateDeviceUnitLocal to device store** - `a40887d` (feat)
6. **Task 6: Add unit field to DeviceSettingsDialog** - `600a050` (feat)
7. **Task 7: Update TempCard to use unit prop** - `72e5325` (feat)
8. **Task 8: Update HumidityCard to use unit prop** - `4d62b30` (feat)
9. **Task 9: Update App.tsx routing to use deviceType** - `db89a77` (feat)

## Files Modified
- `app.go` — Added `UpdateDeviceUnit` method, added `DeviceType` to `SensorDevice` struct, updated `GetInitialState` and `handleSensorUpdate` event emissions
- `frontend/wailsjs/go/main/App.d.ts` — Added `UpdateDeviceUnit` type declaration
- `frontend/wailsjs/go/main/App.js` — Added `UpdateDeviceUnit` bridge function
- `frontend/src/types/device.ts` — Added `deviceType: string` to `SensorDevice`, added `updateDeviceUnitLocal` to `DeviceStore`
- `frontend/src/stores/device-store.ts` — Added `updateDeviceUnitLocal` implementation
- `frontend/src/components/features/device-settings-dialog.tsx` — Added `currentUnit` prop, unit state, unit input field, UpdateDeviceUnit import and call
- `frontend/src/components/features/temp-card.tsx` — Added `unit` prop to interface, destructured with default, used in SensorHistoryDialog and value display
- `frontend/src/components/features/humidity-card.tsx` — Added `unit` prop to interface, destructured with default, used in SensorHistoryDialog and value display
- `frontend/src/App.tsx` — Changed routing to `sensor.deviceType === 'temp'`, pass `unit` prop to TempCard and HumidityCard

## Decisions Made
- Unit field in DeviceSettingsDialog is conditionally rendered only when `currentUnit !== undefined`, keeping light device dialogs unchanged
- `deviceType` field from MQTT topic type segment is used for routing, decoupling it from the user-modifiable unit value
- Device discovery events now emit `SensorDevice` struct for consistency with update events (previously raw `database.Device`)

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None

## Next Phase Readiness
- Sensor unit configuration is complete; units can be changed via device edit dialog
- Card components display the configured unit
- Routing is now based on `deviceType` field, making it robust against unit changes
- Ready for the next plan in phase 24

---
*Phase: 24-sensor-unit-config*
*Completed: 2026-05-01*
