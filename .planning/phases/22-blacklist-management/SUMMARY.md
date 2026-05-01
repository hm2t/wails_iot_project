# Phase 22-01 Summary — Blacklist Management

**Executed:** 2026-05-01
**Branch:** feature/explore
**Base:** dfe37737

## Tasks Executed

### Task 1: Backend — Upgrade Blacklist Data Structure
- Added `BlacklistEntry` struct with ID/Name/Room/Type/DeletedAt fields in `app.go`
- Replaced `deletedIDs map[string]bool` with `deletedDevices map[string]BlacklistEntry` in `App` struct
- Updated `NewApp()` to initialize `deletedDevices`
- `DeleteDevice()` now stores full device info as `BlacklistEntry`
- `handleLightUpdate()` and `handleSensorUpdate()` both check `a.deletedDevices` using the two-value map lookup
- Fixed `handleSensorUpdate()` mutex bug: was using `a.mu` instead of `a.deletedMu`
- `GetBlacklist()` now returns `[]BlacklistEntry` with structured data
- `RemoveFromBlacklist()` uses `delete(a.deletedDevices, id)`

### Task 2: Regenerate Wails Bridge Bindings
- Ran `wails build` — successfully regenerated bindings
- `App.d.ts`: `GetBlacklist()` returns `Promise<Array<main.BlacklistEntry>>`
- `models.ts`: Added `BlacklistEntry` class with `id`, `name`, `room`, `type`, `deletedAt` fields

### Task 3: Add BlacklistEntry TypeScript Interface
- Added `BlacklistEntry` interface to `frontend/src/types/device.ts`
- Five fields: `id`, `name`, `room`, `type`, `deletedAt` (all `string`)

### Task 4: Upgrade BlacklistPanel Component
- Replaced `ids: string[]` state with `entries: BlacklistEntry[]`
- Added `confirmTarget: BlacklistEntry | null` state for confirmation flow
- Replaced direct X removal with AlertDialog confirmation ("从黑名单中移除？")
- Each entry displays: device name (or ID), room, type, and deleted timestamp
- `RemoveFromBlacklist` is only called inside `handleConfirmRemove`
- Uses `Trash2` icon and `hover:text-destructive` for the remove button

### Task 5: Verify Sidebar Integration
- Confirmed `<BlacklistPanel />` is already correctly positioned between `<Separator />` and `<div className="p-4 space-y-1">` in `sidebar.tsx`
- No changes required

## Commits

| # | Hash | Description |
|---|------|-------------|
| 1 | `f807f78` | feat(backend): upgrade blacklist from ID-only to structured BlacklistEntry |
| 2 | `e69b0fe` | chore(bindings): regenerate Wails bridge after BlacklistEntry struct addition |
| 3 | `2db6c82` | feat(types): add BlacklistEntry TypeScript interface |
| 4 | `527d64f` | feat(ui): upgrade BlacklistPanel with structured data display and confirmation dialog |

## Verification

All acceptance criteria from plan 22-01 are met:
- [x] `app.go` — `deletedIDs` field no longer exists; replaced by `deletedDevices map[string]BlacklistEntry`
- [x] `app.go` — `BlacklistEntry` struct defined
- [x] `app.go` — `DeleteDevice` stores full device info in blacklist
- [x] `app.go` — `GetBlacklist()` returns `[]BlacklistEntry`
- [x] `app.go` — `handleSensorUpdate` uses `a.deletedMu.Lock()` not `a.mu.Lock()`
- [x] `app.go` — Both `handleLightUpdate` and `handleSensorUpdate` check `a.deletedDevices`
- [x] `device.ts` — `BlacklistEntry` interface with 5 fields
- [x] `blacklist-panel.tsx` — Entries display name/room/type/deletedAt
- [x] `blacklist-panel.tsx` — Remove triggers AlertDialog confirmation
- [x] `blacklist-panel.tsx` — `RemoveFromBlacklist` only called inside `handleConfirmRemove`
- [x] `sidebar.tsx` — `<BlacklistPanel />` between Separator and ActivityLogDrawer
