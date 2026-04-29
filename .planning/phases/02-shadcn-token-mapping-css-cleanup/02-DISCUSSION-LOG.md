# Phase 2 Discussion Log

**Phase:** 2 — shadcn Token Mapping + CSS Cleanup
**Date:** 2026-04-29

## Areas Discussed

### Area: Token 映射表

**Question:** Catppuccin 颜色如何对应 shadcn 语义 token？

**Decision:** 使用 Catppuccin 官方 Latte/Frappé hex 值映射到 shadcn token（见 CONTEXT.md D-01 完整映射表）。当前 index.css 中的值已接近正确，迁移时以表中值为准。映射表写入 styles/shadcn.css 头部注释。

**Key:** 色值来源为 Catppuccin 官方调色板（Latte 亮 + Frappé 暗），非随机选择。

---

### Area: CSS 文件结构

**Question:** index.css 如何拆分？

**Decision:** 拆为 2 个文件：
- `index.css` — import 清单 + @theme inline + @layer base + @font-face（~40 行）
- `styles/shadcn.css` — `:root` + `.dark` 两个 CSS 变量块（~45 行）

不拆更细。`@import "./styles/shadcn.css"` 在 `@custom-variant dark` 之前。

---

### Area: 暗色切换方式

**Question:** 暗色切换用什么方式？

**Decision:** 保持现有的 `.dark` class 机制不变。`@custom-variant dark (&:is(.dark *))` 不变。Phase 3 加 Zustand store。

---

## Summary

| Area | Decision | Claude Discretion |
|------|----------|-------------------|
| Token 映射表 | 官方 Latte/Frappé hex → shadcn token（表格见 CONTEXT.md）| 无 |
| CSS 文件结构 | 2 文件：index.css + styles/shadcn.css | 注释格式 |
| 暗色切换方式 | 保持 `.dark` class | 无 |

**Key constraint from Phase 1:** FLAG-A FAIL — hardcoded hex values. No third-party theme dependency.

**Deferred ideas:** 无

---
*Discussion log: 2026-04-29*
