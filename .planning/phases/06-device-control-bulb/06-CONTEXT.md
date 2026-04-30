# Phase 6: Device Control (Bulb) — Context

**Gathered:** 2026-04-30
**Status:** Ready for research/planning

## Phase Boundary

实现第一个功能性的物联网设备组件：灯泡控制卡片。该组件需要能够展示设备状态（开启/关闭），并允许用户通过明确的交互（开关按钮）切换状态。视觉效果需与 Catppuccin 主题保持一致。

## Implementation Decisions

### Interaction Design
- **D-01: Explicit Switch Control**
  - 卡片内部包含一个明确的开关按钮（Switch 或 Toggle Button）。
  - 用户必须点击该按钮来切换状态，而不是点击卡片任何位置。
- **D-02: Binary Toggle Only**
  - 本阶段仅实现开关功能（On/Off）。
  - 不包含亮度调节滑块或其他复杂控制。

### Visual Feedback
- **D-03: Icon Color Shift**
  - 使用图标颜色变化来表示状态：
    - 开启状态：图标使用黄色（如 `text-yellow-500` 或 Catppuccin 对应的 yellow）。
    - 关闭状态：图标使用置灰颜色（如 `text-muted-foreground`）。
- **D-04: Static Card Background**
  - 卡片背景色不随状态大幅改变，保持 `bg-card` 的一致性，仅通过图标和按钮状态提供反馈。

### Component Architecture
- **D-05: Reusable Device Card Component**
  - 建立一个通用的设备卡片组件（或特定的 BulbCard 组件），位于 `frontend/src/components/features/`。
- **D-06: Local/Mock State**
  - 本阶段状态暂存在 React 组件内部（useState），为 Phase 8 的后端集成做准备。

## Canonical References

### Project Conventions
- `GEMINI.md` — Wails + React 基础约定
- `CLAUDE.md` — kebab-case 命名规范

### Phase Scope
- `.planning/ROADMAP.md` — Phase 6 success criteria
- `.planning/REQUIREMENTS.md` — IOT-02 详细需求

## Existing Code Insights

### Reusable Assets
- `frontend/src/components/ui/card.tsx`: 基础容器。
- `frontend/src/components/ui/button.tsx`: 可能用于开关按钮。
- `lucide-react`: 使用 `Lightbulb` 图标。

## Specific Ideas
- 可以在卡片下方添加一个小的状态文本（"已开启" / "已关闭"）。
- 考虑为开启状态添加一个非常微妙的图标阴影，以增强“发光”感。

## Deferred Ideas
- 亮度和颜色调节（留到未来版本）。
- 真实的 MQTT 指令发送（留到 Phase 8）。

---
*Phase: 06-device-control-bulb*
*Context gathered: 2026-04-30*
