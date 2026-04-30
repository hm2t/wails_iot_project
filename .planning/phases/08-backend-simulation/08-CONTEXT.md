# Phase 8: Backend Simulation — Context

**Gathered:** 2026-04-30
**Status:** Ready for research/planning

## Phase Boundary

将前端 UI 与 Go 后端通过 Wails Bridge 连通，实现真实的“动态”数据模拟。重点在于建立一个健壮的异步通信模式，模拟 MQTT（EMQX）的消息流，并确保前端状态与后端同步。

## Implementation Decisions

### Communication Pattern
- **D-01: Event-Driven (Push) Strategy**
  - Go 后端将作为“事实来源”。
  - 使用 Go Goroutine 模拟后台任务，定期更新传感器数据或设备状态。
  - 通过 `runtime.EventsEmit` 将更新实时推送到前端，而不是由前端轮询。
- **D-02: Topic-Based MQTT Simulation**
  - 在 Go 内部模拟 MQTT Topic 机制（例如：`home/living-room/light/1/command`）。
  - 这为将来接入真实的 EMQX/MQTT Broker 提供了清晰的路径。

### Backend (Go) Architecture
- **D-03: Type-Specific Structs**
  - 定义明确的 Go 结构体：
    - `LightDevice`: 包含 ID, Name, IsOn。
    - `SensorDevice`: 包含 ID, Name, Value, Unit, Trend。
- **D-04: Bound Methods**
  - `ToggleDevice(id string, state bool)`: 处理来自前端的控制指令，并更新内部模拟状态。
  - `GetInitialState()`: 供前端在启动时拉取所有设备的初始快照。

### Frontend (React) State Management
- **D-05: Global Zustand Device Store**
  - 创建 `frontend/src/stores/device-store.ts`。
  - 存储中心化管理所有设备的状态。
  - 在 store 初始化时注册 Wails 事件监听器，接收来自后端的推送并自动更新 UI。
- **D-06: Store-Bound Components**
  - 重构 `BulbCard`, `TempCard`, `HumidityCard`，使其从 Zustand store 读取数据并调用 Bound methods，而不是使用内部 `useState`。

## Canonical References

### Project Conventions
- `GEMINI.md` — Wails Bridge 使用规范
- `CLAUDE.md` — 状态管理约定

### Phase Scope
- `.planning/ROADMAP.md` — Phase 8 success criteria
- `.planning/REQUIREMENTS.md` — IOT-04 详细需求

## Existing Code Insights

### Key Files to Modify
- `app.go`: 核心模拟逻辑所在地。
- `frontend/src/App.tsx`: 初始化 store 并分发数据。
- `frontend/src/components/features/*`: 重构为受控组件。

## Specific Ideas
- 在 Go 中使用 `time.Ticker` 来模拟传感器的微小数值漂移（Drift），让界面看起来是“活的”。
- 当 MQTT 连接 Modal 中的“测试连接”被点击时，模拟一个成功的连接序列。

## Deferred Ideas
- 真实的 MQTT 库集成（如 `paho.mqtt.golang`）— 留到下一个 Milestone。
- 历史数据的持久化存储（Database）。

---
*Phase: 08-backend-simulation*
*Context gathered: 2026-04-30*
