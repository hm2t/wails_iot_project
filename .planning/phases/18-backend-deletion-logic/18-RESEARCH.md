# Research: Phase 18 — Backend Deletion Logic

## Technical Focus
1. **GORM Transactions**: Implementing `db.Transaction(func(tx *gorm.DB) error { ... })` to ensure atomicity across `sensor_logs`, `operation_logs`, and `devices`.
2. **Cascade Deletion Performance**: Verifying if there are any existing foreign key constraints in the SQLite schema. *Observation: Currently, we use manual GORM models without explicit DB-level foreign keys, so we must manually delete related records within the transaction.*
3. **Wails Event Emission**: Ensuring the `device_deleted` event is emitted ONLY after the transaction has successfully committed.

## Findings (Pre-analysis)
- **Atomicity**: Using a transaction is straightforward in GORM. We will delete by `device_id` in the logs tables and then by `id` in the devices table.
- **Error Handling**: If a device ID is not found, the operation should still be considered "successful" (idempotent) or return a specific "Not Found" warning, but we'll focus on the standard error return for now.
- **Hooks**: We need to ensure that the `AfterCreate` hooks (if any were left or restored) don't interfere with deletions.

## Execution Order
1. Open transaction.
2. `DELETE FROM sensor_logs WHERE device_id = ?`
3. `DELETE FROM operation_logs WHERE device_id = ?`
4. `DELETE FROM devices WHERE id = ?`
5. Commit / Rollback.
6. Emit `device_deleted` event.
