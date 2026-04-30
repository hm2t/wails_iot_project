# Simple Wails

## What This Is

一个基于 Wails v2 的桌面应用项目，Go 后端 + React 前端（Vite 打包）。目前已完成 UI/UX 模拟原型和后端的 MQTT 持久化逻辑集成，正在进入 **data-insights** 里程碑，旨在实现设备历史数据的可视化分析能力。

## Core Value

提供一个直观、响应式的家庭物联网设备管理系统，支持真实的设备交互、自动连接配置以及历史数据分析监控。

## Current State
- **Shipped Version**: v1.3 — Data Insights (2026-05-01)
- **Current Milestone**: Completed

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


## Context
- **技术栈**: Wails v2, Go 1.23, React 19, Tailwind CSS v4, shadcn/ui, Zustand v5, Recharts (计划).
- **存储**: SQLite (GORM) 内置了每个传感器的最近 120 条记录。

## Key Decisions
| Decision | Rationale | Outcome |
|----------|-----------|---------|
| 采用 Recharts 作为图表库 | React 生态中高度可定制、支持响应式且轻量级的选择。 | — Pending |
| 弹窗展示图表 (Dialog/Drawer) | 避免主界面网格变得过于拥挤，点击卡片进入沉浸式的分析视图。 | — Pending |

---
*Last updated: 2026-05-01 for data-insights milestone*
