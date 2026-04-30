# Phase 12: UI Filtering & Search Logic — Context

**Gathered:** 2026-04-30
**Status:** Ready for research/planning

## Phase Boundary

完善前端设备管理界面的交互逻辑。实现侧边栏分类/房间过滤与顶部全局搜索的联动，确保用户在设备数量增多时能高效检索和管理。

## Implementation Decisions

### State Management
- **D-01: Centralized Filtering State**
  - 在全局 `device-store.ts` 中增加过滤相关的状态：
    - `searchQuery: string`: 当前搜索关键词。
    - `activeCategory: string`: 当前选中的分类（all, light, sensor, security）。
    - `activeRoom: string`: 当前选中的房间名（null 表示全部房间）。
- **D-02: Synchronized Updates**
  - Header 的搜索框输入将直接更新 Store 的 `searchQuery`。
  - Sidebar 的点击将直接更新 `activeCategory` 或 `activeRoom`。

### Filtering Logic
- **D-03: Multi-dimensional Intersection (交集过滤)**
  - 最终显示的设备列表是三个维度的交集：
    - (符合 Category) AND (符合 Room) AND (符合 Search Query)。
- **D-04: Cross-dimensional Fuzzy Search**
  - 搜索框应匹配：
    - 设备名称 (`name`)
    - 设备唯一 ID (`id`)
    - 房间名称 (`room`)
  - 匹配逻辑：不区分大小写的包含关系。

### UI & Interaction
- **D-05: Sidebar Navigation Behavior**
  - 点击“房间”时，保留当前的“分类”选中状态（叠加过滤）。
  - 为选中的房间/分类提供明确的高亮反馈。
- **D-06: Empty State Feedback**
  - 当过滤结果为空时，在主网格区域显示一个友好的提示（如：“未找到匹配的设备”）。

## Canonical References

### Project Conventions
- `frontend/src/stores/device-store.ts` — 状态管理核心。
- `shadcn/ui` — 保持 UI 风格一致性。

### Phase Scope
- `.planning/ROADMAP.md` — Phase 12 成功准则。
- `.planning/REQUIREMENTS.md` — REQ-LOGIC-09, 10。

## Existing Code Insights

### Key Files to Refactor
- `frontend/src/stores/device-store.ts`: 核心状态扩展。
- `frontend/src/components/layout/sidebar.tsx`: 接入全局过滤状态。
- `frontend/src/components/layout/header.tsx`: 实现搜索框双向绑定。
- `frontend/src/App.tsx`: 应用过滤逻辑并渲染结果。

## Specific Ideas
- 在 Store 中实现一个名为 `getFilteredDevices()` 的派生状态（Selector），以保持 UI 组件的简洁。
- 使用 `lucide-react` 的 `SearchX` 图标展示空结果状态。

## Deferred Ideas
- 搜索历史记录（Local Storage 存储）。
- 复杂的排序逻辑（按时间、按状态排序）。

---
*Phase: 12-ui-filtering-search-logic*
*Context gathered: 2026-04-30*
