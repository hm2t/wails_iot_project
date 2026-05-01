# Phase 20: Deletion Workflow Verification — Context

**Gathered:** 2026-05-01
**Status:** Ready for planning

## Phase Boundary

确保设备删除流程端到端闭环：前端 Zustand store 监听后端 `device_deleted` 事件并即时移除设备卡片，无需刷新页面；同时验证被删除的活跃设备（继续发送 MQTT 消息）能被系统重新发现。

## Implementation Decisions

### Store Cleanup + Event Wiring
- **D-01: Array filter 移除** — 在 `device-store.ts` 新增 `removeDevice(id)` action，同时从 `lights` 和 `sensors` 数组中 filter 掉对应 id。
- **D-02: App.tsx useEffect 监听** — 在 `App.tsx` 的 `useEffect` 中与现有的 `device_update`、`device_discovered` 等 4 个监听器并列添加 `EventsOn("device_deleted")`，收到后调用 `removeDevice(id)`。
- **D-03: 无额外反馈** — 删除确认后卡片立即消失，不加 loading 或 toast。Phase 19 的 AlertDialog 已提供足够的用户确认。

### Re-discovery Verification
- **D-04: 手动端到端验证** — 运行 `wails dev`，手动删除设备后通过 MQTT 工具发送测试消息，观察前端是否重新出现设备卡片。
- **D-05: 新 ID / 新设备** — 被删除设备再次发送 MQTT 时，后端作为全新设备创建（新数据库 ID），前端通过已有的 `device_discovered` 事件自动 upsert 显示。

### Edge Cases
- **D-06: 信任后端序列化** — `DeleteDevice` 在单一事务中完成删除 + 事件发射，SQLite 序列化写入保证一致性。前端收到 `device_deleted` 后立即 filter，后续 `device_discovered` 由 upsert 重新创建。无需额外竞态处理。
- **D-07: 不处理事件丢失** — Wails EventsEmit/On 基于内部 WebSocket，桌面应用场景下可靠。不做轮询降级。

### Claude's Discretion
- `removeDevice` action 的具体实现细节
- UAT checklist 的具体步骤编排
- 是否需要在 `device-store.ts` 的 `DeviceStore` 类型声明中新增 `removeDevice` 方法签名

## Specific Ideas

- 验证步骤应写入 VERIFICATION.md 的 UAT checklist format，包含：前置条件（MQTT broker 在线 + 有活跃设备）、操作步骤（删除设备 → 发送 MQTT 消息 → 观察 UI）、预期结果（设备卡片重新出现）

## Canonical References

### 后端删除逻辑
- `app.go:314-341` — `DeleteDevice` 方法：事务删除 + `EventsEmit("device_deleted", id)` 事件发射
- `app.go` (全文) — 了解 `device_update`、`device_discovered` 事件发射模式

### 前端状态管理
- `frontend/src/stores/device-store.ts` — Zustand store 结构，需新增 `removeDevice` action
- `frontend/src/App.tsx:29-68` — 现有 Wails 事件监听器模式（`EventsOn` + cleanup），需新增 `device_deleted` 监听
- `frontend/src/components/features/delete-device-dialog.tsx` — Phase 19 的删除确认弹窗，调用 `DeleteDevice(id)`

### 需求追踪
- `.planning/REQUIREMENTS.md` — REQ-MGMT-04（即时 store 移除）、REQ-MGMT-05（MQTT 重发现验证）
- `.planning/ROADMAP.md` — Phase 20 成功准则
- `.planning/phases/18-backend-deletion-logic/18-CONTEXT.md` — D-02: `device_deleted` 事件设计
- `.planning/phases/19-ui-management-interface/19-CONTEXT.md` — 删除按钮集成决策

## Existing Code Insights

### Reusable Assets
- `useDeviceStore` hook — 现有的 Zustand store，已有 `upsertLight`/`upsertSensor` 模式
- `runtime.EventsOn` pattern — `App.tsx` 中已有的 4 个事件监听器，提供标准的 bind/unbind 模式
- `useEffect` cleanup — 返回清理函数以 unbind 事件监听器

### Established Patterns
- Wails 事件总线：后端 `EventsEmit` → 前端 `EventsOn`，payload 传递简单类型
- Store actions：通过 `create()` 工厂函数定义，actions 通过 `set()` 和 `get()` 操作状态

### Integration Points
- `App.tsx:useEffect` — 在此处添加第 5 个事件监听器（`device_deleted`）
- `device-store.ts` — 新增 `removeDevice` action，被 App.tsx 中的事件回调调用
- 后端 MQTT 处理逻辑 — 新设备发现时自动 emit `device_discovered`，前端的已有监听器会 `upsert` 新设备

## Deferred Ideas

- 批量删除验证 — 未来如有多选删除功能需单独验证
- 删除操作审计日志 — 后端已有基础，前端展示可独立阶段

---
*Phase: 20-deletion-workflow-verification*
*Context gathered: 2026-05-01*
