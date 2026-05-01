---
phase: 23-blacklist-v2
plan: 01
subsystem: database
tags: [gorm, sqlite, blacklist, dialog, ui]
requires:
  - phase: 22-delete-device
    provides: delete device API, AlertDialog pattern for confirmation
provides:
  - SQLite BlacklistEntry model with GORM persistence
  - DB-backed blacklist check in MQTT handlers (no more memory map)
  - RemoveAllFromBlacklist API method
  - BlacklistDialog component with table UI and AlertDialog confirmations
  - Sidebar button replacing inline BlacklistPanel
affects: [24-*]
tech-stack:
  added: []
  patterns:
    - "DB persistence for blacklist replaces ephemeral memory map"
    - "Dialog + AlertDialog pattern for blacklist management UI"
    - "ShieldOff icon as standard blacklist trigger in sidebar"
key-files:
  created:
    - frontend/src/components/features/blacklist-dialog.tsx
  modified:
    - internal/database/db.go
    - app.go
    - frontend/wailsjs/go/main/App.d.ts
    - frontend/wailsjs/go/main/App.js
    - frontend/wailsjs/go/models.ts
    - frontend/src/components/layout/sidebar.tsx
  deleted:
    - frontend/src/components/features/blacklist-panel.tsx
key-decisions:
  - "BlacklistEntry model moved from app.go to internal/database/db.go (single source of truth)"
  - "Use database.DB.Model.Count for blacklist checks in MQTT handlers"
  - "BlacklistDialog uses DialogTrigger asChild pattern for flexible sidebar integration"
  - "Permanent persistence (no auto-expiry) keeps deleted devices blocked indefinitely"
patterns-established: []
requirements-completed: []
duration: 12 min
completed: 2026-05-01
---

# Phase 23 Blacklist v2 Plan 01: DB Persistence + Dialog UI Summary

**Migrate blacklist from ephemeral memory map to SQLite DB persistence, with sidebar button + Dialog management UI replacing inline BlacklistPanel**

## Performance

- **Duration:** 12 min
- **Started:** 2026-05-01T09:22:00Z
- **Completed:** 2026-05-01T09:34:50Z
- **Tasks:** 6
- **Files modified:** 8

## Accomplishments

- Added `BlacklistEntry` GORM model with ID, Name, Room, Type, DeletedAt fields and AutoMigrate registration in `internal/database/db.go`
- Replaced memory-map blacklist (`deletedDevices map` + `deletedMu`) with DB operations in both MQTT handlers, `DeleteDevice`, `GetBlacklist`, `RemoveFromBlacklist`
- Added `RemoveAllFromBlacklist` backend method for bulk clear
- Regenerated Wails bridge files to expose new types and methods to frontend
- Created `BlacklistDialog` component with shadcn Dialog, device info table, per-row "移出" button, "全部清空" button, and AlertDialog confirmations
- Updated sidebar to replace inline BlacklistPanel with a ShieldOff icon button triggering the Dialog, positioned above Settings
- Removed deprecated `blacklist-panel.tsx` with no remaining stale imports

## Task Commits

Each task was committed atomically:

1. **Task 1: Add BlacklistEntry GORM Model** - `9413a57` (feat)
2. **Task 2: Replace Memory Map with DB Operations** - `aa7bbca` (feat)
3. **Task 3: Regenerate Wails Bridge** - `8346824` (chore)
4. **Task 4: Create BlacklistDialog Component** - `3592475` (feat)
5. **Task 5: Update Sidebar** - `02cf1e7` (feat)
6. **Task 6: Remove Deprecated Panel** - `aa7e8f3` (chore)

## Files Created/Modified

- `internal/database/db.go` - Added `BlacklistEntry` GORM model with 5 fields, registered in AutoMigrate
- `app.go` - Removed memory-map fields and struct; all blacklist ops now use database queries
- `frontend/wailsjs/go/main/App.d.ts` - Updated `GetBlacklist` return type, added `RemoveAllFromBlacklist`
- `frontend/wailsjs/go/main/App.js` - Added `RemoveAllFromBlacklist` function stub
- `frontend/wailsjs/go/models.ts` - Regenerated with `database.BlacklistEntry` class
- `frontend/src/components/features/blacklist-dialog.tsx` - NEW: Dialog component with table + AlertDialog confirmations
- `frontend/src/components/layout/sidebar.tsx` - Replaced BlacklistPanel with BlacklistDialog + ShieldOff button
- `frontend/src/components/features/blacklist-panel.tsx` - DELETED

## Decisions Made

- `BlacklistEntry` model moved to `internal/database/db.go` for single-source-of-truth with GORM
- Used `database.DB.Model.Count` for blacklist checks (lightweight, no full row fetch)
- MQTTHandler check queries fire only on device-not-found path (no extra DB call for existing devices)
- `BlacklistDialog` accepts `children` via `DialogTrigger asChild` pattern for composable sidebar integration
- Permanent persistence (no more 10-second auto-expiry) keeps deleted devices blocked indefinitely
- AlertDialog confirmation required for both single-remove and clear-all operations

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Ready for subsequent plans in phase 23 (e.g., search/filter in blacklist table, or blacklist status badge on device cards).

---
*Phase: 23-blacklist-v2*
*Completed: 2026-05-01*
