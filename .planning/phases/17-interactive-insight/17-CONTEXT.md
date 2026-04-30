# Phase 17: Dashboard Interactive Insight — Context

**Gathered:** 2026-05-01
**Status:** Ready for research/planning

## Phase Boundary

将 Phase 15 的后端历史数据 API 与 Phase 16 的前端图表组件集成到现有的仪表盘中。赋予环境监控卡片（如温度、湿度）深入数据分析的能力，而不破坏现有的整洁 UI。

## Implementation Decisions

### Interaction Design
- **D-01: Explicit Icon Trigger**
  - 不将整个卡片设为可点击，而是在卡片标题区域（例如编辑图标旁）增加一个专门的“查看图表 (LineChart)”图标。
  - 这样可以保留卡片作为纯展示面板的清晰语义，避免误触。

### UI Presentation
- **D-02: Central Dialog Modal**
  - 历史图表将在屏幕中央的模态框 (Dialog) 中弹出，而不是侧滑抽屉。
  - 这允许图表占据更宽的屏幕空间（如 `max-w-2xl`），非常适合横向时间序列数据的展示和分析。

### Data Flow Integration
- **D-03: On-Demand Fetching**
  - 历史数据**不**应在应用启动时全量加载到 Frontend Store。
  - 只有当用户点击某传感器的图表图标时，才临时调用 `FetchSensorHistory(id)` 获取那 120 条数据并喂给 `SensorChart` 组件。
  - 弹窗关闭时可以清理或保留该局部状态。

## Canonical References

### Project Conventions
- `shadcn/ui` — 使用 `Dialog` 组件实现弹窗。
- `frontend/src/components/features/sensor-chart.tsx` — Phase 16 创建的图表基础组件。

### Phase Scope
- `.planning/ROADMAP.md` — Phase 17 成功准则。
- `.planning/REQUIREMENTS.md` — REQ-DATA-04。

## Existing Code Insights

### Key Files to Modify
- `frontend/src/components/features/temp-card.tsx`
- `frontend/src/components/features/humidity-card.tsx`
- 新增 `frontend/src/components/features/sensor-history-dialog.tsx` 以封装请求逻辑和图表展示。

## Specific Ideas
- 在 Dialog 的标题栏，除了显示设备别名，还可以同步显示当前的实时数值（通过直接读取 Store）。
- 当 API 请求中时，Dialog 内部显示一个 `Loader2` 旋转动画。

## Deferred Ideas
- 数据对比视图（如：在同一个图表里画出室内和室外的两条温度曲线）。

---
*Phase: 17-interactive-insight*
*Context gathered: 2026-05-01*
