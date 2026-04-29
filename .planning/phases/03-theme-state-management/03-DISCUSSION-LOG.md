# Phase 3 Discussion Log

**Date:** 2026-04-29
**Phase:** 03-theme-state-management

## Areas Discussed

### 1. Store Persistence Design
- **Question:** Zustand 持久化方案？
- **Options:** Zustand persist middleware (推荐) | 手动 localStorage
- **Choice:** Zustand persist middleware (推荐)
- **Rationale:** Zustand v5 原生 persist 中间件，一行代码实现 localStorage 自动序列化，无需手动读写

### 2. Hook API Design
- **Question:** useTheme() 返回什么？
- **Options:** { isDark, toggle, setDark } (推荐) | { isDark, toggle } only | { theme, setTheme }
- **Choice:** { isDark, toggle, setDark } (推荐)
- **Rationale:** 覆盖所有使用场景——isDark 读状态，toggle 按钮翻转，setDark 程序化控制

### 3. Initial State & System Detection
- **Question:** 首次访问默认主题？
- **Options:** 默认暗色 (推荐) | 检测 prefers-color-scheme
- **Choice:** 默认暗色 (推荐)
- **Rationale:** 保持当前行为，确定性强的暗色默认。系统检测属于 v2 scope

### 4. Type Definitions Scope
- **Question:** types/theme.ts 定义哪些类型？
- **Options:** ThemeMode + ThemeStore (推荐) | Boolean only | Full flavor model
- **Choice:** ThemeMode + ThemeStore (推荐)
- **Rationale:** ThemeMode = 'light' | 'dark' 语义化，ThemeStore interface 文档价值，不预留 flavor（过度设计）

## Claude's Discretion
- persist middleware 具体配置（storage key, partialize）
- useMemo/useCallback 优化决策
- 是否导出 store 供非组件代码直接访问

## Deferred
- `prefers-color-scheme` 系统检测 → v2
- Catppuccin flavor 类型 → v2
