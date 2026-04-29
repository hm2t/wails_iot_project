# Phase 1: Catppuccin Import + Compatibility Verification — Context

**Gathered:** 2026-04-29
**Status:** Ready for planning

## Phase Boundary

验证 `@catppuccin/tailwindcss/frappe.css` 是否能与项目的 `.dark` class 切换模式正常协作。这是整个主题迁移的决策关口——Phase 1 的结果决定 Phase 2 的方案。

**交付物：** 导入成功、FLAG-A 已解决（通过或失败均有文档化的后续方案）

## Implementation Decisions

### Import 顺序
- **D-01:** `@custom-variant dark (&:is(.dark *))` 必须定义在 `@import "@catppuccin/tailwindcss/frappe.css"` **之前**
- **D-02:** index.css 推荐顺序：`tailwindcss` → `tw-animate-css` → `shadcn/tailwind.css` → `@custom-variant dark (...)` → `@catppuccin/tailwindcss/frappe.css`
- **理由:** frappe.css 内部的 `@variant dark { :root }` 在 Tailwind v4 构建时展开为当前定义的 dark 变体。如果 import 时 dark 还是默认的 `@media (prefers-color-scheme: dark)`，就不会响应 `.dark` class

### 验证方法
- **D-03:** 使用浏览器 DevTools 验证，三步走：
  1. 导入 frappe.css 后启动 `wails dev`
  2. DevTools → Elements → `<html>` → Computed → 搜索 `--catppuccin-color-base`
  3. 点击应用内暗色切换按钮 → 观察值是否从 Latte `#eff1f5` 变为 Frappé `#303446`
- **D-04:** 同时检查 `--color-ctp-base` 和 `bg-ctp-base` class 是否在两种模式下都正确
- **判定:** `--catppuccin-color-base` computed 值在 `.dark` 切换后变化 → FLAG-A 通过；不变 → FLAG-A 失败

### 回退策略
- **D-05:** 如果 FLAG-A 失败，Phase 2 使用**硬编码 Catppuccin 官方 hex 值**（而非 `var(--catppuccin-color-*)` 引用）
- **D-06:** 无论 FLAG-A 结果如何，保留 frappe.css 的 import（`ctp-*` 工具类如 `bg-ctp-base` 始终可用）
- **D-07:** FLAG-A 结果（通过/失败）必须在 CONTEXT.md 更新或 PLAN.md 中明确记录，Phase 2 的 planner 据此选择方案

### Claude's Discretion
- 验证时是否添加临时的颜色测试元素
- 测试元素的具体内容和位置

## Canonical References

### Phase scope and requirements
- `.planning/ROADMAP.md` — Phase 1 goal, success criteria (4 items), requirements (THEME-01, THEME-03)
- `.planning/REQUIREMENTS.md` — THEME-01 (导入验证), THEME-03 (.dark class 兼容验证)

### Import strategy research
- `.planning/research/PITFALLS.md` — FLAG-A 详细分析，Pitfall 2 (`@variant dark` 兼容性), Pitfall 4 (只有 3 个 CSS 文件), Pitfall 5 (import 顺序)
- `.planning/research/STACK.md` — @catppuccin/tailwindcss 包结构，关键发现 #2 (import 顺序), #3 (不需要额外的 .dark 块)

### Codebase context
- `.planning/codebase/STACK.md` — 技术栈完整清单
- `frontend/node_modules/@catppuccin/tailwindcss/frappe.css` — 包源码（`@variant dark` 内部结构）
- `frontend/node_modules/@catppuccin/tailwindcss/package.json` — 确认 `files` 字段不含 `latte.css`

## Existing Code Insights

### Reusable Assets
- `frontend/src/App.tsx` — 已有 `.dark` class toggle 逻辑（`useState` + `useEffect` → `document.documentElement.classList.toggle`），可直接用于验证
- `frontend/src/components/ui/button.tsx` — 使用语义 Tailwind class，验证迁移后视觉不变

### Established Patterns
- 暗色模式通过 `document.documentElement.classList.toggle('dark')` 控制
- shadcn/ui 组件使用 `@custom-variant dark (&:is(.dark *))` 
- Tailwind v4 无 config 文件，纯 `@import` + CSS 自定义属性

### Integration Points
- `frontend/src/index.css` — 唯一需要修改的文件（添加一行 import）
- 不需要修改 Go 后端任何代码
- 不需要安装新 npm 包（`@catppuccin/tailwindcss` 已在 `package.json` 中）

## Deferred Ideas

None — 讨论严格在 Phase 1 范围内

---
*Phase: 01-catppuccin-import-compatibility-verification*
*Context gathered: 2026-04-29*
