# Phase 20: Deletion Workflow Verification — Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-05-01
**Phase:** 20-deletion-workflow-verification
**Areas discussed:** Store cleanup + event wiring, Re-discovery verification, Edge cases & error handling

---

## Store Cleanup + Event Wiring

| Option | Description | Selected |
|--------|-------------|----------|
| Array filter 移除 | 直接在 lights/sensors 数组中 filter 掉对应 id | ✓ |
| 乐观删除 + 确认回滚 | 添加 markedForDeletion 集合，乐观隐藏后异步确认 | |
| Map keyed store 重构 | 用 Map 替代数组，删除变为 O(1) keyed delete | |

| Option | Description | Selected |
|--------|-------------|----------|
| App.tsx useEffect | 与现有 4 个监听器并列，统一管理 Wails 事件 | ✓ |
| DeleteDeviceDialog 回调内 | 在删除确认回调中直接 removeDevice | |

| Option | Description | Selected |
|--------|-------------|----------|
| 同时检查两种数组 | 从 lights 和 sensors 中同时 filter | ✓ |
| 按类型精准移除 | 事件 payload 携带设备类型 | |

| Option | Description | Selected |
|--------|-------------|----------|
| 无需 loading / 卡片立即消失 | Phase 19 的 AlertDialog 已提供足够确认 | ✓ |
| 短暂 loading 状态 | 卡片上显示"删除中..." | |
| Toast 通知确认 | 添加 toast "设备 [名称] 已删除" | |

**User's choice:** 全部选择推荐值
**Notes:** 用户明确要求每个选项给出推荐值

---

## Re-discovery Verification

| Option | Description | Selected |
|--------|-------------|----------|
| 自动化验证脚本 | Mock MQTT 消息 + Go test | |
| 手动端到端测试 | wails dev + MQTT 工具发测试消息 | ✓ |

| Option | Description | Selected |
|--------|-------------|----------|
| 新 ID / 新设备 | 重新创建，获得新数据库 ID | ✓ |
| 保留原 ID | 复用原 ID 重新创建 | |

| Option | Description | Selected |
|--------|-------------|----------|
| 记录为 UAT checklist | VERIFICATION.md 中记录测试步骤 | ✓ |
| 写验证指南文档 | 独立的 markdown 验证指南 | |

**User's choice:** 全部选择推荐值

---

## Edge Cases & Error Handling

| Option | Description | Selected |
|--------|-------------|----------|
| 信任后端序列化 / 无需额外处理 | DeleteDevice 在单一事务中完成 | ✓ |
| 前端去抖防护 | pendingDelete 集合短暂过滤 upsert | |
| 后端删除锁 | 删除期间阻塞 MQTT 处理 | |

| Option | Description | Selected |
|--------|-------------|----------|
| 不处理 / 信任 Wails IPC | 桌面应用 WebSocket 可靠 | ✓ |
| 轮询全量对比降级 | 5 秒定时轮询对比全量列表 | |

**User's choice:** 全部选择推荐值

---

## Claude's Discretion

- `removeDevice` action 的具体实现细节
- UAT checklist 的具体步骤编排
- `device-store.ts` 的 `DeviceStore` 类型声明更新

## Deferred Ideas

- 批量删除验证 — 单独阶段
- 删除操作审计日志前端展示 — 独立阶段

---

*Phase: 20-deletion-workflow-verification*
*Discussion log generated: 2026-05-01*
