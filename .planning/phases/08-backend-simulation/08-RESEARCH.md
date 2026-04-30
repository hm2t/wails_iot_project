# Research: Phase 8 — Backend Simulation

## Technical Focus
1. **Wails Events API**: 确认 `runtime.EventsEmit` 在 Go 端的使用细节，以及如何在前端 `window.runtime.EventsOn` 中正确接收对象。
2. **JSON Serialization**: 验证 Go 结构体通过 Wails 传递到 TS 时的字段名转换（通常是首字母小写）。
3. **Zustand with External Events**: 如何在 Zustand Store 之外（例如在 `App.tsx` 或独立的监听器模块中）优雅地更新 Store 状态。

## Findings (Pre-analysis)
- **Wails Events**: 可以在 Go 的任意 goroutine 中通过 `a.ctx` 调用 `runtime.EventsEmit(a.ctx, "event-name", data)`. 前端通过 `EventsOn("event-name", (data) => { ... })` 接收。
- **Data Binding**: Wails 会将 Go 导出的 struct 转换为 JS 对象。需要确保 Go 字段有 `json` tag，否则默认映射可能不符合前端习惯（首字母大写）。
- **Simulation**: 使用 `math/rand` 配合 `time.Ticker` 可以轻松模拟数据波动。

## Topic Mapping (Mock)
- `home/light/1` -> `{"id": "light-1", "isOn": true}`
- `home/sensor/temp` -> `{"id": "temp-1", "value": 24.5}`
