# Simple Wails

## What This Is

一个基于 Wails v2 的桌面应用项目，Go 后端 + React 前端（Vite 打包）。目前已完成 UI/UX 模拟原型、后端 MQTT 持久化逻辑以及历史数据可视化。正在进入 **device-cleanup** 里程碑，旨在实现设备的删除与管理功能。

## Core Value

提供一个直观、响应式的家庭物联网设备管理系统，支持真实的设备交互、自动连接配置、历史数据分析以及灵活的设备生命周期管理（如删除失效设备）。

## Current State
- **Shipped Version**: v1.4 — Device Cleanup (2026-05-01)
- **Previous**: v1.3 — Data Insights
- **Next Milestone**: Planning

## Requirements

### Validated
<details>
<summary>v1.3 - Data Insights</summary>

- ✓ Backend History API (DATA-01)
- ✓ Recharts Component Implementation (DATA-02, 03)
- ✓ Dashboard Interactive Insight (DATA-04)
</details>

<details>
<summary>v1.2 - UI Logical Integration</summary>

- ✓ 使用 Viper 实现 YAML 配置和 MQTT 连接。
- ✓ 规范化 MQTT 话题设计与动态设备发现。
- ✓ 混合状态同步方案（DB 缓存 + MQTT Retained）。
- ✓ SQLite + GORM 数据持久化（元数据、日志、传感器历史）。
- ✓ UI 多维过滤与模糊搜索逻辑。
- ✓ 设备别名编辑与连接状态监控看板。
- ✓ 自定义房间名称与别名同步。
</details>

<details>
<summary>v1.1 - Home IoT UI Design</summary>

- ✓ 设计并实现主界面布局 (IOT-01)
- ✓ 实现灯泡设备开关控制功能 (IOT-02)
- ✓ 实现传感器数据可视化展示 (IOT-03)
- ✓ 模拟后端 IoT 设备数据流 (IOT-04)
</details>

### Active (v1.4-Device-Cleanup)
- [ ] **MGMT-01**: 在 Go 后端实现物理删除设备的 API（支持级联删除日志）。
- [ ] **MGMT-02**: 在前端卡片集成删除触发器（悬浮显示垃圾桶图标）。
- [ ] **MGMT-03**: 实现删除确认二次弹窗，防止误操作。
- [ ] **MGMT-04**: 验证删除后的动态发现逻辑（活跃设备自动重现）。

## Context
- **技术栈**: Wails v2, Go 1.23, React 19, Tailwind CSS v4, shadcn/ui, Zustand v5, Recharts.
- **存储**: SQLite (GORM)，支持级联删除配置。

## Key Decisions
| Decision | Rationale | Outcome |
|----------|-----------|---------|
| 级联物理删除 (Cascade Delete) | 彻底清理数据库，避免产生孤立的日志数据。 | — Approved |
| 卡片悬浮删除图标 | 保持主界面简洁，仅在需要时露出管理入口。 | — Approved |
| 允许自动发现 | 简化逻辑，如果设备仍在发布状态，视为有效设备。 | — Approved |

---
*Last updated: 2026-05-01 for v1.4-Device-Cleanup milestone*
