# Research: Phase 11 — Persistent Data Flow

## Technical Focus
1. **GORM + SQLite Setup**: Integrating `gorm.io/gorm` and `gorm.io/driver/sqlite`. Best practices for database connection management in a Wails app.
2. **Database Schema Design**: 
    - `Device`: ID (PK), Name, Room, Type, LastValue, IsOnline, UpdatedAt.
    - `SensorLog`: ID (PK), DeviceID (FK), Value, CreatedAt.
    - `OperationLog`: ID (PK), DeviceID, Action, Detail, CreatedAt.
3. **Retention Logic (Hooks vs. Service Layer)**:
    - Implementation of the "120 records" limit for `SensorLog` per device.
    - Implementation of the "1000 records" limit for `OperationLog` globally.
4. **Startup Sequence**: Ensuring Database is ready and migrated before `GetInitialState` is called and before MQTT starts subscribing.

## Findings (Pre-analysis)
- **GORM Hooks**: `AfterCreate` is ideal for per-device retention logic. `db.Where("device_id = ?", id).Order("created_at desc").Offset(120).Delete(&SensorLog{})` can clean up old entries.
- **Async Logs**: Global log cleanup (1000 limit) should be run in a background goroutine or as a batch job to avoid blocking the main transaction.
- **Initial Hydration**: `NewApp` or `startup` should initialize the DB. Since Wails methods are bound to `App`, the DB connection should be a member of the `App` struct or a global singleton in `internal/database`.

## Dependencies to Add
- `gorm.io/gorm`
- `gorm.io/driver/sqlite`
