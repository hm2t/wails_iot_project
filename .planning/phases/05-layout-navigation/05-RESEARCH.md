# Research: Phase 5 — Layout & Navigation

## Technical Focus
1. **Tailwind CSS v4 Layout Patterns**: 验证 v4 中 `@layer` 和 `@apply` 的最佳实践，以及是否推荐使用新的容器查询（Container Queries）来实现设备网格。
2. **shadcn/ui Sidebar (Radix Nova)**: 确认 `radix-nova` 风格下 Sidebar 的实现方式。如果是手写 Sidebar，如何保持与 shadcn 风格一致。
3. **Responsive Sidebar**: 侧边栏在移动端/小窗口下的折叠逻辑（Drawer vs Side-hide）。

## Findings (Pre-analysis)
- **Tailwind v4**: 依然支持标准的 Grid 和 Flexbox 布局。容器查询可以通过 `@container` 实现，对于仪表盘卡片网格非常有用，因为卡片布局可以根据其容器宽度而非视口宽度调整。
- **Sidebar**: shadcn 目前有一个官方的 Sidebar 组件（虽然在 `radix-nova` 风格下可能需要适配）。如果官方组件太重，可以使用简单的 `aside` 配合 `scroll-area`。
- **Theme**: Catppuccin 颜色已经集成，布局组件应直接使用 `bg-background`, `text-foreground`, `border-border` 等语义类。

## Design Tokens for IoT
- **Online Status**: `text-green-500` (or ctp-green)
- **Alert Status**: `text-red-500` (or ctp-red)
- **Active Filter**: `bg-accent text-accent-foreground`
