# Roadmap: Simple Wails — Device Cleanup

**Created:** 2026-05-01
**Milestone:** v1.4-Device-Cleanup
**Coverage:** 5/5 management requirements mapped ✓

## Summary

| # | Phase | Goal | Requirements | Status |
|---|-------|------|--------------|--------|
| 18 | Backend Deletion Logic | 实现 Go 后端的级联删除接口 | REQ-MGMT-01 | Planned |
| 19 | UI Management Interface | 1/1 | Complete    | 2026-05-01 |
| 20 | Deletion Workflow Verification | 1/1 | Complete    | 2026-05-01 |

---

## Phase 18: Backend Deletion Logic

**Goal:** 实现 Go 后端的级联删除接口

**Success Criteria:**
1. `app.go` 新增 `DeleteDevice` 绑定方法。
2. 方法执行后，SQLite 中的设备记录及其关联的所有历史日志被物理移除。

---

## Phase 19: UI Management Interface

**Goal:** 在卡片上集成悬浮删除按钮与确认弹窗

**Success Criteria:**
1. 所有传感器和灯泡卡片在悬浮时显示红色删除图标。
2. 点击图标能弹出标准的 `AlertDialog` 确认对话框。

---

## Phase 20: Deletion Workflow Verification

**Goal:** 实现前端状态实时同步并验证动态重发现

**Success Criteria:**
1. 删除操作后，前端 `device-store` 自动更新，卡片瞬间消失。
2. 验证若设备继续发送 MQTT 状态，系统会像新设备一样再次发现它。

---

## Progress

| Phase | Status | Started | Completed |
|-------|--------|---------|-----------|
| 1-17 | Completed | 2026-04-29 | 2026-05-01 |
| 18 | Planned | — | — |
| 19 | Planned | — | — |
| 20 | Planned | — | — |

### Phase 21: 删除设备的那个垃圾桶图标放在修改设备名称的图标右边

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 20
**Plans:** 1/1 plans complete

Plans:
- [x] TBD (run /gsd-plan-phase 21 to break down) (completed 2026-05-01)

### Phase 22: 在界面添加一个黑名单界面，我可以把设备在黑名单中删除

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 21
**Plans:** 0 plans

Plans:
- [ ] TBD (run /gsd-plan-phase 22 to break down)

---
*Roadmap updated: 2026-05-01 for v1.4-Device-Cleanup milestone*
