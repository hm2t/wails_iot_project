# Phase 23: Blacklist v2 — Context

**Gathered:** 2026-05-01
**Status:** Ready for planning

## Phase Boundary

黑名单从内存 map 升级为数据库持久化存储，永久保留（去掉自动过期），UI 重构为侧边栏独立入口 + Dialog 弹窗管理界面。

## Implementation Decisions

### Database
- **D-01: 新建 blacklist 表**
  - 字段：`id` (TEXT PK, 设备 ID)、`name` (TEXT)、`room` (TEXT)、`type` (TEXT)、`deleted_at` (DATETIME)。
  - 在 `database/db.go` 中定义 `BlacklistEntry` GORM 模型，`InitDB()` 中 `AutoMigrate`。
  - `DeleteDevice` 时写入 blacklist 表（替代内存 `deletedDevices` map）。
  - `RemoveFromBlacklist` 时从表中 DELETE。
  - MQTT handler 中检查黑名单改为查数据库：`SELECT COUNT(*) FROM blacklist WHERE id = ?`。
  - 移除 10 秒 `time.AfterFunc` 自动过期逻辑。
  - 移除 `App.deletedDevices` 和 `App.deletedMu` 字段。

### UI Layout
- **D-02: 侧边栏共存**
  - "黑名单"按钮排在"系统设置"上面，两者并存。
  - 移除现有的内联 `BlacklistPanel` 组件。
  - 新按钮样式与"系统设置"一致（图标 + 文字 + hover 效果）。
  - 图标使用 `ShieldOff`（Lucide）。

### Dialog Design
- **D-03: Dialog + 表格**
  - 点击"黑名单"按钮弹出 shadcn `Dialog`。
  - Dialog 标题："黑名单管理"，描述："被屏蔽的设备不会被自动重新发现"。
  - 内容区域：表格展示，列：设备名称、设备 ID、房间、类型、删除时间。
  - 每行右侧有"移出"按钮（destructive variant）。
  - 点击"移出"后弹出 AlertDialog 二次确认："确定将 [设备名] 移出黑名单吗？"。
  - 顶部或底部有"全部清空"按钮（清空整个黑名单，也需要 AlertDialog 确认）。
- **D-04: 逐条操作**
  - 每行独立"移出"按钮，无需复选框批量选择。
  - 支持"全部清空"一键移除所有条目。

### Claude's Discretion
- Dialog 具体样式（圆角、间距、阴影）
- 表格为空时的 empty state 文案
- `BlacklistEntry` 结构体字段命名（Go 端和 TS 端对齐）

## Canonical References

### Phase 22（当前实现，需要重构）
- `app.go:44-51` — `deletedDevices map[string]BlacklistEntry`，将被移除
- `app.go:347-358` — `DeleteDevice` 中的黑名单写入逻辑
- `app.go:166-176` — MQTT handler 中的黑名单检查
- `frontend/src/components/features/blacklist-panel.tsx` — 当前内联面板，将被替换

### 数据库
- `internal/database/db.go` — GORM 模型定义，需添加 `BlacklistEntry`
- 现有 `Device` 模型作为参考

### UI 组件
- `frontend/src/components/ui/dialog.tsx` — shadcn Dialog
- `frontend/src/components/ui/alert-dialog.tsx` — 二次确认弹窗
- `frontend/src/components/layout/sidebar.tsx` — 侧边栏按钮布局

## Existing Code Insights

### Reusable Assets
- `AlertDialog` + `Button destructive` — 移出确认（Phase 22 模式可复用）
- `sidebar.tsx` 中"系统设置"按钮的样式可作为"黑名单"按钮模板

### Integration Points
- `database/db.go` — 新增 `BlacklistEntry` 模型
- `app.go` — 替换内存 map 为数据库操作
- `sidebar.tsx` — 替换 BlacklistPanel 为按钮 + Dialog
- 移除 `blacklist-panel.tsx`（不再需要）

## Deferred Ideas

None.

---
*Phase: 23-blacklist-v2*
*Context gathered: 2026-05-01*
