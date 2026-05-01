# Phase 23: Blacklist v2 - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.

**Date:** 2026-05-01
**Phase:** 23-blacklist-v2
**Areas discussed:** 数据库方案, 系统设置去向, 弹窗界面设计

---

## 数据库方案

| Option | Description | Selected |
|--------|-------------|----------|
| 新建 blacklist 表 | 独立表，字段 id/name/room/type/deleted_at | ✓ |
| devices 表加软删除字段 | deleted_at 时间戳，需改大量查询 | |

---

## 系统设置去向

| Option | Description | Selected |
|--------|-------------|----------|
| 并入黑名单弹窗 | 两个 Tab 在一个 Dialog 内 | |
| 与系统设置共存 | 两个按钮都在侧边栏，黑名单在上 | ✓ |
| 完全移除系统设置 | 只保留黑名单入口 | |

---

## 弹窗界面设计

| Option | Description | Selected |
|--------|-------------|----------|
| Dialog + 表格列表 | 表格展示设备信息，每行移出按钮 | ✓ |
| Sheet 抽屉 | 右侧滑出 | |

| Option | Description | Selected |
|--------|-------------|----------|
| 逐条 + 全部清空 | 每行独立按钮 + 顶部全部清空 | ✓ |
| 复选框批量操作 | 多选后批量移除 | |

---

## Claude's Discretion

- Dialog 视觉样式
- Empty state 文案
- 字段命名

## Deferred Ideas

None

---
*Phase: 23-blacklist-v2*
*Discussion log generated: 2026-05-01*
