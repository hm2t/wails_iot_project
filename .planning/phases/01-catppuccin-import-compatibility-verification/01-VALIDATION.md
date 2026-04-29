# Validation Strategy — Phase 01

**Phase:** 01-catppuccin-import-compatibility-verification
**Created:** 2026-04-29

## Validation Architecture

### Automated Checks

**Task 1 — CSS Import:**
```bash
grep -n '@import "@catppuccin/tailwindcss/frappe.css"' frontend/src/index.css
```
Expected: Line exists in index.css, positioned before `@custom-variant dark` line.

**Task 2 — Verification Elements:**
```bash
grep -c 'bg-ctp-base' frontend/src/App.tsx
grep -c 'bg-ctp-mantle' frontend/src/App.tsx
grep -c 'bg-ctp-crust' frontend/src/App.tsx
```
Expected: Each returns ≥ 1 (verification swatches present).

**Task 3 — FLAG-A Result:**
```bash
grep -c 'FLAG-A' .planning/phases/01-catppuccin-import-compatibility-verification/FLAG-A-RESULT.md
grep -c 'Verdict' .planning/phases/01-catppuccin-import-compatibility-verification/FLAG-A-RESULT.md
```
Expected: Each returns ≥ 1 (result documented).

### Manual Verification (DevTools)

1. Run `wails dev`, open DevTools via right-click or Ctrl+Shift+F12
2. Elements → `<html>` → Computed → search `--catppuccin-color-base`
3. Verify value is `#eff1f5` (Latte) in light mode
4. Toggle dark mode via app button
5. Verify value stays `#eff1f5` (FLAG-A FAIL expected)
6. Verify bg-ctp-base swatch is visible on page (ctp-* utilities work)
7. Confirm FLAG-A-RESULT.md documents the finding

### Coverage

| Requirement | Task(s) | Check Type |
|-------------|---------|------------|
| THEME-01 | Task 1 + Task 2 | grep + manual |
| THEME-03 | Task 3 | grep + manual DevTools |
