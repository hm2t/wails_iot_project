# Research: Architecture — Theme System + Directory Structure

**Project:** Simple Wails
**Researched:** 2026-04-29
**Confidence:** HIGH

## 主题系统架构：5 层 CSS 变量级联

```
Layer 1: Catppuccin Flavor 变量 (@catppuccin/tailwindcss/frappe.css)
  :root { --catppuccin-color-base: #eff1f5; }  ← Latte
  .dark { --catppuccin-color-base: #303446; }  ← Frappé
  @theme inline { --color-ctp-base: var(--catppuccin-color-base); }
          │
          ▼
Layer 2: ctp-* Tailwind 工具类 (Tailwind 自动生成)
  bg-ctp-base, text-ctp-text (直接调色板引用)
          │
          ▼
Layer 3: shadcn/ui 语义 Token (styles/shadcn.css)
  :root { --background: var(--color-ctp-base); }
  :root { --primary: var(--color-ctp-blue); }
  (无需 .dark 块 — ctp-* 自动跟随 flavor 切换)
          │
          ▼
Layer 4: Tailwind 工具映射 (index.css @theme inline)
  --color-background: var(--background);
  --color-primary: var(--primary);
          │
          ▼
Layer 5: 组件 className (button.tsx, input.tsx)
  bg-background, text-foreground, bg-primary
```

## 数据流：主题切换

```
用户点击 Toggle
  → useTheme().toggle()
    → Zustand store: setDark(!isDark)
      → useEffect: document.documentElement.classList.toggle('dark')
        → CSS 级联自动重算:
          --catppuccin-color-* → --color-ctp-* → --background 等 → 组件重新渲染
```

## 组件职责

| 组件 | 职责 | 文件 |
|------|------|------|
| Catppuccin CSS | 提供 Latte/Frappé 调色板 CSS 变量 | `node_modules/@catppuccin/tailwindcss/frappe.css` |
| shadcn Theme CSS | 语义 token → ctp-* 映射 | `frontend/src/styles/shadcn.css` (新建) |
| Tailwind Base CSS | import 清单、@theme inline、@layer base | `frontend/src/index.css` (重构) |
| useTheme Hook | 主题切换 + 持久化 | `frontend/src/hooks/use-theme.ts` (新建) |
| Zustand Theme Store | 全局主题状态 | `frontend/src/stores/theme-store.ts` (新建) |
| App.tsx | 根组件，使用 useTheme | `frontend/src/App.tsx` (简化) |

## 目录结构对比

**现在 (8 files):**
```
frontend/src/
  main.tsx
  App.tsx
  index.css           ← 137 行，混合 import + theme vars + @layer
  components/ui/{button,input}.tsx
  lib/utils.ts
  assets/fonts/...
```

**目标 (阶段 1):**
```
frontend/src/
  main.tsx
  App.tsx              ← 简化：使用 useTheme hook 代替 useState
  index.css            ← 精简：~40 行 import + @theme + @layer
  styles/
    shadcn.css         ← 新建：语义 token → ctp-* 映射 (~35 行)
  hooks/
    use-theme.ts       ← 新建：主题切换逻辑
  stores/
    theme-store.ts     ← 新建：Zustand 主题状态
  components/
    ui/{button,input}.tsx
    features/          ← 新建 (空，预留)
  lib/utils.ts
  types/
    theme.ts           ← 新建：主题类型定义
  assets/fonts/...
```

## 构建顺序

```
Phase 1: THEME-01 (导入包 + 验证)
  依赖: 无
  风险: 低 — 仅添加 import，不修改现有代码
  产出: index.css 增加 @import "@catppuccin/tailwindcss/frappe.css"
  验证: 检查 `--color-ctp-base` 在浏览器中是否可用

Phase 2: THEME-02 (Token 映射迁移)
  依赖: Phase 1
  风险: 中 — 将 hex 值替换为 var(--color-ctp-*) 引用
  产出: 创建 styles/shadcn.css，重构 index.css
  验证: 亮/暗模式视觉与迁移前一致

Phase 3: THEME-03 (主题状态管理)
  依赖: Phase 2 (可并行)
  风险: 低 — 增量添加
  产出: stores/theme-store.ts, hooks/use-theme.ts
  验证: 切换流畅，localStorage 持久化工作

Phase 4: STRUCT-01/02 (目录优化)
  依赖: Phase 2
  风险: 低 — 机械移动，TypeScript 捕获导入错误
  产出: 创建 features/, types/ 目录，移动文件
  验证: wails dev 正常工作
```
