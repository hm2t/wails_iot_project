# Phase 4: Directory Conventions + Package Cleanup — Context

**Gathered:** 2026-04-30
**Status:** Ready for planning

## Phase Boundary

目录结构规范化、文件命名一致性验证、package.json 清理。创建 `components/features/` 预留目录，验证所有源文件 kebab-case 命名，将 shadcn 从 dependencies 移至 devDependencies。

**这是项目基础规范化的最后一个 Phase，之后项目骨架完成。**

## Implementation Decisions

### Directory Structure
- **D-01:** 创建 `frontend/src/components/features/` 空目录，包含 `.gitkeep` 占位文件
  - 预留业务组件目录，Phase 4 不添加任何组件到此目录

### File Naming
- **D-02:** 所有源文件已符合 kebab-case 命名（Phase 1-3 均遵循此规范）
  - 当前文件清单已审计通过：`button.tsx`, `input.tsx`, `use-theme.ts`, `theme-store.ts`, `utils.ts`, `theme.ts`, `vite-env.d.ts`, `main.tsx`
  - `App.tsx` 保留 PascalCase — 页面级组件使用默认导出，符合 CLAUDE.md 约定
  - 验证方式：`find frontend/src -name "*.tsx" -o -name "*.ts" | grep -v wailsjs` 确认无驼峰命名

### Package Cleanup
- **D-03:** 将 `shadcn` 从 `dependencies` 移至 `devDependencies`
  - shadcn 是 CLI 工具，运行时不需要。shadcn/ui 组件已通过 radix-ui + class-variance-authority + clsx + tailwind-merge 在运行时使用
  - 操作：`package.json` 中删除 dependencies 中的 shadcn 行，添加到 devDependencies
- **D-04:** 移动后运行 `pnpm install` 更新 lockfile，验证无 peer dependency 警告
- **D-05:** `pnpm build` + `wails dev` 确认无构建错误

### Claude's Discretion
- `.gitkeep` 文件的注释内容
- 是否同时检查 `wailsjs/` 目录的文件命名（wailsjs 是自动生成的，不在命名规范检查范围内）

## Canonical References

### Project conventions
- `CLAUDE.md` — kebab-case 命名规范，components/features/ 目录预留说明
- `.planning/REQUIREMENTS.md` — STRUCT-04, STRUCT-06, CODE-03 详细描述

### Phase scope
- `.planning/ROADMAP.md` — Phase 4 goal, 5 success criteria

## Existing Code Insights

### Current File Structure
```
frontend/src/
├── App.tsx                    (PascalCase — page-level, default export ✓)
├── main.tsx                   (kebab-case ✓)
├── vite-env.d.ts              (kebab-case ✓)
├── index.css
├── assets/fonts/
├── components/
│   ├── ui/
│   │   ├── button.tsx         (kebab-case ✓)
│   │   └── input.tsx          (kebab-case ✓)
│   └── features/              (TO BE CREATED)
├── hooks/
│   └── use-theme.ts           (kebab-case ✓)
├── lib/
│   └── utils.ts               (kebab-case ✓)
├── stores/
│   └── theme-store.ts         (kebab-case ✓)
├── styles/
│   └── shadcn.css             (kebab-case ✓)
└── types/
    └── theme.ts               (kebab-case ✓)
```

### Current package.json State
- `shadcn` 在 `dependencies` (line 24) — 需移至 `devDependencies`
- 最后更新：`pnpm-lock.yaml` 需重建

## Specific Ideas

无特殊要求 — 此 Phase 为纯规范化清理，所有决策由 requirements 确定。

## Deferred Ideas

None — 这是里程碑 M1 的最后一个 Phase。后续开发（v2 features、业务功能）在新里程碑中规划。

---
*Phase: 04-directory-conventions-package-cleanup*
*Context gathered: 2026-04-30*
