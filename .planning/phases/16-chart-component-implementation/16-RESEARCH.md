# Research: Phase 16 — Chart Component Implementation

## Technical Focus
1. **Recharts Integration**: Installation and basic setup of Recharts in a Vite/React/TypeScript environment.
2. **AreaChart Configuration**: Using `<AreaChart>`, `<Area>`, `<XAxis>`, `<YAxis>`, `<CartesianGrid>`, and `<Tooltip>` to create a modern gradient area chart.
3. **Theming & Color**: How to dynamically apply Tailwind utility colors (e.g., `text-red-500`) to Recharts SVG elements. Recharts expects hex codes for `stroke` and `fill`.
4. **Data Formatting**: Parsing the `time.Time` string from Go into a localized `HH:mm` format for the X-axis.

## Findings (Pre-analysis)
- **Recharts Library**: We need to run `pnpm add recharts`. It provides `ResponsiveContainer` which is crucial for cards/modals.
- **Gradient Fill**: We can define an `<linearGradient>` inside `<defs>` and reference its `id` in the `<Area fill="url(#colorUv)" />`.
- **Color Translation**: Since Tailwind classes don't directly work as SVG `stroke` properties in Recharts, we have two options:
  1. Use hardcoded hex values corresponding to Catppuccin themes.
  2. Read CSS variables or map the Tailwind class to a hex value.
  *Recommendation: Pass a hex color string (e.g., `"#ef4444"`) as a prop to `SensorChart` to keep it simple and dynamic.*
- **Y-Axis Scaling**: Setting `<YAxis domain={['auto', 'auto']} />` usually works well, but for small fluctuations, it might be better to calculate the min/max from the data and apply a small padding.
