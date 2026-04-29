# Research: Features — Theme System + Directory Structure

**Project:** Simple Wails
**Researched:** 2026-04-29
**Confidence:** HIGH

## Table Stakes (必须有)

| ID | Feature | 复杂度 | 依赖 |
|----|---------|--------|------|
| TS-1 | 导入 `@catppuccin/tailwindcss/frappe.css` | 低 | 无 |
| TS-2 | shadcn/ui 语义 token → Catppuccin 调色板映射（`:root` + `.dark`） | 中 | TS-1 |
| TS-3 | `.dark` class 切换与 Catppuccin 暗色模式兼容 | 中 | TS-2 |
| TS-4 | 全局 baseline 样式（`@layer base` 中的 `*` 和 `body`） | 低 | TS-2 |
| TS-5 | 前后端目录结构优化 | 中 | 无 |
| TS-6 | `@/` 路径别名可用（已有，确认不变） | 低 | 无 |
| TS-7 | 文件命名规范一致 | 低 | TS-5 |
| TS-8 | 主题状态持久化（localStorage） | 低 | TS-3 |

## Differentiators (锦上添花)

| ID | Feature | 复杂度 | 依赖 |
|----|---------|--------|------|
| DF-1 | `useTheme` hook — 封装主题切换逻辑 | 低 | TS-3 |
| DF-2 | Zustand theme store — 全局主题状态 | 低 | TS-3 |
| DF-3 | 系统偏好检测（`prefers-color-scheme` 作为初始值） | 低 | DF-1 |
| DF-4 | CSS 主题切换过渡动画 | 中 | TS-2 |
| DF-5 | Latte / Frappé flavor 标签文档 | 低 | TS-2 |
| DF-6 | 创建 `components/features/` 目录结构 | 低 | TS-5 |
| DF-7 | 滚动条 Catppuccin 样式 | 低 | TS-2 |

## Anti-Features (本次不做)

| 项目 | 原因 |
|------|------|
| 同时导入 4 个 flavor | 只需要 Latte + Frappé，过度设计 |
| CSS-in-JS 方案 | 项目用 Tailwind CSS v4，保持一致性 |
| Go 后端管理主题状态 | 主题是纯前端 UI 关注点 |
| 用户自定义颜色功能 | 超出当前范围 |
| 构建时主题选择 | `.dark` class 动态切换就够 |
| ESLint/Prettier 配置 | 本次聚焦主题和结构，工具链另开 |
| 测试框架 | 本次不做，后续需要时再配置 |

## 依赖图

```
TS-1 (import frappe.css)
 ├─→ TS-2 (token mapping) ──→ TS-3 (.dark 兼容) ──→ TS-8 (持久化)
 │                              └─→ DF-1 (useTheme hook) ──→ DF-2 (Zustand store)
 │                                                             └─→ DF-3 (system pref)
 └─→ TS-4 (baseline 样式)

TS-5 (目录结构) ──→ TS-7 (命名规范)
  └─→ DF-6 (features 目录)

DF-4 (过渡动画) ── 独立，可以在 Phase 2 之后
```

## v1 推荐范围

- **Phase 1**: TS-1 ~ TS-4 (主题) + TS-5 ~ TS-7 (结构)
- **Phase 2**: DF-1 + DF-2 (主题状态管理层)
- **Deferred**: DF-4 ~ DF-7
