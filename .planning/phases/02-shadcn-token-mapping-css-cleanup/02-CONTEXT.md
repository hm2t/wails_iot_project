# Phase 2: shadcn Token Mapping + CSS Cleanup — Context

**Gathered:** 2026-04-29
**Status:** Ready for planning

## Phase Boundary

将 shadcn/ui 语义设计 token 映射到 Catppuccin Latte（亮色）/ Frappé（暗色）官方 hex 值，创建 `styles/shadcn.css`，清理 `index.css` 中旧的手写变量块。全部使用语义 Tailwind class，禁止硬编码颜色。

**来自 Phase 1 的关键约束：** FLAG-A FAIL — `@catppuccin/tailwindcss` 的 `@variant dark` 不响应 `.dark` class。Phase 2 使用硬编码 hex 值。该包已移除。

## Implementation Decisions

### Token 映射表
- **D-01:** shadcn 语义 token → Catppuccin 色值映射如下表（Latte 亮色 + Frappé 暗色）：

| shadcn Token | Catppuccin Role | Latte | Frappé |
|-------------|----------|-------|--------|
| `--background` | base | `#eff1f5` | `#303446` |
| `--foreground` | text | `#4c4f69` | `#c6d0f5` |
| `--card`, `--popover` | mantle | `#e6e9ef` | `#292c3c` |
| `--card-foreground`, `--popover-foreground` | text | `#4c4f69` | `#c6d0f5` |
| `--primary` | blue | `#1e66f5` | `#8caaee` |
| `--primary-foreground` | crust | `#dce0e8` | `#232634` |
| `--secondary` | surface0 | `#ccd0da` | `#51576d` |
| `--secondary-foreground` | text | `#4c4f69` | `#c6d0f5` |
| `--muted` | surface0 | `#ccd0da` | `#414559` |
| `--muted-foreground` | subtext0 | `#6c6f85` | `#a5adce` |
| `--accent` | surface0 | `#ccd0da` | `#51576d` |
| `--accent-foreground` | text | `#4c4f69` | `#c6d0f5` |
| `--destructive` | red | `#d20f39` | `#e78284` |
| `--border` | surface1 | `#bcc0cc` | `#626880` |
| `--input` | surface1 | `#bcc0cc` | `#626880` |
| `--ring` | blue | `#1e66f5` | `#8caaee` |
| `--chart-1` | mauve | `#8839ef` | `#ca9ee6` |
| `--chart-2` | green | `#40a02b` | `#a6d189` |
| `--chart-3` | peach | `#fe640b` | `#ef9f76` |
| `--chart-4` | sky | `#04a5e5` | `#99d1db` |
| `--chart-5` | yellow | `#df8e1d` | `#e5c890` |
| `--radius` | (not a color) | `0.625rem` | 同 |
| `--sidebar` | mantle | `#e6e9ef` | `#292c3c` |
| `--sidebar-foreground` | text | `#4c4f69` | `#c6d0f5` |
| `--sidebar-primary` | blue | `#1e66f5` | `#8caaee` |
| `--sidebar-primary-foreground` | crust | `#dce0e8` | `#232634` |
| `--sidebar-accent` | surface0 | `#ccd0da` | `#414559` |
| `--sidebar-accent-foreground` | text | `#4c4f69` | `#c6d0f5` |
| `--sidebar-border` | surface1 | `#bcc0cc` | `#626880` |
| `--sidebar-ring` | blue | `#1e66f5` | `#8caaee` |

- **D-02:** 映射表和色值来源注释写入 `styles/shadcn.css` 文件头部
- **D-03:** 当前 index.css 中的 hex 值已经接近正确的 Latte/Frappé，迁移时以表中值为准

### CSS 文件结构
- **D-04:** `frontend/src/index.css` 精简为 import 清单 + @theme inline + @layer base + @font-face（~40 行）
- **D-05:** 新建 `frontend/src/styles/shadcn.css`，包含 `:root` 和 `.dark` 两个 CSS 变量块（~45 行）
- **D-06:** index.css 中增加 `@import "./styles/shadcn.css"`（在 `@custom-variant dark` 之前）
- **D-07:** 不拆分更细——当前仅 2 个 shadcn 组件，过度拆分是过早优化

### 暗色切换方式
- **D-08:** 保持现有的 `.dark` class 切换机制（shadcn/ui radix-nova 标准模式）
- **D-09:** `@custom-variant dark (&:is(.dark *))` 保持不变
- **D-10:** Phase 3 会加 Zustand store + useTheme hook 封装，底层 `.dark` class 机制不变

### Claude's Discretion
- `styles/shadcn.css` 文件中的注释格式
- 页面 `border` 和 `input` 颜色的 surface1 值微调是否引入肉眼可见的差异

## Canonical References

### Phase 1 output (FLAG-A result)
- `.planning/phases/01-catppuccin-import-compatibility-verification/FLAG-A-RESULT.md` — FLAG-A FAIL confirmed; hardcoded hex required

### Phase scope and requirements
- `.planning/ROADMAP.md` — Phase 2 goal, requirements (THEME-02, THEME-04, STRUCT-01, CODE-02), 5 success criteria
- `.planning/REQUIREMENTS.md` — Detailed requirement descriptions

### Codebase
- `frontend/src/index.css` — Current CSS (to be refactored)
- `frontend/src/components/ui/button.tsx` — Uses semantic Tailwind classes (bg-primary, text-primary-foreground)
- `frontend/src/components/ui/input.tsx` — Uses semantic Tailwind classes (bg-transparent, border-input)

## Existing Code Insights

### Reusable Assets
- `frontend/src/index.css` — 当前已有完整的 `:root` / `.dark` 变量块，迁移时可直接复用结构，只替换 hex 值
- `frontend/src/components/ui/button.tsx`, `input.tsx` — 已使用纯语义 Tailwind class，不需要修改

### Established Patterns
- `.dark` class 切换由 `App.tsx` 中的 `useState` + `useEffect` → `classList.toggle` 控制
- Tailwind v4 `@theme inline` 将 CSS 变量映射为 Tailwind 工具类
- 所有 `@import` 在 `@custom-variant` 之前（CSS spec 要求）

### Integration Points
- `frontend/src/styles/` — 新建目录
- `frontend/src/index.css` — 重构（减 ~95 行，加 1 行 import）

## Deferred Ideas

None — 讨论严格在 Phase 2 范围内

---
*Phase: 02-shadcn-token-mapping-css-cleanup*
*Context gathered: 2026-04-29*
