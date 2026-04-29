# FLAG-A Verification Result

**Date:** 2026-04-29
**Phase:** 01-catppuccin-import-compatibility-verification

## Verdict: FAIL — @variant dark does NOT respond to .dark class toggle

### Test Setup

- `@import "@catppuccin/tailwindcss/frappe.css"` at `frontend/src/index.css:4`
- Import position: after `shadcn/tailwind.css`, before `@custom-variant dark`
- `.dark` class applied to `<html>` via `document.documentElement.classList.toggle('dark')`
- Browser: Wails WebView (WebKitGTK)

### Test Results

| Mode | `--catppuccin-color-base` Computed Value | Expected (if FLAG-A passed) | Actual |
|------|----------------------------------------|---------------------------|--------|
| Light (no .dark) | `#eff1f5` | `#eff1f5` (Latte) | ✓ Match |
| Dark (.dark on `<html>`) | `#eff1f5` | `#303446` (Frappé) | ✗ Still Latte |

### ctp-* Utility Classes

| Class | Visible in Both Modes |
|-------|----------------------|
| `bg-ctp-base` | ✓ |
| `bg-ctp-mantle` | ✓ |
| `bg-ctp-crust` | ✓ |

ctp-* Tailwind utility classes work correctly (THEME-01 PASS). They resolve to Latte values regardless of dark mode state.

### Root Cause

`@catppuccin/tailwindcss` frappe.css uses `@variant dark { :root { ... } }` inside `@layer base`. Tailwind v4 generates the selector `:is(.dark *):root` which means "`:root` when it is a descendant of a `.dark` element". Since `.dark` is on `<html>` and `<html>` IS the `:root`, `<html>` has no `.dark` ancestor — the selector never matches. This is confirmed upstream: [catppuccin/tailwindcss#37](https://github.com/catppuccin/tailwindcss/issues/37).

### Impact on Phase 2

Per CONTEXT.md D-05 fallback strategy: Phase 2 (shadcn Token Mapping) MUST use **hardcoded Catppuccin hex values** in `:root` / `.dark` blocks. Do NOT use `var(--catppuccin-color-*)` references.

The `@import "@catppuccin/tailwindcss/frappe.css"` line stays — ctp-* utility classes remain usable.

### Required Hardcoded Values for Phase 2

**Latte (light mode) — `:root` block:** `#eff1f5` (base), `#4c4f69` (text), `#e6e9ef` (mantle/card), `#1e66f5` (blue/primary), `#ccd0da` (surface0/secondary), `#d20f39` (red/destructive)

**Frappé (dark mode) — `.dark` block:** `#303446` (base), `#c6d0f5` (text), `#414559` (mantle/card), `#8caaee` (blue/primary), `#51576d` (surface0/secondary), `#e78284` (red/destructive)

---
*FLAG-A verified: 2026-04-29*
