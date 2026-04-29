# Phase 1 Discussion Log

**Phase:** 1 — Catppuccin Import + Compatibility Verification
**Date:** 2026-04-29

## Areas Discussed

### Area: Import 顺序

**Question:** `@import "@catppuccin/tailwindcss/frappe.css"` 应该放在 index.css 的什么位置？

**Options presented:**
- 在 shadcn/tailwind.css 之后，@custom-variant dark 之后（即：先定义变体，再导入依赖变体的包）

**Decision:** `@custom-variant dark (&:is(.dark *))` 在 import 之前定义。Tailwind v4 构建时展开 `@variant dark` 为当前定义的变体——先定义确保 frappe.css 使用 class-based dark 而非 media query。

**Recommended order:**
```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@custom-variant dark (&:is(.dark *));
@import "@catppuccin/tailwindcss/frappe.css";
```

---

### Area: 验证方法

**Question:** 如何判断 FLAG-A 是否通过？

**Options presented:**
- 浏览器 DevTools Computed 值验证（三步走）

**Decision:** DevTools 验证法——
1. `wails dev` 启动
2. Computed 面板搜索 `--catppuccin-color-base`
3. 应用内切换 `.dark` → 观察值从 Latte `#eff1f5` 变为 Frappé `#303446`
4. 同步检查 `--color-ctp-base` 和 `bg-ctp-base` class

**判定标准:** `.dark` class 切换后 computed 值变化 → 通过。不变 → 失败。

---

### Area: 回退策略

**Question:** 如果 FLAG-A 失败（`@variant dark` 不响应 `.dark` class），Phase 2 用什么方案？

**Options presented:**
- 硬编码 Catppuccin 官方 hex 值（不依赖 `var(--catppuccin-color-*)` 引用）

**Decision:** 
- FLAG-A 失败 → Phase 2 使用硬编码 Latte/Frappé hex 值
- 无论结果如何保留 frappe.css import（`ctp-*` 工具类始终可用）
- FLAG-A 结果必须在 Phase 2 规划文档中明确记录

---

## Summary

| Area | Decision | Claude Discretion |
|------|----------|-------------------|
| Import 顺序 | `@custom-variant dark` 在 `@catppuccin/tailwindcss/frappe.css` 之前 | 无 |
| 验证方法 | DevTools computed 值检测 | 是否添加临时测试元素 |
| 回退策略 | 硬编码官方 hex 值 | 无 |

**Deferred ideas:** 无

---
*Discussion log: 2026-04-29*
