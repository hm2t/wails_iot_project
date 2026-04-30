# Research: Phase 6 — Device Control (Bulb)

## Technical Focus
1. **shadcn/ui Switch + Label Integration**: 确认在 `radix-nova` 风格下 Switch 的样式表现。
2. **Icon Animation**: 是否可以添加简单的动画（如图标轻微缩放或平滑变色）来增强交互感。
3. **Responsive Grid Items**: 确保 `Card` 组件内的 Flex 布局在不同屏幕宽度下不会溢出。

## Findings (Pre-analysis)
- **Switch**: shadcn 的 Switch 组件非常简洁，适合放置在 `CardAction` 或 `CardContent` 中。
- **Coloring**: 直接使用 Tailwind 的 `text-yellow-500` 或 `text-yellow-400`（在暗色模式下）效果最好。
- **Transitions**: 在图标上使用 `transition-colors` 类可以实现平滑的状态切换效果。
