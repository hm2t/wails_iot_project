# Phase 22: Blacklist Management — Context

**Gathered:** 2026-05-01
**Status:** Ready for planning

## Phase Boundary

提供黑名单管理界面，让用户查看当前被阻止重新发现的设备，并可以手动将设备从黑名单中移除，恢复其可被 MQTT 消息重新发现的能力。

## Implementation Decisions

### UI Placement
- **D-01: 侧边栏面板**
  - 在侧边栏底部（Separator 下方、ActivityLogDrawer/系统设置上方）添加一个可展开的黑名单区域。
  - 折叠时显示图标 + 黑名单设备数量徽章。
  - 展开时显示完整的黑名单设备列表，每个条目有解除按钮。

### Data Structure
- **D-02: 结构化黑名单数据**
  - Go 后端将 `deletedIDs map[string]bool` 升级为 `deletedDevices map[string]BlacklistEntry`。
  - `BlacklistEntry` 包含字段：`ID`、`Name`、`Room`、`Type`、`DeletedAt`（时间字符串）。
  - 在 `DeleteDevice` 时将设备的完整信息存入，让前端能展示设备名称和来源房间。
  - 前端直接使用后端返回的结构化 JSON 渲染列表。

### Operation Flow
- **D-03: 二次确认解除**
  - 点击条目的解除按钮后，弹出 AlertDialog 确认："确定将 [设备名] 从黑名单中移除吗？解除后设备可被重新发现。"
  - 确认 → 调用后端 `RemoveFromBlacklist(id)` → 条目从列表中消失。
  - 取消 → 不执行任何操作。
- **D-04: 等待 MQTT 重发现**
  - 解除黑名单后不主动触发重发现。设备在收到下一条 MQTT 消息后由后端 `handleLightUpdate`/`handleSensorUpdate` 自动创建。

### Backend API
- **D-05: 需要新增的 Go 绑定方法**
  - `GetBlacklist() []BlacklistEntry` — 返回当前黑名单中所有条目。
  - `RemoveFromBlacklist(id string)` — 从黑名单中删除指定设备。

### Claude's Discretion
- 面板的具体视觉样式（颜色、间距、图标选择）
- 空状态（无黑名单设备时显示什么）
- 10 秒自动过期是否保留（保留，因为大部分场景下自动清理就够用）

## Canonical References

### 当前黑名单实现
- `app.go:44-51` — App struct 定义（deletedIDs 字段）
- `app.go:347-358` — DeleteDevice 中的黑名单逻辑
- `app.go:166-176` — handleLightUpdate 中的黑名单检查
- `app.go:224-232` — handleSensorUpdate 中的黑名单检查

### 现有 UI 模式
- `frontend/src/components/layout/sidebar.tsx` — 侧边栏结构（在此处集成面板）
- `frontend/src/components/features/delete-device-dialog.tsx` — AlertDialog 确认模式（复用）
- `frontend/src/components/ui/alert-dialog.tsx` — shadcn AlertDialog 组件

### 相关 Phase 决策
- `.planning/phases/19-ui-management-interface/19-CONTEXT.md` — 删除确认交互模式
- `.planning/phases/20-deletion-workflow-verification/20-CONTEXT.md` — 黑名单重发现行为

## Existing Code Insights

### Reusable Assets
- `AlertDialog` + `Button` 组件 — 用于解除确认弹窗（已有模式：delete-device-dialog.tsx）
- shadcn/ui 组件库 — 所有 UI 原语已可用

### Established Patterns
- 侧边栏使用 `Separator` 分隔不同功能区域
- `delete-device-dialog.tsx` 中 `useState` + AlertDialog + stopPropagation 模式

### Integration Points
- `app.go` App struct — 需要添加 `GetBlacklist()` 和 `RemoveFromBlacklist(id)` 方法
- `sidebar.tsx` — 需要添加 BlacklistPanel 组件
- Wails bridge 自动生成 — `wails build` 会重新生成 binding

## Deferred Ideas

None — discussion stayed within phase scope.

---
*Phase: 22-blacklist-management*
*Context gathered: 2026-05-01*
