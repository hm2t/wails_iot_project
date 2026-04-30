# Phase 13: System Settings & Robustness — Context

**Gathered:** 2026-04-30
**Status:** Ready for research/planning

## Phase Boundary

提升物联网系统的交互深度与健壮性。实现设备别名的持久化编辑、操作日志的来源追溯、以及 MQTT 连接状态的实时看板与重连机制。

## Implementation Decisions

### Device Alias Management
- **D-01: Explicit Edit Icon**
  - 在 `BulbCard`, `TempCard`, `HumidityCard` 的标题旁边增加一个微小的 `Pencil` (Lucide) 图标。
  - 点击后弹出 `Dialog` 允许用户输入新的别名。
- **D-02: SQLite Persistence**
  - 别名修改将调用后端方法更新 `devices` 表中的 `name` 字段。
  - **优先级逻辑**：一旦用户设置了别名，即便收到带有不同名称描述的 MQTT 消息，也应优先显示 SQLite 中的别名。

### Log Source Sourcing
- **D-03: Binary Source Categorization**
  - 在 `internal/database` 的 `OperationLog` 结构中增加 `Source` 字段。
  - **分类**：
    - `APP`: 来自应用 UI 的控制指令（如点击开关）。
    - `DEVICE`: 来自硬件端的物理触发（如收到状态上报且值发生变化）。
- **D-04: UI Differentiation**
  - 在操作记录抽屉中，通过标签或颜色区分来源。

### MQTT Connectivity Dashboard
- **D-05: Real-time Status Indicator (Header)**
  - 在 Header 中添加状态组件。
  - **状态定义**：
    - 🟢 已连接 (Connected)
    - 🔴 已断开 (Disconnected)
    - 🟡 正在连接 (Connecting)
- **D-06: Explicit Reconnect UI**
  - 当状态为“已断开”时，Header 应显示红色状态灯、显示“已断开”文字，并提供一个“重连”按钮。
  - 点击重连将调用后端的连接逻辑，而不必重新输入配置。

## Canonical References

### Project Conventions
- `internal/database` — 数据库模型定义。
- `frontend/src/stores/device-store.ts` — 状态管理。

### Phase Scope
- `.planning/ROADMAP.md` — Phase 13 成功准则。
- `.planning/REQUIREMENTS.md` — REQ-LOGIC-11, 12, 13。

## Existing Code Insights

### Key Files to Modify
- `internal/database/db.go`: 扩展 `OperationLog` 结构。
- `app.go`: 增加 `UpdateDeviceName`, `GetConnectionStatus`, `ReconnectMQTT` 绑定方法。
- `frontend/src/components/features/*`: 增加编辑逻辑。
- `frontend/src/components/layout/header.tsx`: 集成状态灯。

## Specific Ideas
- 在 `device-store` 中增加 `isMqttConnected` 全局状态，由后端事件实时驱动。
- 别名修改对话框可以使用 shadcn/ui 的 `Dialog` + `Input`。

## Deferred Ideas
- 自动重连次数限制与指数退避。
- 更多系统级别的设置（如：消息推送偏好）。

---
*Phase: 13-system-settings-robustness*
*Context gathered: 2026-04-30*
