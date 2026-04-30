# Phase 10: Topic Normalization — Context

**Gathered:** 2026-04-30
**Status:** Ready for research/planning

## Phase Boundary

按照规范重构 MQTT 话题处理逻辑。建立一套能够解析层级话题、支持设备动态发现、并根据话题元数据（如房间、类型）自动路由和分类的系统。

## Implementation Decisions

### Topic Structure & Parsing
- **D-01: Standard Hierarchy**
  - 话题必须符合：`{system}/{location}/{device_type}/{device_id}/{category}`。
  - `{category}` 目前主要处理 `state`（状态上报）和 `cmd`（指令下发）。
- **D-02: Index-Based Parsing**
  - 使用 `strings.Split(topic, "/")` 进行解析。
  - 约定：索引 0=System, 1=Location, 2=Type, 3=ID, 4=Category。
- **D-03: Configurable System Name**
  - 在 `config.yaml` 中增加 `system` 字段（默认为 `smart_home`）。
  - 所有订阅和发布逻辑均以该配置为前缀。

### Subscription & Discovery
- **D-04: Precise State Subscription**
  - 应用启动并连接成功后，自动订阅 `{system}/+/+/+/state`。
  - 暂不订阅 `cmd` 或 `event` 话题，以减少不必要的消息流量和自循环。
- **D-05: Dynamic Device Discovery**
  - **后端逻辑**：当解析出的 `device_id` 不在当前内存状态中时，Go 后端应自动根据 `location`, `device_type` 等信息创建一个新的设备实例，并持久化（暂存内存，Phase 11 入库）。
  - **前端反馈**：前端 Zustand Store 需支持 `addDevice` 操作，确保新发现的设备能立即在 UI 上显示对应的卡片。

### UI Grouping (Logical)
- **D-06: Location-Based Display**
  - 前端 UI 的“房间过滤”功能将直接映射到话题中的 `{location}` 字段。
  - 侧边栏的房间列表应根据已发现设备的 `location` 动态生成（或从配置读取）。

## Canonical References

### Project Conventions
- `话题设计.md` — 核心层级命名规范。
- `internal/mqtt` — Phase 9 建立的底层通信包。

### Phase Scope
- `.planning/ROADMAP.md` — Phase 10 成功准则。
- `.planning/REQUIREMENTS.md` — REQ-LOGIC-04, 05。

## Existing Code Insights

### Reusable Assets
- `internal/config`: 需扩展 `system` 字段。
- `internal/mqtt`: 需增加 `Subscribe` 的高级封装。
- `frontend/src/stores/device-store.ts`: 需增加 `upsert` 逻辑（更新或新增）。

## Specific Ideas
- 在 Go 端实现一个 `TopicRouter` 结构，专门负责解析字符串并返回 `MqttMessage` 结构体。
- 设备类型（`device_type`）应与 UI 的图标/卡片组件建立映射关系（如 `light` -> `BulbCard`）。

## Deferred Ideas
- 复杂的通配符权限管理。
- 数据库层面的设备属性扩充（留到 Phase 11）。

---
*Phase: 10-topic-normalization*
*Context gathered: 2026-04-30*
