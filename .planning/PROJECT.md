# Simple Wails

## What This Is

一个基于 Wails v2 的桌面应用项目，Go 后端 + React 前端（Vite 打包）。目前已完成家庭物联网（IoT）设备管理界面的原型开发。

## Core Value

提供一个直观、响应式的家庭物联网设备管理系统，支持设备控制（如开关灯）和实时传感器数据展示。

## Current State
- **Shipped Version**: v1.1 — Home IoT UI Design (2026-04-30)
- **Features**: Dashboard Layout, Bulb Controls, Sensor Visualization, Backend Simulation Loop.

## Requirements

### Validated
<details>
<summary>v1.1 - Home IoT UI Design</summary>

- ✓ 设计并实现主界面布局 (IOT-01)
- ✓ 实现灯泡设备开关控制功能 (IOT-02)
- ✓ 实现传感器数据可视化展示 (IOT-03)
- ✓ 模拟后端 IoT 设备数据流 (IOT-04)
</details>

<details>
<summary>v1.0 - 项目基础规范化</summary>

- ✓ Wails v2 桌面应用框架
- ✓ Go 后端（`main.go`, `app.go`）
- ✓ React 19 + TypeScript 6 + Vite 8 前端
- ✓ shadcn/ui (radix-nova) 组件系统
- ✓ Tailwind CSS v4 样式系统
- ✓ Catppuccin 主题系统集成（Latte & Frappé）
- ✓ 基于 Zustand 的主题状态管理
- ✓ 规范化目录结构与命名约定
</details>

## Next Milestone Goals
- **Real Hardware Integration**: 接入真实的 EMQX/MQTT Broker。
- **Advanced UI Features**: 添加历史轨迹图表和多房间管理。
- **System Hardening**: 增加 ESLint/Prettier 约束和单元测试。

## Context
- **技术栈**: Wails v2.12.0, Go 1.23, React 19, TypeScript 6, Vite 8, Tailwind CSS v4, shadcn/ui, Zustand v5
- **主题**: Catppuccin (Latte/Frappé)，支持 `.dark` 模式切换
- **当前状态**: 已完成 UI/UX 模拟原型，系统具备事件驱动的数据同步能力。

---
*Last updated: 2026-04-30 after v1.1 release*
