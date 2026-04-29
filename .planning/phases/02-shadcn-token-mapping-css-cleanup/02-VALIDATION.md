---
phase: 02
slug: shadcn-token-mapping-css-cleanup
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-04-29
---

# Phase 02 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | None — no test framework configured in project |
| **Config file** | N/A |
| **Quick run command** | `cd frontend && pnpm build` |
| **Full suite command** | `cd frontend && pnpm build` |
| **Estimated runtime** | ~10 seconds |

---

## Sampling Rate

- **After every task commit:** Run `pnpm build` (type-check only — CSS changes cannot break types)
- **After every plan wave:** Visual verification via `wails dev` — check Button/Input in both light/dark modes
- **Before `/gsd-verify-work`:** `pnpm build` green + manual visual verification checklist
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 02-01-01 | 01 | 1 | THEME-02 | N/A | N/A | manual | N/A | ❌ W0 | ⬜ pending |
| 02-01-02 | 01 | 1 | THEME-02, STRUCT-01 | N/A | N/A | manual | N/A | ❌ W0 | ⬜ pending |
| 02-01-03 | 01 | 1 | THEME-04, CODE-02 | N/A | N/A | build | `pnpm build` | N/A | ⬜ pending |
| 02-01-04 | 01 | 1 | THEME-04 | N/A | N/A | build | `pnpm build` | N/A | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] No new test infrastructure needed — `pnpm build` (tsc) already configured
- [ ] All CSS token changes verified manually via `wails dev` (no automated CSS color testing available)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Button colors light mode | THEME-02 | No CSS color testing framework | `wails dev`, check Button default/outline/secondary/destructive variants have correct Latte colors |
| Button colors dark mode | THEME-02 | No CSS color testing framework | Toggle .dark class, verify Button variants show correct Frappé colors |
| Input colors both modes | THEME-02 | No CSS color testing framework | Verify Input border/background/text in both light and dark |
| No hardcoded hex in components | CODE-02 | Requires grep, not test framework | `grep -r '#[0-9a-fA-F]\{6\}' frontend/src/components/` returns empty |
| index.css import order | THEME-04 | CSS parsing, not testable | Read index.css, verify import sequence matches spec |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
