---
phase: 21-trash-icon-reposition
plan: 01
subsystem: ui
tags: [react, tailwind, shadcn-ui, lucide-icons, device-cleanup]

requires:
  - phase: 20-deletion-workflow-verification
    provides: verified deletion UI components (DeleteDeviceDialog)
provides:
  - DeleteDeviceDialog trigger repositioned from card bottom to CardHeader title row
  - Consistent icon sizing across action buttons (h-6 w-6, h-3 w-3 icons)
affects: []

tech-stack:
  added: []
  patterns: [action icons co-located in CardHeader title row]

key-files:
  modified:
    - frontend/src/components/features/delete-device-dialog.tsx
    - frontend/src/components/features/bulb-card.tsx
    - frontend/src/components/features/temp-card.tsx
    - frontend/src/components/features/humidity-card.tsx

key-decisions:
  - "Trash2 icon resized to h-3 w-3 to match Pencil icon for visual consistency in the title row"

patterns-established:
  - "Card-level actions (edit, delete, history) are co-located in the CardHeader title row using flex items-center gap-1/gap-2"

requirements-completed: [MGMT-02, MGMT-03]

duration: 8min
completed: 2026-05-01
---

# Phase 21: Trash Icon Reposition Summary

**DeleteDeviceDialog trigger moved from absolute bottom-right positioning to inline in the CardHeader title row, with button size reduced from h-8 w-8 to h-6 w-6 and icon size to h-3 w-3 for visual consistency with the Pencil edit button**

## Performance

- **Duration:** 8 min
- **Started:** 2026-05-01
- **Completed:** 2026-05-01
- **Tasks:** 4
- **Files modified:** 4

## Accomplishments
- Removed absolute positioning from DeleteDeviceDialog trigger, enabling inline placement
- Resized trigger button (h-8 w-8 -> h-6 w-6) and Trash2 icon (h-4 w-4 -> h-3 w-3) to match Pencil button dimensions
- Repositioned DeleteDeviceDialog from standalone bottom-of-card call to CardHeader title row in all three device card components (BulbCard, TempCard, HumidityCard)
- Trash2 icon now fades in alongside Pencil icon on card hover, co-located in the title area

## Task Commits

Each task was committed atomically:

1. **Task 1: DeleteDeviceDialog trigger button refactor** - `57c7fb1` (refactor)
2. **Task 2: BulbCard reposition** - `a5dc837` (refactor)
3. **Task 3: TempCard reposition** - `231b8d9` (refactor)
4. **Task 4: HumidityCard reposition** - `07bdbdc` (refactor)

**Plan metadata:** `69f051f` (docs: create phase plan)

## Files Modified
- `frontend/src/components/features/delete-device-dialog.tsx` - Removed `absolute bottom-2 right-2` positioning, changed button to `h-6 w-6`, icon to `h-3 w-3`
- `frontend/src/components/features/bulb-card.tsx` - Moved `<DeleteDeviceDialog>` from card bottom to header title row after `<DeviceSettingsDialog>`
- `frontend/src/components/features/temp-card.tsx` - Moved `<DeleteDeviceDialog>` from card bottom to header title row between `<DeviceSettingsDialog>` and `<SensorHistoryDialog>`
- `frontend/src/components/features/humidity-card.tsx` - Moved `<DeleteDeviceDialog>` from card bottom to header title row between `<DeviceSettingsDialog>` and `<SensorHistoryDialog>`

## Decisions Made
- Trash2 icon resized from `h-4 w-4` to `h-3 w-3` to match the Pencil icon size in DeviceSettingsDialog for visual consistency in the title row (not in original task spec but consistent with risk mitigation notes)

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## Next Phase Readiness
- All device cards now have the delete trigger co-located with other action icons in the CardHeader title row

---
*Phase: 21-trash-icon-reposition*
*Completed: 2026-05-01*
