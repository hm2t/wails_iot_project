# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 技术栈

| 层级 | 技术 |
|------|------|
| 桌面框架 | [Wails v2](https://wails.io) |
| 后端 | Go 1.23 |
| 前端框架 | React 19 |
| 类型系统 | TypeScript 6 |
| 构建工具 | Vite 8 |
| CSS 框架 | Tailwind CSS v4 (`@import "tailwindcss"`, 无 config 文件) |
| UI 组件库 | shadcn/ui (radix-nova 风格) + Radix UI primitives |
| 图标 | Lucide icons |
| 状态管理 | Zustand v5 |
| 路由 | react-router-dom v7 |
| 国际化 | react-i18next + i18next-browser-languagedetector |
| 主题 | Catppuccin 四种风格 (Latte / Frappé / Macchiato / Mocha) |
| 字体 | Geist Variable (Google Fonts) + Nunito (本地 woff2) |

## 命令

```bash
wails dev                  # 实时开发模式（前端热更新 + Go 后端）
wails build                # 生产构建

# frontend/ 目录下：
pnpm dev                   # 仅 Vite dev server（不含 Go 后端）
pnpm build                 # TypeScript 类型检查 + Vite 生产构建
pnpm preview               # 预览生产构建产物
```

## 架构

Wails v2 桌面应用：Go 后端 + React 前端（Vite 打包）。

### 后端 (Go)

- `main.go` — 入口。通过 `//go:embed all:frontend/dist` 嵌入前端构建产物，启动 Wails 窗口（1024×768，深色背景）。
- `app.go` — `App` 结构体，包含 `startup(ctx)` 生命周期钩子和绑定的公开方法。`App` 上所有 public 方法自动暴露给前端。

### 前端 (React + TypeScript)

- `frontend/wailsjs/` — Wails 自动生成的桥接代码。**禁止手动编辑。** 从 Go `App` 结构体生成，前端通过它调用 Go 方法（如 `Greet(name: string): Promise<string>`）。
- `frontend/src/App.tsx` — 根组件。
- `frontend/src/components/ui/` — shadcn/ui 组件，通过 `shadcn` CLI 安装管理。
- `frontend/src/lib/utils.ts` — `cn()` 工具函数（`clsx` + `tailwind-merge`）。
- 路径别名：`@/` → `frontend/src/`（`vite.config.ts` 和 `tsconfig.json` 中均有配置）。

### 主题系统

使用 Catppuccin 四风格配色，通过 CSS 自定义属性（`index.css` 中的 `:root` / `.dark` 等选择器）定义设计令牌。Tailwind v4 使用 `@theme inline` 将 CSS 变量映射为 Tailwind 工具类。
