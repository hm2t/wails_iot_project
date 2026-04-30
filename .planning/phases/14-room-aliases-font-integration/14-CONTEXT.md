# Phase 14: Room Aliases & Font Integration — Context

**Gathered:** 2026-04-30
**Status:** Ready for research/planning

## Phase Boundary

此阶段旨在通过允许用户为从 MQTT 提取出的原始英文房间名称分配可读的中文别名，来进一步完善系统的本地化体验。**注意：关于“全局微软雅黑字体集成 (REQ-LOGIC-15)”的需求，用户已自行完成，本阶段只需专注房间别名逻辑。**

## Implementation Decisions

### Room Alias Management
- **D-01: Independent Room Table**
  - 在 SQLite 数据库中新建一个 `rooms` 表，结构类似于：`Location (PK), Alias, CreatedAt, UpdatedAt`。
  - 使用独立的表结构而不是简单的键值对，以便将来能够轻松扩展房间级别的其他属性（如：房间图标、隐藏状态等）。
- **D-02: Sidebar Inline Editing**
  - 在侧边栏的房间列表项旁添加一个类似设备卡片的“铅笔 (Pencil)”图标。
  - 只有在鼠标悬停 (hover) 到对应房间项时，编辑图标才显示。
  - 点击编辑图标后弹出一个小的 `Dialog`，允许用户输入该原始房间名的中文别名。
- **D-03: UI Display Priority**
  - 在侧边栏渲染时，前端应通过 Wails Bridge 获取最新的 `Room` 映射表。
  - 渲染房间名称时，优先显示 `Alias`，若为空则退回到原始的 `Location`。

## Canonical References

### Project Conventions
- `internal/database` — 数据库模型定义与迁移。
- `frontend/src/stores/device-store.ts` — 全局状态管理。

### Phase Scope
- `.planning/ROADMAP.md` — Phase 14 成功准则。
- `.planning/REQUIREMENTS.md` — REQ-LOGIC-14。

## Existing Code Insights

### Key Files to Modify
- `internal/database/db.go`: 增加 `Room` 模型结构，更新 `AutoMigrate`。
- `app.go`: 增加 `GetRooms`, `UpdateRoomAlias` 绑定方法。
- `frontend/src/components/layout/sidebar.tsx`: 重构房间列表渲染逻辑，集成编辑弹窗。
- `frontend/src/stores/device-store.ts`: 增加 `rooms` 的状态和同步逻辑。

## Specific Ideas
- 为了防止页面刷新导致的闪烁，可以在 `GetInitialState` 中一并返回所有的房间映射关系，而不是让前端发起两次单独的请求。

## Deferred/Dropped Ideas
- **全局字体集成 (REQ-LOGIC-15)**: 用户已手动完成，故取消开发任务。

---
*Phase: 14-room-aliases-font-integration*
*Context gathered: 2026-04-30*
