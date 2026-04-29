# Research: Stack — Catppuccin + Tailwind CSS v4 + shadcn/ui

**Project:** Simple Wails
**Researched:** 2026-04-29
**Confidence:** HIGH

## Key Findings

### 1. @catppuccin/tailwindcss v1.0.0 没有 latte.css

`package.json` 的 `files` 字段只包含 `frappe.css`, `macchiato.css`, `mocha.css`。每个 flavor 文件在 `:root` 中嵌入 Latte 作为默认亮色主题，通过 `@variant dark` 切换对应暗色 flavor。

导入 `frappe.css` → Latte (亮) + Frappé (暗)，正是项目需要的。

### 2. 导入顺序至关重要

```css
@import "tailwindcss";                              /* 1. 框架必须最先 */
@import "tw-animate-css";                            /* 2. 动画插件 */
@import "shadcn/tailwind.css";                       /* 3. shadcn 变量和动画 */
@import "@catppuccin/tailwindcss/frappe.css";        /* 4. Catppuccin 调色板 */
/* 如果需要自定义 dark 变体，必须在此之后定义 */
@custom-variant dark (&:is(.dark *));
```

### 3. 关键的兼容性问题

`@catppuccin/tailwindcss` 的 `@variant dark { :root }` 在 `@layer base` 内部，生成的 CSS 选择器可能是 `:is(.dark *):root`。当 `.dark` class 在 `<html>` 上时，`<html>` 没有 `.dark` 祖先，所以选择器可能不匹配。

**需要实际测试验证**：导入 frappe.css 后，切换 `.dark` class，检查 computed `--catppuccin-color-base` 是否真的改变。如果不改变，需要在项目自己的 `.dark` 块中使用硬编码的 Frappé hex 值。

### 4. Token 映射方案

所有 shadcn/ui 语义 token 映射到 Catppuccin `ctp-*` 变量：

| shadcn Token | Catppuccin | 说明 |
|-------------|-----------|------|
| `--background` | `ctp-base` | 主背景 |
| `--foreground` | `ctp-text` | 主文字 |
| `--card`, `--popover` | `ctp-mantle` | 抬高表面 |
| `--primary` | `ctp-blue` | 主强调色（蓝 = 标准操作色） |
| `--primary-foreground` | `ctp-crust` | 蓝色上的对比文字 |
| `--secondary`, `--muted`, `--accent` | `ctp-surface0` | 弱交互区域 |
| `--muted-foreground` | `ctp-subtext0` | 弱文字 |
| `--destructive` | `ctp-red` | 危险/错误 |
| `--border`, `--input` | `ctp-surface1` | 结构性边框 |
| `--ring` | `ctp-blue` | 聚焦环（与 primary 一致） |

### 5. 纯 CSS 集成

不需要 JS API、React provider 或 TypeScript 类型。现有的 `App.tsx` 中 `.dark` class 切换逻辑不变。

## Recommendations

1. **安全方案（推荐）**：在项目自己的 `:root` / `.dark` 块中使用硬编码 Catppuccin hex 值，不依赖 `var(--catppuccin-color-*)` 引用。这样确保兼容 `.dark` class 切换。

2. **优雅方案**：如果验证通过（`@variant dark` 正确响应 `.dark` class），使用 `var(--catppuccin-color-*)` 引用，可以一行 import 切换 flavor。

## Confidence

| 领域 | 置信度 | 原因 |
|------|--------|------|
| 包结构 | HIGH | 直接读取了 frappe.css 源码和 package.json |
| Token 映射 | HIGH | 与当前 index.css 中的 hex 值对照验证 |
| 导入顺序 | HIGH | Tailwind v4 `@variant` 解析行为 |
| .dark 兼容性 | MEDIUM | 需要浏览器实测验证 Flag-A |
