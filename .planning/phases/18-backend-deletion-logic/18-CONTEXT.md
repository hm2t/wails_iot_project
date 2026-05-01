# Phase 18: Backend Deletion Logic — Context

**Gathered:** 2026-05-01
**Status:** Ready for research/planning

## Phase Boundary

实现从本地 SQLite 数据库中彻底物理移除设备及其所有历史记录（传感器日志和操作日志）的逻辑。重点在于确保数据删除的原子性以及后端状态变更对前端的即时可见性。

## Implementation Decisions

### Data Integrity & Atomicity
- **D-01: ACID Transactions**
  - 删除操作必须包装在一个数据库事务 (`db.Transaction`) 中。
  - 逻辑顺序：删除 `sensor_logs` -> 删除 `operation_logs` -> 删除 `devices`。
  - 如果任何一步失败，必须回滚所有更改，确保数据库不会出现孤立的日志或残缺的设备信息。

### State Synchronization
- **D-02: Specialized Deletion Event**
  - 后端执行删除成功后，不重新拉取全量列表，而是通过 Wails 事件总线发送一个 `device_deleted` 事件。
  - 事件 Payload 仅包含被删除设备的 `deviceID` 字符串。
  - 这种方式最轻量，且能保证前端 Zustand store 进行精确的 O(1) 或 O(N) 局部删除，避免全屏刷新。

### Logic Refinement
- **D-03: Direct Deletion (No Soft-Delete)**
  - 基于用户选择的 "Full Cascade Delete"，直接执行物理 `DELETE`。
  - 暂不考虑回收站或软删除逻辑，追求极致的数据库清洁。

## Canonical References

### Project Conventions
- `internal/database/db.go` — 现有的 GORM 模型定义。
- `app.go` — Wails 绑定方法入口。

### Phase Scope
- `.planning/ROADMAP.md` — Phase 18 成功准则。
- `.planning/REQUIREMENTS.md` — REQ-MGMT-01。

## Existing Code Insights

### Key Files to Modify
- `app.go`: 增加 `DeleteDevice(id string) error`。
- `internal/database/db.go`: 可能需要增加一些辅助的事务包装函数（可选，取决于 GORM 习惯）。

## Specific Ideas
- 在 `DeleteDevice` 开始前，可以先在日志中记录一条“开始删除设备”的审计信息（可选，视调试需求而定）。

## Deferred Ideas
- 批量删除多个设备。
- 逻辑删除 (Soft Delete)。

---
*Phase: 18-backend-deletion*
*Context gathered: 2026-05-01*
