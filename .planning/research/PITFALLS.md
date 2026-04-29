# Research: Pitfalls — Catppuccin + shadcn/ui + Tailwind CSS v4 + Wails

**Project:** Simple Wails
**Researched:** 2026-04-29
**Confidence:** MEDIUM (未在浏览器中实测)

## Critical Pitfalls

### Pitfall 1: `@variant dark { :root }` 可能与 `.dark` class 不兼容

**问题**：`@catppuccin/tailwindcss` 在 `@layer base` 内使用 `@variant dark { :root { ... } }`。Tailwind v4 通过 `@custom-variant dark (&:is(.dark *))` 定义 dark 变体后，生成的 CSS 选择器为 `:is(.dark *):root`。当 `.dark` 直接在 `<html>` 上时，`<html>` 没有 `.dark` 祖先，选择器**可能不匹配**。

**当前项目的 dark 切换方式**：`document.documentElement.classList.toggle('dark')` → `.dark` 在 `<html>` 上。

**后果**：切换 `.dark` 后 Catppuccin 变量不会更新为 Frappé 值，暗色模式显示亮色。

**预防**：
- **方案 A（安全）**：在项目自己的 `.dark` 块中使用硬编码 Frappé hex 值，不依赖 `var(--catppuccin-color-*)` 引用
- **方案 B（优雅，需验证）**：导入后在浏览器 DevTools 中切换 `.dark` class，检查 `--catppuccin-color-base` computed 值是否正确切换

**检测**：打开 DevTools → Computed → 搜索 `--catppuccin-color` → 切换 `.dark` → 值应变化

**验证标志**：FLAG-A — 需要在 THEME-01 阶段实测

### Pitfall 2: 假设 Catppuccin 包替换了 shadcn 语义 token

`@catppuccin/tailwindcss` 定义 `--color-ctp-*`，**不定义** `--background`, `--foreground`, `--primary` 等。必须保留项目自己的语义 token 映射层。

### Pitfall 3: 导入不存在的 latte.css

`import "@catppuccin/tailwindcss/latte.css"` → 文件不存在错误。只导入一个 flavor 文件。

### Pitfall 4: 导入顺序不当

`@custom-variant dark` 必须在 Catppuccin import 之后（如果覆盖默认 dark 变体）或之前（如果依赖包内默认），顺序取决于期望的行为。

### Pitfall 5: Wails embed 路径变更

重构目录时如果改变了 frontend 输出路径，`main.go` 中的 `//go:embed all:frontend/dist` 需要同步更新。

## Moderate Pitfalls

### Pitfall 6: 组件中使用 ctp-* 类而非语义 token

`bg-ctp-base` 直接用在 shadcn 组件中会绕过语义层。坚持用 `bg-background`, `text-foreground` 等语义 token。

### Pitfall 7: CSS 变量命名冲突

不要定义 `--color-ctp-*` 变量（这是 Catppuccin 的命名空间）。如果需要自定义颜色，用其他前缀。

### Pitfall 8: 只运行 pnpm dev 而不运行 wails dev

修改 Go 结构体后，Wails bridge 代码需要 `wails dev` 重新生成。纯 CSS 变更不受影响。

## Phase-Specific Warnings

| Phase | 关键注意点 |
|-------|-----------|
| THEME-01 | FLAG-A：验证 `@variant dark` 是否响应 `.dark` class |
| THEME-02 | 保留 `:root` / `.dark` 语义 token 块，不丢失映射 |
| THEME-03 | 纯增量变更，低风险 |
| STRUCT-01 | 验证 `wails build` 后 embed 路径仍然正确 |

## Wails 特定提醒

- `main.go` 中 `BackgroundColour: {R:27, G:38, B:54}` 是 Mocha crust 的近似值。切换到 Frappé 后，可更新为 Frappé crust `{R:35, G:38, B:52}` (`#232634`)
