# Phase 7: Sensor Data Display — Context

**Gathered:** 2026-04-30
**Status:** Ready for research/planning

## Phase Boundary

实现传感器数据监控卡片，包括温度、湿度等。这些卡片需要能够清晰展示实时数值、单位、以及趋势或进度条。视觉效果需支持阈值告警，并与现有组件库保持一致。

## Implementation Decisions

### Visualization Design
- **D-01: Text + Trend/Progress**
  - 除了粗体数值和单位外，卡片还应包含趋势指示器（如上升/下降箭头）或小型进度条（用于百分比数据如湿度）。
- **D-02: Color Alerts (Thresholds)**
  - 支持异常值的高亮显示。
  - 例如：温度过高时，图标或数值颜色切换为红色（Catppuccin Red），正常时使用标准色（如 Blue）。

### Component Architecture
- **D-03: Specific Type Cards**
  - 不使用单一的通用 SensorCard，而是为每种传感器类型创建特定的组件（如 `TempCard`, `HumidityCard`）。
  - 这样可以更精确地控制每种传感器的特定逻辑（例如温度的 ℃ 处理 vs 湿度的百分比进度条）。
- **D-04: Feature Components Location**
  - 组件将存放在 `frontend/src/components/features/` 目录下。

### Visual Feedback
- **D-05: Consistent Iconography**
  - 继续使用 `lucide-react` 图标。
  - 颜色应用需遵循 Catppuccin 调色板。

## Canonical References

### Project Conventions
- `GEMINI.md` — Wails + React 基础约定
- `CLAUDE.md` — 命名规范

### Phase Scope
- `.planning/ROADMAP.md` — Phase 7 success criteria
- `.planning/REQUIREMENTS.md` — IOT-03 详细需求

## Existing Code Insights

### Reusable Assets
- `frontend/src/components/ui/card.tsx`: 基础布局容器。
- `frontend/src/components/ui/badge.tsx`: 可能用于展示状态或趋势。
- `frontend/src/App.tsx`: 包含目前的占位符布局。

## Specific Ideas
- 温度计卡片可以有一个小型的垂直进度条模拟液柱。
- 湿度卡片可以使用圆形的进度环或水平进度条展示 0-100%。

## Deferred Ideas
- 历史数据图表（留到未来里程碑）。
- 真实的传感器数据采集逻辑（留到 Phase 8）。

---
*Phase: 07-sensor-data-display*
*Context gathered: 2026-04-30*
