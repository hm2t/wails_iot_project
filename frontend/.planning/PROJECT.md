# Simple Wails

## What This Is

一个基于 Wails v2 的桌面应用项目，Go 后端 + React 前端（Vite 打包）。目前处于脚手架阶段，正在建立规范的项目基础——统一主题系统、优化目录结构、规范化代码组织。

## Core Value

提供一套干净、可维护的 Wails + React + Tailwind CSS v4 桌面应用基础架构，作为后续功能开发的标准起点。

## Requirements

### Validated

- ✓ Wails v2 桌面应用框架 — 现有
- ✓ Go 后端（`main.go`, `app.go`）— 现有
- ✓ React 19 + TypeScript 6 + Vite 8 前端 — 现有
- ✓ shadcn/ui (radix-nova) 组件系统 — 现有（Button, Input）
- ✓ Tailwind CSS v4 样式系统 — 现有

### Active

- [ ] **THEME-01**: 使用官方 `@catppuccin/tailwindcss` 替换当前手写的 Catppuccin CSS 变量
- [ ] **THEME-02**: 亮色模式使用 Latte，暗色模式使用 Frappé，通过 `.dark` class 切换
- [ ] **THEME-03**: shadcn/ui 组件的语义设计令牌（primary, secondary, background 等）映射到 Catppuccin 调色板
- [ ] **STRUCT-01**: 优化前端目录结构，建立清晰的模块分层
- [ ] **STRUCT-02**: 代码文件遵循一致的命名和组织约定

### Out of Scope

- 具体业务功能开发 — 本次仅做基础设施规范化
- ESLint/Prettier 配置 — 后续需要时再添加
- 测试框架搭建 — 后续需要时再添加
- CI/CD 配置 — 后续需要时再添加

## Context

- **技术栈**: Wails v2.12.0, Go 1.23, React 19, TypeScript 6, Vite 8, Tailwind CSS v4, shadcn/ui (radix-nova), Zustand v5, react-router-dom v7
- **主题方案**: 已安装 `@catppuccin/tailwindcss` v1.0.0，可通过 import 对应 CSS 文件引入四个 flavor 的调色板
- **当前主题状态**: `frontend/src/index.css` 中有大量手写的 CSS 自定义属性，模仿了 Catppuccin Latte/Mocha 但非官方版本
- **主题切换方式**: 通过 `document.documentElement.classList.toggle('dark')` 控制，已在 `App.tsx` 中实现

## Constraints

- **技术栈**: Wails v2 + React + Tailwind CSS v4（不可更改）
- **主题**: 必须使用 Catppuccin 官方调色板
- **UI 组件**: 使用 shadcn/ui (radix-nova 风格)，主题变更需兼容已有组件
- **兼容性**: 必须支持 `.dark` class 切换模式（shadcn/ui 标准模式）

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| 使用 @catppuccin/tailwindcss v1 替代手写 CSS 变量 | 官方包提供标准化的颜色映射和更新维护 | — Pending |
| Latte 亮色 + Frappé 暗色 | 用户指定偏好 | — Pending |
| 暗色通过 @import frappe.css + .dark 选择器 | 与 shadcn/ui 的 `.dark` 模式兼容 | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-04-29 after initialization*
