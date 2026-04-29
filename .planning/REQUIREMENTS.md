# Requirements: Simple Wails — 项目基础规范化

**Defined:** 2026-04-29
**Core Value:** 提供一套干净、可维护的 Wails + React + Tailwind CSS v4 桌面应用基础架构

## v1 Requirements

### Theme — Catppuccin Integration

- [ ] **THEME-01**: 导入 `@catppuccin/tailwindcss/frappe.css`，验证 `ctp-*` 工具类可用
- [x] **THEME-02**: 将 shadcn/ui 语义设计令牌映射到 Catppuccin 调色板
  - 亮色模式使用 Latte 色值
  - 暗色模式使用 Frappé 色值
- [ ] **THEME-03**: 验证 `.dark` class 切换时亮/暗模式正确工作
- [x] **THEME-04**: 清理旧的手写 CSS 变量（`index.css` 中重复的 `:root` / `.dark` 块）

### Structure — 目录优化

- [x] **STRUCT-01**: 创建 `frontend/src/styles/` 目录，提取 shadcn 语义 token 到 `shadcn.css`
- [x] **STRUCT-02**: 创建 `frontend/src/hooks/` 目录，提取主题逻辑到 `use-theme.ts`
- [x] **STRUCT-03**: 创建 `frontend/src/stores/` 目录，添加 `theme-store.ts` (Zustand)
- [ ] **STRUCT-04**: 创建 `frontend/src/components/features/` 目录（预留业务组件）
- [x] **STRUCT-05**: 创建 `frontend/src/types/` 目录，添加主题类型定义 `theme.ts`
- [ ] **STRUCT-06**: 所有源文件使用一致的 kebab-case 文件名

### Code — 代码规范化

- [x] **CODE-01**: `App.tsx` 使用 `useTheme` hook 替代内联 `useState` 主题切换
- [x] **CODE-02**: 所有颜色使用语义 Tailwind class（`bg-background`），禁止硬编码 hex 值
- [ ] **CODE-03**: 将 `shadcn` 从 `dependencies` 移至 `devDependencies`

## v2 Requirements

- 主题切换过渡动画
- 系统 `prefers-color-scheme` 检测
- 多语言支持的 Catppuccin 本地化颜色映射
- 添加 `frontend/wailsjs/` 到 `.gitignore`（需评估对构建流程的影响）

## Out of Scope

| Feature | Reason |
|---------|--------|
| 同时支持 4 个 Catppuccin flavor | 只需 Latte + Frappé，过度设计 |
| ESLint/Prettier 配置 | 本次聚焦主题和结构 |
| 测试框架搭建 | 后续需要时再配置 |
| 业务功能开发 | 仅做基础设施规范化 |
| Go 后端主题管理 | 主题是纯前端 UI 关注点 |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| THEME-01 | Phase 1 | Pending |
| THEME-02 | Phase 2 | Complete |
| THEME-03 | Phase 1 | Pending |
| THEME-04 | Phase 2 | Complete |
| STRUCT-01 | Phase 2 | Complete |
| STRUCT-02 | Phase 3 | Complete |
| STRUCT-03 | Phase 3 | Complete |
| STRUCT-04 | Phase 4 | Pending |
| STRUCT-05 | Phase 3 | Complete |
| STRUCT-06 | Phase 4 | Pending |
| CODE-01 | Phase 3 | Complete |
| CODE-02 | Phase 2 | Complete |
| CODE-03 | Phase 4 | Pending |

**Coverage:**
- v1 requirements: 13 total
- Mapped to phases: 13
- Unmapped: 0 ✓

---
*Requirements defined: 2026-04-29*
*Last updated: 2026-04-29 after initial definition*
