# Phase 22: Blacklist Management - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-05-01
**Phase:** 22-blacklist-management
**Areas discussed:** 界面位置, 数据结构, 操作流程

---

## 界面位置

| Option | Description | Selected |
|--------|-------------|----------|
| 侧边栏面板 | 侧边栏底部可展开区域，始终可见 | ✓ |
| Header 图标 + 弹窗 | 顶部图标按钮，点击弹出 Dialog | |
| 系统设置页面 | 独立 Tab 或页面 | |

---

## 数据结构

| Option | Description | Selected |
|--------|-------------|----------|
| 升级为结构化数据 | map[string]BlacklistEntry 包含 ID/Name/Room/Type/DeletedAt | ✓ |
| 仅存储 ID 字符串 | 保持 map[string]bool | |

---

## 操作流程

| Option | Description | Selected |
|--------|-------------|----------|
| 需要二次确认 | AlertDialog 确认后解除 | ✓ |
| 直接解除 | 无确认步骤 | |

| Option | Description | Selected |
|--------|-------------|----------|
| 等待 MQTT 消息 | 解除后等待下一条 MQTT 消息自动重发现 | ✓ |
| 主动触发重发现 | 解除后立即扫描重发现 | |

---

## Claude's Discretion

- 面板视觉样式
- 空状态设计
- 10s 自动过期是否保留

## Deferred Ideas

None

---
*Phase: 22-blacklist-management*
*Discussion log generated: 2026-05-01*
