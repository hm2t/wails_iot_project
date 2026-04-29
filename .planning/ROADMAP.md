# Roadmap: Simple Wails — 项目基础规范化

**Created:** 2026-04-29
**Phases:** 4
**Coverage:** 13/13 v1 requirements mapped ✓

## Summary

| # | Phase | Goal | Requirements | Success Criteria |
|---|-------|------|--------------|------------------|
| 1 | Catppuccin Import + Compatibility Verification | 验证 @catppuccin/tailwindcss 与 .dark class 切换兼容 | THEME-01, THEME-03 | 4 |
| 2 | shadcn Token Mapping + CSS Cleanup | 1/1 | Complete    | 2026-04-29 |
| 3 | Theme State Management | 1/1 | Complete    | 2026-04-29 |
| 4 | Directory Conventions + Package Cleanup | 目录规范 + 命名统一 + package 清理 | STRUCT-04, STRUCT-06, CODE-03 | 5 |

---

## Phase 1: Catppuccin Import + Compatibility Verification

**Goal:** 验证 @catppuccin/tailwindcss 与 .dark class 切换兼容

**Requirements:** THEME-01, THEME-03

**Plans:** 1 plan

**Success Criteria:**
1. `@import "@catppuccin/tailwindcss/frappe.css"` 添加到 index.css，`wails dev` 无错误
2. ctp-* Tailwind 工具类可在浏览器 DevTools 中解析为有效 CSS 颜色值
3. **FLAG-A 已解决**：切换 .dark class 后 Frappé 暗色值正确生效，或 fallback 方案已文档化
4. 构建产物与 Catppuccin 包无 import 错误

**Risk:** 中 — @variant dark 可能与 .dark class 不兼容

**Plans:**
- [x] 01-01-PLAN.md — Add frappe.css import, add verification elements, verify with DevTools, document FLAG-A result

---

## Phase 2: shadcn Token Mapping + CSS Cleanup

**Goal:** 完整的 Catppuccin 语义 token 系统，清理旧 CSS

**Requirements:** THEME-02, THEME-04, STRUCT-01, CODE-02

**Plans:** 1/1 plans complete

**Success Criteria:**
1. `styles/shadcn.css` 存在，所有 shadcn 语义 token 映射到 Catppuccin 调色板
2. index.css 不再包含手写的 `:root` / `.dark` CSS 变量块
3. shadcn/ui Button 和 Input 在亮色 (Latte) 和暗色 (Frappé) 下显示正确颜色
4. index.css import 顺序符合文档规定的正确序列
5. 所有组件 className 仅使用语义 Tailwind class（无硬编码 hex 值）

**Plans:**
- [x] 02-01-PLAN.md — Create shadcn.css with 29 token mappings, refactor index.css, visual verification

---

## Phase 3: Theme State Management

**Goal:** 从 App.tsx 中解耦主题状态管理

**Requirements:** STRUCT-02, STRUCT-03, STRUCT-05, CODE-01

**Plans:** 1/1 plans complete

**UI hint:** yes
**Tech:** Zustand store + React hook + localStorage 持久化

**Success Criteria:**
1. `types/theme.ts` 定义了 ThemeMode, ThemeStore 等类型
2. `stores/theme-store.ts` (Zustand) 管理 isDark, toggle, 和 localStorage 持久化
3. `hooks/use-theme.ts` 提供 isDark 和 toggle 供任意组件消费
4. App.tsx 使用 useTheme hook，无内联 useState 管理暗色模式
5. 主题选择在页面刷新后持久保留

**Plans:**
- [x] 03-01-PLAN.md — Create types/theme.ts, stores/theme-store.ts, hooks/use-theme.ts; refactor App.tsx to use useTheme hook

---

## Phase 4: Directory Conventions + Package Cleanup

**Goal:** 目录规范 + 命名统一 + package 清理

**Requirements:** STRUCT-04, STRUCT-06, CODE-03

**Plans:** 1 plan

**Success Criteria:**
1. `frontend/src/components/features/` 目录存在（空，预留）
2. 所有源文件遵循 kebab-case 命名
3. shadcn 仅在 devDependencies 中
4. `wails dev` 无构建错误
5. `pnpm ls shadcn` 无 peer dependency 警告

**Plans:**
- [x] 04-01-PLAN.md — Create features/ directory, verify kebab-case naming, move shadcn to devDependencies

---

## Coverage Map

```
THEME-01 → Phase 1
THEME-02 → Phase 2
THEME-03 → Phase 1
THEME-04 → Phase 2
STRUCT-01 → Phase 2
STRUCT-02 → Phase 3
STRUCT-03 → Phase 3
STRUCT-04 → Phase 4
STRUCT-05 → Phase 3
STRUCT-06 → Phase 4
CODE-01 → Phase 3
CODE-02 → Phase 2
CODE-03 → Phase 4
```

**Total:** 13/13 v1 requirements mapped — 100% coverage ✓

## Dependency Graph

```
Phase 1 (import + verify)
  └─→ Phase 2 (token mapping + CSS cleanup)
        ├─→ Phase 3 (state management) [可并行 if scope allows]
        └─→ Phase 4 (conventions + cleanup) [依赖 Phase 2]

Phase 4 也可与 Phase 3 并行（互相独立）
```

## Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| Phase 1 仅 2 个需求 | 首先解决最高风险项 (FLAG-A: @variant dark 兼容性)，为 Phase 2 决策做依据 |
| Phase 2 合并 THEME-02/04 + STRUCT-01 + CODE-02 | Token 映射、CSS 清理和 styles 目录创建自然内聚 |
| Phase 3 提取状态层 | hooks + stores + types + App.tsx 重构一起做，形成完整主题状态管理层 |
| Phase 4 作为最终清理 | 独立的结构改进，放在最后避免干扰前面 phases |

## Progress

| Phase | Status | Started | Completed |
|-------|--------|---------|-----------|
| 1 | Complete (1 plan) | 2026-04-29 | 2026-04-29 |
| 2 | Planned (1 plan) | — | — |
| 3 | Planned (1 plan) | — | — |
| 4 | Planned (1 plan) | — | — |

---
*Roadmap created: 2026-04-29*
