# Phase 9: MQTT Core & Config Management — Context

**Gathered:** 2026-04-30
**Status:** Ready for research/planning

## Phase Boundary

实现基于 Viper 的 YAML 配置管理，并建立解耦的 Go MQTT 客户端模块。本阶段将使应用能够保存连接凭据（包括证书），并支持启动时的自动连接或配置引导。

## Implementation Decisions

### Configuration Management (Viper)
- **D-01: Storage Location**
  - `config.yaml` 存储在程序的**当前执行目录 (Root)**，方便用户直接查看和手动微调。
- **D-02: Certificate Handling**
  - 当用户通过 UI 选择证书文件后，Go 后端将其**复制到配置同级目录**（或 `./certs` 子目录）。
  - 这样做是为了防止因原始路径被删除或移动导致的连接失败。

### MQTT Client Architecture
- **D-03: Decoupled Module**
  - 在 Go 后端创建一个独立的包（如 `internal/mqtt`），封装 `paho.mqtt.golang` 的逻辑。
  - `App` 结构体通过调用该模块的方法进行连接管理，而不是直接操作 MQTT 客户端。
- **D-04: Automated Workflow**
  - 启动检测：Go 后端在 `startup` 时尝试加载配置。
  - 引导：如果配置缺失或无效，通过 `runtime.EventsEmit` 通知前端，前端接收到信号后**自动弹出 MQTT 连接 Modal**。

### UI & Interaction
- **D-05: Real Form Fields**
  - 连接 Modal 将增加：用户名、密码、证书选择器（Wails 文件选择 API）。
  - “测试连接”将触发真实的 `mqtt.Connect()` 并返回详细的错误/成功消息。

## Canonical References

### Project Conventions
- `GEMINI.md` — Wails Bridge 与 Go 风格约定
- [EMQX Go MQTT Tutorial](https://www.emqx.com/zh/blog/how-to-use-mqtt-in-golang) — 核心技术参考

### Phase Scope
- `.planning/ROADMAP.md` — Phase 9 成功准则
- `.planning/REQUIREMENTS.md` — REQ-LOGIC-01, 02, 03

## Existing Code Insights

### Reusable Assets
- `frontend/src/components/features/mqtt-connection-modal.tsx`: 现有的 UI 壳子，需扩展字段。
- `app.go`: 需添加 `GetConfig`, `SaveConfig`, `SelectCertificate` 等绑定方法。

## Specific Ideas
- 使用 `viper.WatchConfig()` 实现配置文件的热热加载（可选，取决于复杂度）。
- 证书选择器使用 `runtime.OpenFileDialog`。

## Deferred Ideas
- 数据库持久化（留到 Phase 11）。
- 复杂的话题路由（留到 Phase 10）。

---
*Phase: 09-mqtt-core-config*
*Context gathered: 2026-04-30*
