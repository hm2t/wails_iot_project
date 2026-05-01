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
| 18 | Completed | — | — |
| 19 | Completed | — | — |
| 20 | Completed | — | — |
| 21 | Completed | — | 2026-05-01 |
| 22 | 2/1 | Complete    | 2026-05-01 |

### Phase 21: 删除设备的那个垃圾桶图标放在修改设备名称的图标右边

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 20
**Plans:** 1/1 plans complete

Plans:
- [x] TBD (run /gsd-plan-phase 21 to break down) (completed 2026-05-01)

### Phase 22: 在界面添加一个黑名单界面，我可以把设备在黑名单中删除

**Goal:** 将黑名单从基础 ID 存储升级为结构化数据管理，在黑名单面板中展示设备名称/房间/类型/删除时间，并为解除操作增加二次确认弹窗。
**Requirements**: D-01, D-02, D-03, D-04, D-05
**Depends on:** Phase 21
**Plans:** 2/1 plans complete

Plans:
- [x] 22-01-PLAN.md — 升级黑名单数据结构 + 丰富面板展示 + 解除确认弹窗 (completed 2026-05-01)

### Phase 23: 黑名单应该是永久的黑名单，保存在数据库里面，我可以手动把他从黑名单中去除，另外，黑名单的界面需要重构，黑名单替换调系统设置，点击黑名单后弹出黑名单界面，在这个界面我可以把设备剔除出黑名单

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 22
**Plans:** 1/1 plans complete

Plans:
- [x] TBD (run /gsd-plan-phase 23 to break down) (completed 2026-05-01)

### Phase 24: 传感器设备传输数据只传输数据，不传输单位吗，我想要设置他的单位

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 23
**Plans:** 1/1 plans complete

Plans:
- [x] TBD (run /gsd-plan-phase 24 to break down) (completed 2026-05-01)

---
*Roadmap updated: 2026-05-01 for v1.4-Device-Cleanup milestone*
