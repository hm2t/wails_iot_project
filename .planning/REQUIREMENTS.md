# Requirements: Simple Wails — Device Cleanup

**Defined:** 2026-05-01
**Core Value:** 提供灵活的设备生命周期管理，允许用户清理不再需要的设备及其历史数据。

## v1.4-Device-Cleanup Requirements

### 1. Backend Deletion API (Phase 18)
- [ ] **REQ-MGMT-01**: 在 Go `app.go` 中实现 `DeleteDevice(deviceID string) error` 方法。
  - 必须从 `devices` 表中移除记录。
  - 必须级联清理 `sensor_logs` 和 `operation_logs` 中属于该 ID 的数据。

### 2. UI Interaction (Phase 19)
- [ ] **REQ-MGMT-02**: 在 `BulbCard`, `TempCard`, `HumidityCard` 上增加删除入口。
  - 在卡片悬浮状态下，右上角显示一个红色的垃圾桶图标 (`Trash2` Lucide icon)。
- [ ] **REQ-MGMT-03**: 集成二次确认弹窗。
  - 点击垃圾桶后，弹出 `AlertDialog` 询问：“确定要删除该设备及其所有历史记录吗？”

### 3. State Synchronization (Phase 20)
- [ ] **REQ-MGMT-04**: 删除成功后，即时从前端 `device-store` 中移除该设备，无需刷新页面。
- [ ] **REQ-MGMT-05**: 验证对于仍在发布 MQTT 消息的活跃设备，系统能否正常再次发现并显示。

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| REQ-MGMT-01 | Phase 18 | Pending |
| REQ-MGMT-02 | Phase 19 | Pending |
| REQ-MGMT-03 | Phase 19 | Pending |
| REQ-MGMT-04 | Phase 20 | Pending |
| REQ-MGMT-05 | Phase 20 | Pending |

---
*Last updated: 2026-05-01 for v1.4-Device-Cleanup milestone*
