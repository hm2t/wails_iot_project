# Phase 16: Chart Component Implementation — Context

**Gathered:** 2026-05-01
**Status:** Ready for research/planning

## Phase Boundary

为物联网仪表盘集成专业的数据可视化能力。引入 Recharts 图表库，设计并封装一个可复用的历史数据展示组件（`SensorChart`），用于将 SQLite 中存储的 120 条时间序列数据转化为直观的趋势图。

## Implementation Decisions

### Visualization Design
- **D-01: Gradient Area Chart**
  - 图表类型采用面积图 (`AreaChart` / `Area`)，曲线下方带有平滑的半透明渐变色填充，相比纯折线图更具现代感和视觉体积感。
- **D-02: Clean Data Presentation**
  - 在折线/面积边界上默认**隐藏数据圆点 (`dot={false}`)**，确保图表在渲染 120 个密集数据点时保持干净、不拥挤。
  - 提供 `Tooltip`，仅在用户鼠标悬浮（或手指触摸）特定时间点时，显示激活的十字准星和具体数值圆点。

### Theming & Alerts
- **D-03: Dynamic Alert Colors**
  - 图表不使用单一固定的主题色，而是**动态继承触发它的传感器卡片的告警颜色**。
  - 例如：如果 `TempCard` 当前处于“高温红色告警”状态，弹出的图表其线条和渐变面积也将使用对应的红色（如 `text-red-500` 对应的 hex 值），从而在视觉逻辑上保持高度一致。

### Component Architecture
- **D-04: Reusable Chart Wrapper**
  - 创建独立的 `SensorChart` 组件，它接收统一的 Props（如 `data`, `color`, `unit`）。
  - 该组件负责处理 Recharts 的 `ResponsiveContainer`、`XAxis` (时间格式化)、`YAxis` (自适应范围) 以及自定义 `Tooltip`。

## Canonical References

### Project Conventions
- `frontend/src/lib/utils.ts` — Tailwind 颜色值提取（如果需要将 class 转换为 hex）。
- `shadcn/ui` — 保持弹窗/背景的暗色模式一致性。

### Phase Scope
- `.planning/ROADMAP.md` — Phase 16 成功准则。
- `.planning/REQUIREMENTS.md` — REQ-DATA-02, 03。

## Existing Code Insights

### Reusable Assets
- `frontend/src/components/features/temp-card.tsx` 和 `humidity-card.tsx` 内部已经实现了阈值颜色逻辑（`getStatusColor`, `getProgressColor`），图表组件应复用或接收这些颜色判定。

## Specific Ideas
- X轴的时间格式化：原始数据 `CreatedAt` 包含完整日期，图表 X 轴可以只截取并显示 `HH:mm`。
- Y轴的数据范围：建议设置 `domain={['auto', 'auto']}` 或 `['dataMin - 1', 'dataMax + 1']`，避免数据波动较小时曲线显得太平。

## Deferred Ideas
- 双轴图表（同时显示温度和湿度对比）。
- 自定义时间范围选择器（1小时、24小时、7天等，目前后端仅支持固定的最新 120 条）。

---
*Phase: 16-chart-component*
*Context gathered: 2026-05-01*
