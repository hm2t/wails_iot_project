# Phase 5: Layout & Navigation — Context

**Gathered:** 2026-04-30
**Status:** Ready for research/planning

## Phase Boundary

实现家庭物联网（IoT）设备管理界面的基础骨架。包括侧边栏导航、顶部状态栏、以及响应式的设备管理网格布局。重点在于建立一个可扩展的 UI 框架，支持后续的 MQTT 连接和设备控制功能。

## Implementation Decisions

### Layout Architecture
- **D-01: Sidebar + Top Bar Structure**
  - 使用侧边栏（Sidebar）作为主要导航容器。
  - 顶部状态栏（Top Bar）用于展示全局信息和操作按钮。
- **D-02: Auto-Adaptive Grid**
  - 主内容区域采用响应式网格布局，根据窗口宽度自动调整列数，确保设备卡片在各种尺寸下均有良好表现。

### UI Components & Features
- **D-03: MQTT Connection Modal**
  - 在顶部状态栏添加一个连接按钮，点击后打开 Modal 弹窗。
  - Modal 用于配置 EMQX 物联网系统连接参数（Broker Address, Port, Client ID, etc.）。
- **D-04: Status Overview Summary**
  - 在界面顶部或侧边栏顶部展示设备状态概览（如：在线设备数、活跃告警）。
- **D-05: Room/Category Filtering**
  - 侧边栏包含按房间（客厅、厨房等）或类别（灯光、传感器）过滤设备的标签或链接。
- **D-06: Activity Logs Drawer**
  - 添加一个活动日志侧滑抽屉，用于展示近期的操作历史（如：XX 灯已开启）。
- **D-07: Device Search Bar**
  - 在顶部状态栏集成搜索框，支持通过名称快速检索设备。

### Theme & Styling
- **D-08: Consistent Catppuccin Theme**
  - 严格遵循现有的 Catppuccin (Latte/Frappé) 主题系统。
  - 主题切换按钮保留在顶部状态栏。

## Canonical References

### Project Conventions
- `GEMINI.md` — Wails + React + Tailwind v4 基础约定
- `CLAUDE.md` — 命名规范和目录结构约定

### Phase Scope
- `.planning/ROADMAP.md` — Phase 5 goal and success criteria
- `.planning/REQUIREMENTS.md` — IOT-01 详细需求

## Existing Code Insights

### Reusable Assets
- `frontend/src/components/ui/button.tsx`: 用于导航和操作按钮。
- `frontend/src/hooks/use-theme.ts`: 用于管理主题切换。
- `frontend/src/lib/utils.ts`: `cn()` 工具函数用于样式合并。

## Specific Ideas
- 考虑使用 `lucide-react` 提供丰富的 IoT 相关图标。
- 侧边栏可以根据需要支持折叠状态，以节省空间。

## Deferred Ideas
- 实际的 MQTT 逻辑处理（留到 Phase 8）。
- 具体的设备卡片交互（留到 Phase 6 & 7）。

---
*Phase: 05-layout-navigation*
*Context gathered: 2026-04-30*
