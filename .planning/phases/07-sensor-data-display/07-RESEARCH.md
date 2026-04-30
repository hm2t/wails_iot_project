# Research: Phase 7 — Sensor Data Display

## Technical Focus
1. **shadcn/ui Progress Component**: 确认进度条在 `radix-nova` 风格下的默认高度和圆角设置。
2. **Threshold Logic**: 确定温度和湿度的推荐“正常”范围，用于实现自动颜色切换。
3. **Trend Icons**: 选用合适的 Lucide 图标（`TrendingUp`, `TrendingDown` 或简单的 `ArrowUp`, `ArrowDown`）。

## Findings (Pre-analysis)
- **Progress**: shadcn/ui 的 Progress 组件非常灵活，可以通过 `className` 轻松调整高度。
- **Alert Colors**: 
  - 温度：> 30℃ (Red), 18-26℃ (Green/Blue), < 10℃ (Cyan).
  - 湿度：< 30% (Yellow/Dry), 40-60% (Green/Comfort), > 80% (Blue/Humid).
- **Icons**: `TrendingUp` 和 `TrendingDown` 比简单的箭头更有“数据感”。
