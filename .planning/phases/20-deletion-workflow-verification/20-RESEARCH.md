# Phase 20: Deletion Workflow Verification — Research

**Researched:** 2026-05-01
**Domain:** Event-driven UI state synchronization (Wails EventsOn + Zustand store)
**Confidence:** HIGH

## Summary

Phase 20 is a wiring phase — connecting an already-implemented backend event (`device_deleted`) to an already-implemented frontend store (`device-store.ts`). The Go backend emits `EventsEmit("device_deleted", id)` after a successful transaction (app.go:339), and the frontend needs to listen for that event and filter the deleted device from both `lights` and `sensors` Zustand arrays. The re-discovery verification is a manual E2E test confirming that a deleted-but-still-active device is treated as a brand-new device by the existing MQTT handler's `device_discovered` path.

No new libraries or services are required. All primitives already exist in the codebase:
- Backend: `runtime.EventsEmit` (Wails v2.12.0 built-in)
- Frontend: `runtime.EventsOn` (Wails v2.12.0 built-in), Zustand `create` with `(set, get)` (v5.0.12)
- Store pattern: `set((state) => ({ ...spread, ...mutations }))` (Zustand v5 immutable update)

**Primary recommendation:** Follow the exact same wiring pattern already established by the 4 existing event listeners in `App.tsx:useEffect` — destructure a `removeDevice` action from the store, create an `EventsOn("device_deleted", callback)` listener, call `removeDevice(id)` in the callback, and add the unbind to the cleanup function. The `removeDevice` action filters both `lights` and `sensors` arrays by `id` in a single `set()` call.

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| REQ-MGMT-04 | Delete success -> instant remove from device-store (no page reload) | Backend already emits `device_deleted` event (app.go:339). Frontend needs `removeDevice` action + `EventsOn` listener. Both patterns already established in codebase. |
| REQ-MGMT-05 | Verify active device (continuing MQTT) can be re-discovered | Backend MQTT handler already discovers unknown devices (app.go:162-175 light, 208-226 sensor). After deletion, device is absent from DB, so next MQTT message triggers `device_discovered` → frontend upsert creates card. |

## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01: Array filter removal** — In `device-store.ts`, add `removeDevice(id)` action that filters both `lights` and `sensors` arrays.
- **D-02: App.tsx useEffect listener** — Add `EventsOn("device_deleted")` alongside the 4 existing listeners. Callback calls `removeDevice(id)`.
- **D-03: No extra feedback** — Card disappears instantly after AlertDialog confirm. No loading spinner, no toast. AlertDialog from Phase 19 is sufficient user confirmation.
- **D-04: Manual E2E verification** — Run `wails dev`, delete device via UI, send MQTT test message, observe card re-appearance.
- **D-05: New ID / new device** — Re-discovered devices get a new database ID. Frontend uses the existing `device_discovered` event + `upsertLight`/`upsertSensor` to display them.
- **D-06: Trust backend serialization** — SQLite serialized writes in the `DeleteDevice` transaction guarantee consistency. No race condition handling needed on the frontend.
- **D-07: No event loss handling** — Wails EventsEmit/On uses internal WebSocket, reliable in desktop context. No polling fallback.

### Claude's Discretion
- `removeDevice` action implementation details (implementation pattern already established — see Code Examples below)
- UAT checklist step organization
- Whether to add `removeDevice` method signature to the `DeviceStore` TypeScript interface

### Deferred Ideas (OUT OF SCOPE)
- Batch delete verification — future multi-select delete needs separate verification
- Delete operation audit trail — backend has basic logging, frontend display would be a separate phase

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Delete device from store | Frontend (Zustand) | — | Store mutation is purely client-side; no network call needed beyond the initial `DeleteDevice(id)` RPC |
| Listen for deletion events | Frontend (useEffect) | — | `runtime.EventsOn` runs in the browser WebView, receives events over Wails WebSocket |
| Emit deletion event | Backend (Go) | — | `runtime.EventsEmit` happens after successful DB transaction (app.go:339) |
| Re-discover deleted device | Backend (MQTT handler) | Frontend (upsert) | MQTT handler detects unknown device (no DB row) → `device_discovered` event → frontend upsert adds to store |
| UAT verification | Manual (human) | — | Requires `wails dev` running, MQTT broker active, external MQTT publishing tool |

## Standard Stack

### Core (already installed — no new dependencies for this phase)

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Zustand | 5.0.12 [VERIFIED: npm registry] | State management, `removeDevice` action | Already used for lights/sensors store; immutable update via `set()` |
| Wails Runtime | v2.12.0 [VERIFIED: wails CLI] | `EventsOn`/`EventsEmit` event bus | Built into Wails framework; WebSocket-based IPC for desktop apps |
| React | 19.2.5 | `useEffect` for event subscription lifecycle | Already the frontend framework; cleanup pattern established |

### Supporting (pre-existing)

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| TypeScript | 6.0.3 [VERIFIED: npm registry] | Type safety for `DeviceStore` interface | Adding `removeDevice` to the interface type |
| GORM | (transitive via Go) | DB transaction for `DeleteDevice` | Already implemented — not modified in this phase |

**No installation required.** This phase wires existing components together. No new npm packages, no new Go modules.

## Architecture Patterns

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER INTERACTION                          │
│  Clicks "Delete" on card → AlertDialog confirm → handleDelete() │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌──────────────────────────────────────────────────────────────────┐
│  FRONTEND: delete-device-dialog.tsx                              │
│  handleDelete() → await DeleteDevice(id)  [Wails RPC call]      │
└────────────────────────────┬─────────────────────────────────────┘
                             │ Go method binding
                             ▼
┌──────────────────────────────────────────────────────────────────┐
│  BACKEND: app.go DeleteDevice(id string) error                   │
│  1. DB Transaction: DELETE sensor_logs → operation_logs → device│
│  2. EventsEmit("device_deleted", id)   ◄── NEW EVENT            │
└────────────────────────────┬─────────────────────────────────────┘
                             │ WebSocket IPC
                             ▼
┌──────────────────────────────────────────────────────────────────┐
│  FRONTEND: App.tsx useEffect                                     │
│  EventsOn("device_deleted", (id) => {                            │
│    removeDevice(id)   ◄── PHASE 20 IMPLEMENTATION                │
│  })                                                               │
└────────────────────────────┬─────────────────────────────────────┘
                             │ Zustand set()
                             ▼
┌──────────────────────────────────────────────────────────────────┐
│  FRONTEND: device-store.ts                                       │
│  removeDevice(id) → set(state => ({                              │
│    lights: state.lights.filter(l => l.id !== id),                │
│    sensors: state.sensors.filter(s => s.id !== id)               │
│  }))                                                              │
│  → React re-renders → Card disappears instantly                  │
└──────────────────────────────────────────────────────────────────┘

                    ═══  RE-DISCOVERY PATH  ═══

┌──────────────────────────────────────────────────────────────────┐
│  EXTERNAL: MQTT Broker                                           │
│  Device continues publishing: topic/{room}/{type}/{id}/state     │
└────────────────────────────┬─────────────────────────────────────┘
                             │ MQTT message
                             ▼
┌──────────────────────────────────────────────────────────────────┐
│  BACKEND: app.go handleMqttMessage()                             │
│  DB lookup: WHERE id = ? → NOT FOUND (deleted)                  │
│  → Falls into "discover new device" branch                       │
│  → DB.Create(&device) with NEW primary key                       │
│  → EventsEmit("device_discovered", {type, data})                │
└────────────────────────────┬─────────────────────────────────────┘
                             │ WebSocket IPC
                             ▼
┌──────────────────────────────────────────────────────────────────┐
│  FRONTEND: App.tsx useEffect (existing listener)                 │
│  EventsOn("device_discovered", ...) → upsertLight/upsertSensor  │
│  → Card appears (new DB ID, same MQTT topic ID)                 │
└──────────────────────────────────────────────────────────────────┘
```

### Recommended Project Structure (changes only)

```
frontend/src/
├── stores/
│   └── device-store.ts          # ADD: removeDevice action
├── types/
│   └── device.ts                # ADD: removeDevice to DeviceStore interface
├── App.tsx                       # ADD: EventsOn("device_deleted") listener
└── components/features/
    └── delete-device-dialog.tsx  # No changes needed (already calls DeleteDevice)
```

### Pattern 1: Wails EventsOn + useEffect Cleanup

**What:** Subscribe to a backend event in `useEffect`, return cleanup function that unsubscribes.

**When to use:** Any time the frontend needs to react to backend-pushed events (device updates, discoveries, status changes, deletions).

**Example (from existing code, verified pattern):**
```typescript
// Source: App.tsx:36-42 (existing verified pattern)
const unbindUpdate = runtime.EventsOn('device_update', (data: any) => {
  if (data.type === 'light') {
    upsertLight(data.data)
  } else if (data.type === 'sensor') {
    upsertSensor(data.data)
  }
})
// ... later in cleanup:
return () => {
  unbindUpdate()  // EventsOn returns () => void
}
```

### Pattern 2: Zustand v5 Immutable Array Filter

**What:** Remove an item from an array in Zustand state using `set()` with `filter()`.

**When to use:** Deleting a specific entity by ID from multiple parallel arrays.

**Example:**
```typescript
// Source: device-store.ts existing patterns (upsertLight, updateLight)
removeDevice: (id: string) => set((state) => ({
  lights: state.lights.filter(l => l.id !== id),
  sensors: state.sensors.filter(s => s.id !== id),
})),
```

### Pattern 3: Zustand Store Action Destructuring in React Components

**What:** Destructure actions from `useDeviceStore()` hook for use in `useEffect` callbacks.

**When to use:** Any component that needs to call store actions in event handlers or effect callbacks.

**Example (from existing code):**
```typescript
// Source: App.tsx:13-25 (existing verified pattern)
const { 
  lights, sensors, 
  setInitialState, updateLight, updateSensor, 
  upsertLight, upsertSensor,
  // ... plus filters and status
} = useDeviceStore()
```

Zustand v5 action functions are stable references (defined in `create` factory, never recreated). Safe to include in `useEffect` dependency arrays without causing re-subscriptions.

### Anti-Patterns to Avoid
- **Mutating state directly:** Never do `state.lights = state.lights.filter(...)`. Always use `set()` with a new object/array. Zustand v5 with `set((state) => ({...}))` enforces immutability through the callback pattern.
- **Calling store actions outside useEffect:** Wails `EventsOn` must be registered in `useEffect` with proper cleanup, not in event handlers or render body — otherwise listeners accumulate and never unbind.
- **Using `get()` inside event callbacks without cleanup:** The event listener callback should use the destructured action, not `useDeviceStore.getState()` — the destructured action is a stable reference and avoids stale closure issues.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Event bus for backend→frontend push | Custom WebSocket or polling | `runtime.EventsOn`/`EventsEmit` (Wails built-in) | Already implemented; handles WebSocket lifecycle, serialization, reconnection |
| State mutation with array removal | Manual immutable update with spread | Zustand `set()` with `filter()` | Already the store pattern; provides batched updates and React re-render triggers |
| Deletion confirmation dialog | New modal component | `AlertDialog` (already built in Phase 19) | Already handles confirmation UX; no need for additional UI |
| Device re-discovery | Custom polling or re-scan | Existing MQTT `handleMqttMessage` → `device_discovered` path | Backend already treats unknown devices as new on next MQTT message |

**Key insight:** Every piece needed for this phase already exists. The phase is pure wiring — connect an existing event emitter to an existing store via the existing event bus. No custom event systems, no polling, no new state management primitives.

## Runtime State Inventory

> Phase 20 is not a rename/refactor/migration phase. This section is omitted — no strings are being renamed, no IDs are being changed, no configurations are being relocated.

## Common Pitfalls

### Pitfall 1: Stale Closure Over Deleted Device State

**What goes wrong:** The `removeDevice` callback captures a stale reference, or the store doesn't update before a subsequent `device_discovered` event fires for the same device, causing duplicate entries.

**Why it happens:** Theoretically possible if the event callback closes over an old version of `lights`/`sensors` instead of using the `set((state) => ...)` pattern.

**How to avoid:** Use the Zustand `set((state) => ({ lights: state.lights.filter(...) }))` pattern — `state` is always the current state, never stale. This is already the established pattern in `upsertLight`/`upsertSensor`. Additionally, since `upsertLight`/`upsertSensor` check for existence before inserting, even if a `device_discovered` event arrives between the user clicking delete and the `device_deleted` listener firing, the upsert will correctly add the device.

**Warning signs:** Duplicate device cards appearing briefly after deletion; React key warnings in console.

### Pitfall 2: Missing Cleanup Causing Listener Leaks

**What goes wrong:** `EventsOn` listener is registered but the returned unbind function is not called on unmount, causing the callback to fire after the component is gone (potential React "setState on unmounted component" warnings, memory leaks).

**Why it happens:** Forgetting to add the unbind to the `useEffect` cleanup return.

**How to avoid:** Follow the exact existing pattern — every `const unbindX = runtime.EventsOn(...)` must have a corresponding `unbindX()` in the `return () => { ... }` cleanup block. App.tsx:63-68 already demonstrates the correct pattern for 4 listeners.

**Warning signs:** Console warnings about state updates on unmounted components; multiple listeners accumulating after hot-reloads in dev mode.

### Pitfall 3: TypeScript Interface Not Updated

**What goes wrong:** `removeDevice` is added to the Zustand store implementation but not to the `DeviceStore` TypeScript interface, causing type errors when destructuring in App.tsx.

**Why it happens:** The implementation and type declaration are in separate files (`device-store.ts` and `types/device.ts`). It's easy to update one but forget the other.

**How to avoid:** Update both files in the same commit. The `DeviceStore` interface in `types/device.ts` needs a `removeDevice: (id: string) => void` entry added to the Actions section.

**Warning signs:** TypeScript compilation error when trying to destructure `removeDevice` from `useDeviceStore()`.

### Pitfall 4: Re-Discovery Verification Without Active Device

**What goes wrong:** The UAT tester tries to verify re-discovery but the "deleted" device is actually offline, so no MQTT message is sent and re-discovery never triggers.

**Why it happens:** The re-discovery path depends on the MQTT handler receiving a message from a device that no longer exists in the database. If the device is offline, no message arrives.

**How to avoid:** The UAT checklist must explicitly require: (1) MQTT broker online, (2) the device being deleted must be actively publishing state messages, (3) after deletion, the tester should verify the device is still publishing (e.g., using `mosquitto_sub` or MQTT Explorer), then wait for the next publish cycle.

**Warning signs:** Tester reports "device didn't reappear" — check if device is actually sending MQTT messages.

## Code Examples

Verified patterns from existing codebase:

### Removing a Device from Both Arrays (Store Action)

```typescript
// Pattern: Zustand v5 set() with filter
// Source: device-store.ts existing upsertLight/upsertSensor patterns (lines 31-45)
// Confidence: HIGH — follows established codebase convention
removeDevice: (id: string) => set((state) => ({
  lights: state.lights.filter(l => l.id !== id),
  sensors: state.sensors.filter(s => s.id !== id),
})),
```

### Listening for device_deleted Event

```typescript
// Pattern: Wails EventsOn with useEffect cleanup
// Source: App.tsx:36-68 (existing 4-listener pattern)
// Confidence: HIGH — follows established codebase convention
const unbindDeleted = runtime.EventsOn('device_deleted', (id: any) => {
  removeDevice(id as string)
})
// In cleanup:
return () => {
  // ...existing unbinds...
  unbindDeleted()
}
```

### TypeScript Interface Extension

```typescript
// Pattern: Adding action method to existing interface
// Source: types/device.ts:28-58 (existing DeviceStore interface)
// Confidence: HIGH — follows established convention
export interface DeviceStore {
  // ...existing properties...
  
  // Actions (add to existing Actions section)
  removeDevice: (id: string) => void
}
```

### Backend Event Emission (for reference — already implemented)

```go
// Source: app.go:338-339 (existing, verified)
// Confidence: HIGH — already compiled and tested
runtime.EventsEmit(a.ctx, "device_deleted", id)
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Full page reload after delete | Event-driven store mutation | Phase 20 (this phase) | Instant UI response, no flicker |
| Device deletion is permanent | Re-discovery via MQTT auto-detect | Phase 20 (this phase) | Active devices can be "un-deleted" by simply continuing to publish |

**Deprecated/outdated:** Full state re-fetch (`GetInitialState()`) after deletion would work but causes unnecessary DB queries and UI flicker. The `EventsEmit` + store filter approach is more efficient and provides better UX.

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | None detected — no test framework configured in this project |
| Config file | None |
| Quick run command | None |
| Full suite command | None |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| REQ-MGMT-04 | Delete device → store removes it | Manual verification | N/A — no test framework | N/A |
| REQ-MGMT-05 | Active device re-discovered after delete | Manual E2E | N/A — requires MQTT broker + active device | N/A |

### Sampling Rate

- **Per task commit:** Manual verification only (no test framework)
- **Per wave merge:** Manual verification only
- **Phase gate:** UAT checklist completion (see VERIFICATION.md to be created)

### Wave 0 Gaps

- [ ] Test framework installation — not required (phase is wiring + manual verification)
- [ ] `VERIFICATION.md` — UAT checklist to be created as part of this phase's implementation
- [ ] No automated tests possible for this phase without: (a) MQTT broker mock, (b) Wails runtime mock, (c) Zustand store test utilities

**Decision:** This project has no test framework. Adding one is out of scope for Phase 20. Verification is manual via UAT checklist as specified in D-04. The existing TypeScript `tsc` type-checking step (`pnpm build`) will catch interface mismatches and type errors during implementation.

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | No | Single-user desktop app, no auth layer |
| V3 Session Management | No | Desktop app, no web sessions |
| V4 Access Control | No | Single-user, no role-based access |
| V5 Input Validation | Yes (minimal) | The `id` parameter in `EventsOn` callback is a string passed from trusted backend via local WebSocket. No user-supplied input in this flow. TypeScript type checking provides basic safety. |
| V6 Cryptography | No | No cryptographic operations in this phase |

### Known Threat Patterns for Wails Events

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Event spoofing from malicious frontend code | Spoofing | Not applicable — desktop app, frontend runs in same process; if attacker can inject JS, they already own the app |
| Stale event data causing incorrect state | Tampering | Backend emits event AFTER transaction success (app.go:339). SQLite serialized writes guarantee the event reflects committed state. |
| Rapid delete/re-discover causing transient UI state | Denial of Service | Mitigated by Zustand's batched `set()` updates — React re-renders are batched, avoiding flicker |

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Wails CLI | `wails dev` for E2E verification | Yes | v2.12.0 | — |
| Go | Backend compilation | Yes | 1.26.2 | — |
| Node.js | Frontend dev server | Yes | v24.15.0 | — |
| pnpm | Frontend dependency management | Yes | 10.33.2 | — |
| Zustand (npm) | Store actions | Yes (in node_modules) | 5.0.12 | — |
| Wails Runtime (built-in) | EventsOn/EventsEmit | Yes (in Wails v2.12.0) | v2.12.0 | — |
| MQTT Broker | Re-discovery E2E verification | External | — | Must be provided by tester environment |
| MQTT publishing tool | Re-discovery E2E verification | External | — | `mosquitto_pub` or MQTT Explorer recommended |

**Missing dependencies with no fallback:**
- MQTT broker and publishing tool — required for REQ-MGMT-05 verification, must be set up separately in the tester's environment.

**Missing dependencies with fallback:**
- None. All code dependencies are already installed.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Zustand v5 `set()` callback receives the latest state (not stale closure) | Architecture Patterns | Low — this is well-established Zustand behavior; existing `upsertLight`/`upsertSensor` already rely on it |
| A2 | Wails `EventsOn` returns `() => void` for cleanup | Architecture Patterns | None — verified in runtime.d.ts:41 and existing App.tsx usage |
| A3 | The `device_deleted` event payload is just the device ID string | Architecture Patterns | None — verified in app.go:339 |
| A4 | No automated tests are expected for this phase | Validation Architecture | Low — project has no test framework; adding one was deferred |

## Open Questions

1. **VERIFICATION.md location and format**
   - What we know: Phase CONTEXT.md suggests writing verification steps as a UAT checklist
   - What's unclear: Whether VERIFICATION.md should be at project root, phase directory, or `.planning/` directory
   - Recommendation: Place VERIFICATION.md in the phase directory (`.planning/phases/20-deletion-workflow-verification/VERIFICATION.md`) to keep it adjacent to the phase artifacts

2. **Zustand `get()` vs destructured action in event callback**
   - What we know: The existing pattern (App.tsx:36-68) uses destructured actions (`upsertLight`, `upsertSensor`) directly in the callback, not `useDeviceStore.getState()`
   - What's unclear: Whether there's a measurable difference in this single-listener context
   - Recommendation: Follow the existing destructured-action pattern for consistency. It's already proven in 4 listeners and keeps the code uniform.

## Sources

### Primary (HIGH confidence)

- `app.go:314-341` — `DeleteDevice` method with transaction + `EventsEmit("device_deleted", id)` — verified by reading source
- `app.go:162-175` — Light device discovery path (MQTT handler, unknown device -> `device_discovered` event) — verified by reading source
- `app.go:208-226` — Sensor device discovery path — verified by reading source
- `frontend/src/App.tsx:29-68` — Existing 4-event-listener pattern with useEffect cleanup — verified by reading source
- `frontend/src/stores/device-store.ts` — Zustand store structure, upsertLight/upsertSensor patterns — verified by reading source
- `frontend/src/types/device.ts` — `DeviceStore` interface definition — verified by reading source
- `frontend/wailsjs/runtime/runtime.d.ts:41` — `EventsOn` signature returns `() => void` — verified by reading source
- `frontend/wailsjs/runtime/runtime.js:43-44` — `EventsOn` delegates to `EventsOnMultiple` with `-1` — verified by reading source
- `frontend/src/components/features/delete-device-dialog.tsx` — Phase 19 deletion dialog calling `DeleteDevice(id)` — verified by reading source

### Secondary (MEDIUM confidence)

- Zustand v5.0.12 npm registry (`npm view zustand version`) — confirmed current version
- Wails v2.12.0 CLI (`wails version`) — confirmed installed version
- `.planning/config.json` — nyquist_validation enabled, all workflow flags confirmed
- `.planning/ROADMAP.md` — Phase 20 success criteria verified

### Tertiary (LOW confidence)

- None. All claims verified against project source code or tool version checks.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — no new dependencies; all primitives verified in existing codebase
- Architecture: HIGH — patterns (EventsOn + useEffect + Zustand set) are already proven in 4 event listeners
- Pitfalls: HIGH — stale closures, missing cleanup, and interface mismatch are well-understood React/Zustand pitfalls
- Verification: MEDIUM — no test framework exists; manual UAT is the only viable verification method

**Research date:** 2026-05-01
**Valid until:** 2026-06-01 (stable — Wails v2 and Zustand v5 are mature APIs; no breaking changes expected)
