# Milestones

## v1.4 Device Cleanup (Shipped: 2026-05-01)

**Phases completed:** 6 phases, 6 plans, 27 tasks

**Key accomplishments:**

- AlertDialog shadcn/ui component, DeleteDeviceDialog with hover-triggered trash icon, and delete integration on all three device cards (BulbCard, TempCard, HumidityCard)
- Instant store removal via device_deleted Wails event + VERIFICATION.md UAT checklist for re-discovery
- DeleteDeviceDialog trigger moved from absolute bottom-right positioning to inline in the CardHeader title row, with button size reduced from h-8 w-8 to h-6 w-6 and icon size to h-3 w-3 for visual consistency with the Pencil edit button
- Executed:
- Executed:
- Migrate blacklist from ephemeral memory map to SQLite DB persistence, with sidebar button + Dialog management UI replacing inline BlacklistPanel

---

## v1.0 项目基础规范化 (Shipped: 2026-04-29)

**Phases completed:** 4 phases, 0 plans, 6 tasks

**Key accomplishments:**

- Plan:
- 32 Catppuccin-to-shadcn semantic token mappings extracted to dedicated shadcn.css, index.css slimmed to import-only infrastructure
- Created features/ component directory with .gitkeep placeholder, verified all source files follow kebab-case naming, and moved shadcn CLI from dependencies to devDependencies

## v1.1 Home IoT UI Design (Shipped: 2026-04-30)

**Phases completed:** 4 phases, 4 plans, ~32 tasks

**Key accomplishments:**

- Implemented standard IoT dashboard layout with sidebar and responsive auto-adaptive grid
- Developed functional BulbCard with interactive switch and Catppuccin-aligned visual feedback
- Created specialized TempCard and HumidityCard with trend indicators and threshold-based color alerts
- Established event-driven synchronization between Go backend and React frontend via Wails Bridge and Zustand

## v1.3 Data Insights (Shipped: 2026-05-01)

**Phases completed:** 3 phases, 3 plans

**Key accomplishments:**

- Implemented `FetchSensorHistory` API in Go to query SQLite via GORM, returning up to 120 chronological logs.
- Integrated `recharts` and created the `SensorChart` component with a responsive AreaChart and dynamic threshold color inheritance.
- Created `SensorHistoryDialog` component to fetch and display historical data on demand, adding chart trigger icons to sensor cards.

---
