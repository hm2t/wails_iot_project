---
phase: 20
slug: deletion-workflow-verification
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-05-01
---

# Phase 20 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | None — no test framework configured in this project |
| **Config file** | none |
| **Quick run command** | `cd frontend && pnpm build` (TypeScript type check) |
| **Full suite command** | `go test ./... && cd frontend && pnpm build` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `cd frontend && pnpm build`
- **After every plan wave:** Run `go test ./... && cd frontend && pnpm build`
- **Before `/gsd-verify-work`:** Full build must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 20-01-01 | 01 | 1 | REQ-MGMT-04 | N/A | N/A | manual | `cd frontend && pnpm build` | N/A | ⬜ pending |
| 20-01-02 | 01 | 1 | REQ-MGMT-04 | N/A | N/A | manual | `cd frontend && pnpm build` | N/A | ⬜ pending |
| 20-01-03 | 01 | 1 | REQ-MGMT-05 | N/A | N/A | manual | `cd frontend && pnpm build` | N/A | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- None — existing infrastructure (TypeScript type check + Go build) covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Card disappears after delete | REQ-MGMT-04 | No E2E framework | Run wails dev, delete device via UI trash icon, observe card disappears immediately |
| Re-discovery after MQTT publish | REQ-MGMT-05 | Requires real MQTT broker + active device | Delete device, publish MQTT message from that device, observe card re-appears |

---

## Validation Sign-Off

- [ ] All tasks have automated verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
