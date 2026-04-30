# Phase 11: Persistent Data Flow — Context

**Gathered:** 2026-04-30
**Status:** Ready for research/planning

## Phase Boundary

实现基于 SQLite + GORM 的本地持久化存储。将内存状态转换为数据库状态，实现“启动即加载”的闭环，并对传感器历史数据和操作日志进行自动化管理。

## Implementation Decisions

### Persistence Tech Stack
- **D-01: GORM + SQLite**
  - 使用 GORM 作为 ORM 框架，SQLite 作为底层数据库。
  - 数据库文件命名为 `iot.db`，存放在程序运行根目录。
- **D-02: Auto-Migration**
  - 程序启动时自动执行 `AutoMigrate`，确保数据库表结构与 Go 定义同步。

### Data Management Strategies
- **D-03: Sensor History (120 Records Limit)**
  - **策略**：即时清理（AfterCreate Hook）。
  - **逻辑**：每当某个传感器插入一条新记录后，检查该传感器的记录总数。若超过 120 条，则删除最旧的记录。
- **D-04: Operation Logs (1000 Records Limit)**
  - **策略**：数量滚动保留。
  - **逻辑**：用户的控制指令（如 ToggleDevice）将记录到 `operation_logs` 表，全局保留最近 1000 条，超出的部分在每次插入时异步清理。

### Synchronization Flow
- **D-05: DB-First Hydration**
  - 应用启动流程：
    1. 初始化数据库。
    2. 从 `devices` 表加载所有设备元数据。
    3. 从 `states` 表（或关联查询）加载各设备的最后已知值。
    4. 将数据填充至 `AppState` 并推送给前端。
- **D-06: Real-time Persistence**
  - 收到 MQTT `state` 消息后：
    1. 解析数据。
    2. 更新 `devices` 表的状态字段。
    3. 插入 `sensor_logs`。
    4. 通知前端 UI。

## Canonical References

### Project Conventions
- `internal/config`: 用于获取系统名称前缀。
- `internal/mqtt`: 数据流来源。

### Phase Scope
- `.planning/ROADMAP.md` — Phase 11 成功准则。
- `.planning/REQUIREMENTS.md` — REQ-LOGIC-06, 07, 08。

## Existing Code Insights

### Key Changes Needed
- `app.go`: 移除硬编码的 Mock 数据列表，改为从 DB 初始化。
- 创建 `internal/database` 包处理所有存储逻辑。
- 在 `startup` 中建立 DB 与 MQTT 的协作顺序。

## Specific Ideas
- 使用 GORM 的 `DeletedAt` 功能实现软删除（可选，视日志需求而定，目前暂定物理删除以保持体积）。
- 在前端 UI 的“操作记录”抽屉中，现在可以真实拉取数据库中的历史记录。

## Deferred Ideas
- 数据库加密。
- 历史数据的 CSV/Excel 导出功能。

---
*Phase: 11-persistent-data-flow*
*Context gathered: 2026-04-30*
