# Phase 3: Theme State Management — Context

**Gathered:** 2026-04-29
**Status:** Ready for planning

## Phase Boundary

从 App.tsx 中解耦主题状态管理。创建 Zustand store（theme-store.ts）、React hook（use-theme.ts）、类型定义（theme.ts），重构 App.tsx 使用 useTheme hook 替代内联 useState + useEffect。

**来自 Phase 2 的关键约束：** D-08 底层 `.dark` class 切换不变。D-10 Phase 3 加上 Zustand store + useTheme hook 封装。`@custom-variant dark (&:is(.dark *))` 保持。

## Implementation Decisions

### Store Persistence
- **D-01:** 使用 Zustand v5 内置 `persist` middleware 实现 localStorage 持久化
  - `create()` 包裹 `persist(storeDefinition, { name: 'theme-store' })`
  - 自动序列化/反序列化，无需手动 localStorage 操作
  - 刷新自动恢复上次选择

### Hook API
- **D-02:** `useTheme()` 返回 `{ isDark: boolean, toggle: () => void, setDark: (v: boolean) => void }`
  - `isDark` — 当前暗色状态
  - `toggle()` — 无参翻转，用于按钮点击
  - `setDark(v)` — 显式设置，用于程序化控制

### Initial State
- **D-03:** 首次访问（无 localStorage 记录）默认 dark=true
  - `prefers-color-scheme` 检测属于 v2 scope，后续可通过 `matchMedia` 初始化添加
  - Zustand persist 的初始值设为 `isDark: true`

### Type Definitions
- **D-04:** `types/theme.ts` 定义 `ThemeMode = 'light' | 'dark'` 和 `ThemeStore` interface
  - `ThemeMode` — 语义化字符串，API 可读
  - `ThemeStore` — `{ isDark: boolean; toggle: () => void; setDark: (v: boolean) => void }`
  - 不预留 Catppuccin flavor 类型（v2 scope，当前过度设计）

### File Structure
- **D-05:** `types/theme.ts` — 纯类型文件
- **D-06:** `stores/theme-store.ts` — Zustand store + persist middleware
- **D-07:** `hooks/use-theme.ts` — React hook，调用 Zustand store 暴露 `{ isDark, toggle, setDark }`
- **D-08:** `App.tsx` — 删除 `useState(dark)` / `useEffect`，替换为 `const { isDark, toggle } = useTheme()`

### Claude's Discretion
- store 中 persist middleware 的具体配置选项（storage key name, partialize 等）
- `useTheme` hook 是否包装额外的 useMemo/useCallback 优化
- 是否导出 theme-store 供非组件代码直接访问（除 hook 外）

## Canonical References

### Phase 2 output (theme infrastructure)
- `.planning/phases/02-shadcn-token-mapping-css-cleanup/02-CONTEXT.md` — D-08/D-09/D-10: `.dark` class mechanism, Phase 3 adds Zustand wrapping

### Phase scope and requirements
- `.planning/ROADMAP.md` — Phase 3 goal, requirements (STRUCT-02, STRUCT-03, STRUCT-05, CODE-01), 5 success criteria
- `.planning/REQUIREMENTS.md` — Detailed requirement descriptions

### Codebase
- `frontend/src/App.tsx` — Current `useState` + `useEffect` implementation to refactor
- `frontend/src/index.css` — `@custom-variant dark` mechanism (not modified)

### External docs
- Zustand v5 persist: https://zustand.docs.pmnd.rs/guides/persisting-store-data

## Existing Code Insights

### Reusable Assets
- Zustand v5.0.12 已在 `frontend/package.json` dependencies 中
- `frontend/src/index.css` — `.dark` class 切换机制由 Phase 2 确认不变

### Established Patterns
- kebab-case 文件名（theme-store.ts, use-theme.ts, theme.ts）
- Named exports（`export { useTheme }`）
- `@/` path alias → `frontend/src/`
- Tailwind v4 语义 class（bg-background, text-foreground）

### Integration Points
- `App.tsx:5-9` — 现有 `useState(dark)` + `useEffect` + `classList.toggle` 将被替换
- `App.tsx:14` — `<Button onClick={() => setDark(!dark)}>` 改为 `onClick={toggle}`
- `types/theme.ts` — 新文件，无现有依赖
- `stores/theme-store.ts` — 新文件，依赖 Zustand v5
- `hooks/use-theme.ts` — 新文件，依赖 theme-store

## Specific Ideas

用户偏好简洁 API：`{ isDark, toggle, setDark }` 三个字段。默认暗色保持不变。

## Deferred Ideas

- `prefers-color-scheme` 系统检测 → v2 requirements，可在 store 初始化中通过 `matchMedia` 添加
- Catppuccin flavor 选择（Latte/Frappé/Macchiato/Mocha）→ v2 scope，当前仅需 Latte + Frappé

---
*Phase: 03-theme-state-management*
*Context gathered: 2026-04-29*
