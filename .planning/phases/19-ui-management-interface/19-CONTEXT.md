# Phase 19: UI Management Interface — Context

**Gathered:** 2026-05-01
**Status:** Ready for research/planning

## Phase Boundary

为设备卡片集成删除交互。通过在 UI 上添加删除触发器及配套的二次确认对话框，使用户能够安全、直观地发起设备清理操作。

## Implementation Decisions

### Interaction Design
- **D-01: Diagonal Separation (对角分离排列)**
  - “编辑别名”和“查看图表”图标继续保留在 `CardHeader` 标题旁，作为高频管理/分析入口。
  - “删除设备”图标（Trash2）将放置在卡片的**右下角**（可以是 `CardContent` 的右下浮动位置或特定的 `CardFooter` 区域）。
  - **理由**：物理隔离危险操作，减少误触风险，同时保持顶部区域不拥挤。
- **D-02: Hover-to-Reveal**
  - 删除图标默认设为 `opacity-0`。
  - 仅在卡片处于 `group-hover` 状态时才变为 `opacity-100`，保持平时的视觉纯净。

### Confirmation Logic
- **D-03: Standard Alert Dialog**
  - 使用 shadcn/ui 的 `AlertDialog` 组件。
  - 弹窗内容需明确告知用户：**“此操作不可逆，将永久删除设备及其所有历史记录。”**
  - “确认删除”按钮应使用危险色（Destructive red）。

### Visual Feedback
- **D-04: Trash Icon Style**
  - 垃圾桶图标使用红色（如 `text-destructive` 或 `text-red-500`）。
  - 悬浮在图标上时可以增加轻微的缩放或亮度变化。

## Canonical References

### Project Conventions
- `frontend/src/components/ui/card.tsx` — 基础卡片结构。
- `shadcn/ui` — 确认弹窗组件规范。

### Phase Scope
- `.planning/ROADMAP.md` — Phase 19 成功准则。
- `.planning/REQUIREMENTS.md` — REQ-MGMT-02, 03。

## Existing Code Insights

### Key Files to Refactor
- `frontend/src/components/features/bulb-card.tsx`
- `frontend/src/components/features/temp-card.tsx`
- `frontend/src/components/features/humidity-card.tsx`
- 新增 `frontend/src/components/features/delete-device-dialog.tsx` 以封装删除确认逻辑。

## Specific Ideas
- 在 `DeleteDeviceDialog` 内部显示设备的名称，确保用户知道自己正在删哪个。
- 删除按钮点击后，在弹窗确认前，可以给卡片增加一个非常轻微的红色边框闪烁（可选）。

## Deferred Ideas
- 批量勾选并删除。

---
*Phase: 19-ui-management-interface*
*Context gathered: 2026-05-01*
