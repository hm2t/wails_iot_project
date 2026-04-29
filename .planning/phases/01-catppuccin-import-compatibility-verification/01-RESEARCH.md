# Phase 1: Catppuccin Import + Compatibility Verification - Research

**Researched:** 2026-04-29
**Domain:** Tailwind CSS v4 CSS-first configuration, `@catppuccin/tailwindcss` integration, dark mode variant compatibility
**Confidence:** HIGH

## Summary

This phase verifies whether `@catppuccin/tailwindcss/frappe.css` can coexist with the project's `.dark` class-based theme switching (FLAG-A). The research confirms that the `@variant dark { :root { ... } }` pattern inside frappe.css generates a CSS selector (`:is(.dark *):root`) that does NOT match `<html class="dark">` because `:root` requires a `.dark` ancestor, but `<html> IS .dark` -- it is not a descendant of itself. This is a **known limitation** confirmed by the Catppuccin project (GitHub issue #37).

**Critical finding:** The D-02 import order from CONTEXT.md (`@custom-variant dark` before `@import "...frappe.css"`) **cannot be implemented** because CSS spec requires all `@import` statements to precede other at-rules. Lightning CSS (used by Tailwind v4/Vite) enforces this, producing a build error. The import must come BEFORE `@custom-variant dark`.

**Primary recommendation:** Add the frappe.css import after shadcn/tailwind.css but BEFORE the `@custom-variant dark` line. Verify THEME-01 (ctp-* classes available -- expected PASS) and THEME-03 (.dark compatibility -- expected FAIL, confirming FLAG-A). Document the result for Phase 2's planner.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Import 顺序
- **D-01:** `@custom-variant dark (&:is(.dark *))` 必须定义在 `@import "@catppuccin/tailwindcss/frappe.css"` **之前**
- **D-02:** index.css 推荐顺序：`tailwindcss` → `tw-animate-css` → `shadcn/tailwind.css` → `@custom-variant dark (...)` → `@catppuccin/tailwindcss/frappe.css`
- **理由:** frappe.css 内部的 `@variant dark { :root }` 在 Tailwind v4 构建时展开为当前定义的 dark 变体。如果 import 时 dark 还是默认的 `@media (prefers-color-scheme: dark)`，就不会响应 `.dark` class

#### 验证方法
- **D-03:** 使用浏览器 DevTools 验证，三步走：
  1. 导入 frappe.css 后启动 `wails dev`
  2. DevTools → Elements → `<html>` → Computed → 搜索 `--catppuccin-color-base`
  3. 点击应用内暗色切换按钮 → 观察值是否从 Latte `#eff1f5` 变为 Frappé `#303446`
- **D-04:** 同时检查 `--color-ctp-base` 和 `bg-ctp-base` class 是否在两种模式下都正确
- **判定:** `--catppuccin-color-base` computed 值在 `.dark` 切换后变化 → FLAG-A 通过；不变 → FLAG-A 失败

#### 回退策略
- **D-05:** 如果 FLAG-A 失败，Phase 2 使用**硬编码 Catppuccin 官方 hex 值**（而非 `var(--catppuccin-color-*)` 引用）
- **D-06:** 无论 FLAG-A 结果如何，保留 frappe.css 的 import（`ctp-*` 工具类如 `bg-ctp-base` 始终可用）
- **D-07:** FLAG-A 结果（通过/失败）必须在 CONTEXT.md 更新或 PLAN.md 中明确记录，Phase 2 的 planner 据此选择方案

### Claude's Discretion
- 验证时是否添加临时的颜色测试元素
- 测试元素的具体内容和位置

### Deferred Ideas (OUT OF SCOPE)
None — 讨论严格在 Phase 1 范围内
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| THEME-01 | 导入 `@catppuccin/tailwindcss/frappe.css`，验证 `ctp-*` 工具类可用 | Confirmed: `ctp-*` classes defined in frappe.css `@theme inline` block. Always available regardless of dark mode. Expected: PASS |
| THEME-03 | 验证 `.dark` class 切换时亮/暗模式正确工作 | Known limitation (catppuccin/tailwindcss#37). `@variant dark { :root }` generates `:is(.dark *):root` which doesn't match `<html class="dark">`. Expected: FAIL (FLAG-A confirmed) |
</phase_requirements>

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| CSS import order | Frontend (CSS) | Build tool (Vite/Lightning CSS) | CSS spec enforces `@import` before other at-rules; Vite enforces this at build time |
| Theme variable switching | Frontend (CSS) | Build tool (Tailwind v4) | `@variant dark` expansion happens at build time; `.dark` class toggling happens at runtime in the browser |
| `.dark` class management | Frontend (React) | — | `useState` + `useEffect` in React controls `document.documentElement.classList.toggle('dark')` |
| Verification | Frontend (DevTools) | — | Computed values checked in WebKit Web Inspector via `wails dev` |
| Fallback decision documentation | Project planning | — | FLAG-A result recorded in CONTEXT.md for Phase 2 consumption |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@tailwindcss/vite` | ^4.2.4 | Tailwind CSS v4 Vite plugin | Official integration; processes CSS-first configuration including `@import`, `@custom-variant`, `@theme` |
| `@catppuccin/tailwindcss` | ^1.0.0 | Catppuccin color palette for Tailwind v4 | Installed in devDependencies; provides `ctp-*` utility classes and CSS variable definitions |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `tailwindcss` | ^4.2.4 | Core CSS framework | Must be first import; provides `@custom-variant`, `@theme`, `@variant` processing |
| `tw-animate-css` | ^1.4.0 | Animation utilities | Already imported before shadcn/tailwind.css |
| `shadcn` | ^4.6.0 | UI component CLI | Installed in dependencies; `shadcn/tailwind.css` provides animation keyframes and Radix variant definitions |

**Installation:**
```bash
# Already installed -- no new packages needed for Phase 1
# @catppuccin/tailwindcss@^1.0.0 is already in devDependencies
```

**Version verification:**
```bash
# Verified: @catppuccin/tailwindcss@1.0.0 installed
cat frontend/node_modules/@catppuccin/tailwindcss/package.json  # confirmed files: frappe.css, macchiato.css, mocha.css
```

## Architecture Patterns

### System Architecture Diagram

```text
  [index.css build-time processing]
        |
        v
  @import "tailwindcss"                    # Core framework
        |
        v
  @import "tw-animate-css"                 # Animation keyframes
        |
        v
  @import "shadcn/tailwind.css"            # Radix variants + animations
        |
        v
  @import "@catppuccin/tailwindcss/frappe.css"  # NEW: ctp-* classes + variables
        |
        v
  @custom-variant dark (&:is(.dark *))     # Override dark variant for subsequent CSS
        |
        v
  [Rest of index.css]                      # :root/.dark semantic tokens, @theme inline, @layer base
        |
        v
  [Vite + Lightning CSS resolve imports, Tailwind v4 processes variants]
        |
        v
  [Wails WebView loads compiled CSS at runtime]

  [Runtime: .dark class toggle in browser]
        |
        v
  User clicks button -> React setDark(!dark)
        |
        v
  document.documentElement.classList.toggle('dark', newValue)
        |
        v
  CSS selectors with &.dark or .dark ancestor match/mismatch
```

### Critical divergence from CONTEXT.md D-02

The D-02 recommended order puts `@import "@catppuccin/tailwindcss/frappe.css"` **after** `@custom-variant dark`. This violates the CSS spec requirement that `@import` statements must precede all other at-rules (except `@charset`). Lightning CSS (used by Tailwind v4/Vite) enforces this with a build error:

```
[vite:css][postcss] @import must precede all other statements (besides @charset or empty @layer)
```

**The actual working import order must be:**

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "@catppuccin/tailwindcss/frappe.css";

@custom-variant dark (&:is(.dark *));
```

With this corrected order, `@variant dark { :root { ... } }` inside frappe.css uses the **default** Tailwind v4 dark variant (`@media (prefers-color-scheme: dark)`) because our custom variant is defined after the import. This means:

- frappe.css's dark mode variables respond to **OS dark mode preference**, not `.dark` class toggle
- FLAG-A result: **FAIL** (expected; `.dark` toggle does not switch `--catppuccin-color-base` from Latte `#eff1f5` to Frappé `#303446`)
- This is fine for Phase 1 -- Phase 2 will use hardcoded hex values (D-05)

### Recommended Project Structure
```
frontend/src/
├── index.css                # Only file modified in Phase 1 (add one import line)
└── ... (no other changes)
```

### Pattern 1: CSS Import Order for Tailwind v4
**What:** All `@import` statements must cluster at the top of the CSS file. `@custom-variant`, `@theme`, and other Tailwind directives follow after all `@import` statements are complete.

**When to use:** Always. This is enforced by Lightning CSS / Vite CSS pipeline.

**Example:**
```css
@import "tailwindcss";                               // 1. Core framework
@import "tw-animate-css";                            // 2. Animations
@import "shadcn/tailwind.css";                       // 3. shadcn UI variants + animations
@import "@catppuccin/tailwindcss/frappe.css";        // 4. Catppuccin palette (NEW)

@custom-variant dark (&:is(.dark *));                // 5. Custom dark variant AFTER all imports

@theme inline { /* ... */ }                          // 6. Tailwind theme tokens
:root { /* ... */ }                                  // 7. Light mode variables
.dark { /* ... */ }                                  // 8. Dark mode variables
@layer base { /* ... */ }                            // 9. Base layer styles
```

### Pattern 2: Verification Test Element (Claude's Discretion)
**What:** A temporary visual test element to confirm `ctp-*` classes are working.

**When to use:** During Phase 1 verification. Removed after Phase 2.

**Example:**
```tsx
// In App.tsx, temporarily added test div:
<div className="w-8 h-8 rounded bg-ctp-base border border-ctp-surface1" title="ctp-base color test" />
```

### Anti-Patterns to Avoid
- **`@import` after `@custom-variant`**: Causes build error. All `@import` must come first.
- **Assuming `@variant dark { :root }` uses custom variant**: The variant used depends on what `@custom-variant dark` is defined at the point frappe.css is imported. Since import must come first, frappe.css uses the default `@media` variant.
- **Removing frappe.css import if FLAG-A fails**: Per D-06, keep the import. `ctp-*` Tailwind utility classes (e.g., `bg-ctp-base`) still work correctly in light mode. The dark mode switching is handled separately in Phase 2.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Catppuccin color definitions | Hand-writing 26+ Catppuccin colors with 10 shade variants each | `@catppuccin/tailwindcss` | 260+ CSS custom properties generated with consistent naming; official Catppuccin palette accuracy; automatic `ctp-*` Tailwind utility classes via `@theme inline` |
| Custom dark variant for Tailwind v4 | Writing media queries or JavaScript-driven theme switching | `@custom-variant dark (&:is(.dark *))` | One-line CSS configuration; matches `tailwindcss.com` recommended approach; integrates with all Tailwind `dark:` variants |

**Key insight:** The Catppuccin package provides the color data and utility classes. The project-specific semantic token mapping (`--background: var(--catppuccin-color-base)`) remains the project's responsibility in Phase 2. Phase 1 only imports the package and verifies compatibility.

## Common Pitfalls

### Pitfall 1: Import order build error (CRITICAL)
**What goes wrong:** Putting `@import "@catppuccin/tailwindcss/frappe.css"` after `@custom-variant dark` causes a Vite/Lightning CSS build error.
**Why it happens:** CSS spec requires `@import` statements to precede all other at-rules. Lightning CSS enforces this strictly.
**How to avoid:** Always place all `@import` statements before any `@custom-variant`, `@theme`, or other Tailwind directives.
**Warning signs:** Build fails with: `@import must precede all other statements (besides @charset or empty @layer)`
**Severity:** BLOCKING -- phase cannot proceed with wrong order.

### Pitfall 2: FLAG-A confirmed failure (EXPECTED)
**What goes wrong:** `--catppuccin-color-base` computed value does NOT change from `#eff1f5` (Latte) to `#303446` (Frappe) when `.dark` class is toggled.
**Why it happens:** The `@variant dark { :root { ... } }` pattern inside frappe.css generates a selector that doesn't match `<html class="dark">`. When frappe.css is imported before our custom variant, it uses the default `@media (prefers-color-scheme: dark)` variant instead.
**How to avoid:** This is a known limitation of `@catppuccin/tailwindcss` v1.0.0 (GitHub issue #37). Phase 2's fallback (D-05: hardcoded hex values) is the correct workaround.
**Warning signs:** After clicking the dark mode toggle in the app, the app background does not change color (because the current `.dark` block in index.css already has hardcoded hex values -- the background will still switch, just not the Catppuccin variables).
**Severity:** EXPECTED. Not a bug -- documented behavior.

### Pitfall 3: Wails DevTools on Linux
**What goes wrong:** Standard browser DevTools shortcuts (F12) may work inconsistently with WebKitGTK.
**How to avoid:** Use `Ctrl+Shift+F12` or right-click "Inspect Element". Wails dev mode enables developer extras automatically.
**Verification:** Test both methods. Right-click context menu is most reliable.

### Pitfall 4: Verifying against wrong computed property
**What goes wrong:** Checking `--color-ctp-base` instead of `--catppuccin-color-base`.
**Why it matters:** `--color-ctp-base` is a Tailwind theme token that maps to `var(--catppuccin-color-base)`. In DevTools Computed panel, CSS variables resolved at computed level may show as empty or `unset` if the computed style chain doesn't resolve them. The raw `--catppuccin-color-base` variable is defined at the `:root` level and will always show the resolved hex value.
**How to avoid:** Follow D-03: search for `--catppuccin-color-base` (the raw variable), NOT `--color-ctp-base` (the Tailwind theme alias). For D-04, additionally verify `--color-ctp-base` and `bg-ctp-base` class behavior.

## Code Examples

### Example 1: Modified index.css with correct import order

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "@catppuccin/tailwindcss/frappe.css";   /* NEW: Added here, BEFORE @custom-variant */

@custom-variant dark (&:is(.dark *));

/* ... rest of file unchanged ... */
```

### Example 2: Verification procedure (DevTools steps)

1. Start the app: `wails dev`
2. Open DevTools: Right-click anywhere in the app window \(\rightarrow\) "Inspect Element" (or `Ctrl+Shift+F12`)
3. Go to the **Elements** tab
4. Select the `<html>` element
5. Go to the **Computed** tab (may be a sub-tab of Styles)
6. In the filter/search box, type: `--catppuccin-color-base`
7. Read the computed value -- should show `#eff1f5` (Latte base)
8. Click the dark mode toggle button in the app
9. Check the computed value again -- **should still show `#eff1f5`** (FLAG-A fails; the Latte value does not change to Frappé `#303446`)
10. Verify `--color-ctp-base` and `--catppuccin-color-base` values are identical (confirming Tailwind theme mapping works)

### Example 3: Temporary verification element (Claude's Discretion)

```tsx
// In App.tsx, add a test element to visually verify ctp-* classes:
function App() {
    const [dark, setDark] = useState(true)
    
    useEffect(() => {
        document.documentElement.classList.toggle('dark', dark)
    }, [dark])
    
    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center gap-4">
            {/* Temporary verification elements -- remove after Phase 2 */}
            <div className="flex gap-2 items-center">
                <div className="w-8 h-8 rounded bg-ctp-base border border-ctp-surface1" title="ctp-base" />
                <span className="text-sm text-muted-foreground">ctp-base (should be Latte #eff1f5 in light mode)</span>
            </div>
            
            <h1 className="text-3xl font-bold">Hello World</h1>
            <Button variant="outline" onClick={() => setDark(!dark)}>
                {dark ? 'Switch to Light' : 'Switch to Dark'}
            </Button>
        </div>
    )
}
```

## State of the Art

| Old Approach (Tailwind v3) | Current Approach (Tailwind v4) | When Changed | Impact |
|----------------------------|-------------------------------|--------------|--------|
| `darkMode: 'class'` in `tailwind.config.js` | `@custom-variant dark (&:is(.dark *));` in CSS | Tailwind v4 (2025) | CSS-first configuration; no JS config file needed |
| `@tailwind base/components/utilities` at-rules | `@import "tailwindcss"` | Tailwind v4 (2025) | Single import replaces three directives; uses Lightning CSS for processing |
| JavaScript-based theme plugins | CSS-first `@theme inline` blocks | Tailwind v4 (2025) | Theme tokens defined in CSS, not JS; enables Vite-native CSS processing |

**Deprecated/outdated:**
- Installing `@catppuccin/tailwindcss` in `dependencies` instead of `devDependencies`: Package is CSS-only and not imported in JS. Move to `devDependencies` (planned for CODE-03 in Phase 4).

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `@import` after `@custom-variant` causes a Vite/Lightning CSS build error | Architecture Patterns | **HIGH**: If this is wrong, D-02 order would work and FLAG-A might behave differently. However, this is verified by CSS spec + Lightning CSS docs + WebSearch. Risk is LOW. |
| A2 | `@variant dark { :root }` inside frappe.css uses the default `@media` variant when imported before `@custom-variant dark` | Summary | **MEDIUM**: Confirmed by Tailwind v4 variant processing rules, but not tested in this specific Wails/Vite setup. |
| A3 | `bg-ctp-base` will always apply Latte `#eff1f5` regardless of `.dark` toggle | Summary | **LOW**: The `:root` block defines `--catppuccin-color-base: #eff1f5` at the top level. The `@variant dark` block is the only override. If the variant doesn't activate, the value stays Latte. Confirmed by reading frappe.css source. |

**Confidence adjustment:** Based on verification against GitHub issue catppuccin/tailwindcss#37 and CSS spec documentation, claims A2 is upgraded from LOW to MEDIUM (web search confirmed the known issue). A1 is HIGH (verified by Lightning CSS bundling docs).

## Open Questions

1. **Does the Vite CSS pipeline handle `@import` exactly like Lightning CSS docs describe?**
   - What we know: The project uses `@tailwindcss/vite` plugin, which integrates Lightning CSS. The CSS spec is enforced.
   - What's unclear: Whether there are edge cases where Vite resolves imports before Lightning CSS processes them, potentially allowing `@import` after other at-rules.
   - Recommendation: Assume standard behavior (imports must come first). If a build error occurs with the corrected order, that's a different issue.

2. **Will `wails dev` DevTools work reliably with the Catppuccin CSS variables in the Computed pane?**
   - What we know: WebKitGTK Web Inspector supports computed CSS variable inspection.
   - What's unclear: Whether `@layer base` variables are inspectable in the Web Inspector the same way as in Chrome DevTools.
   - Recommendation: Test with both `--catppuccin-color-base` (raw variable) and `--color-ctp-base` (Tailwind theme alias). The raw variable is more likely to show resolved values.

3. **Does toggling `.dark` class affect the `@media (prefers-color-scheme: dark)` variant behavior?**
   - What we know: They are independent. OS dark mode and `.dark` class are separate mechanisms.
   - What's unclear: If the developer's system is in dark mode, the Frappé variables will activate via `@media` regardless of `.dark` class. This could cause false positives during testing.
   - Recommendation: Verify the system is in light mode before testing, or check for an OS-level preference change while testing.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Vite build, Tailwind v4 processing | Yes | v24.15.0 | -- |
| pnpm | Dependency management | Yes | 10.33.2 | -- |
| Go | Wails backend | Yes | go1.26.2 | -- |
| Wails CLI | `wails dev` application start | Yes | v2.12.0 | -- |
| WebKitGTK | Wails WebView on Linux | Yes (system-installed) | -- | -- |
| DevTools (Web Inspector) | Verification step | Yes (enabled via `wails dev`) | -- | Right-click "Inspect Element" or `Ctrl+Shift+F12` |

**Missing dependencies with no fallback:** None.

**Missing dependencies with fallback:** None.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | None configured (manual verification via DevTools) |
| Config file | None |
| Quick run command | `wails dev` |
| Full suite command | `wails dev` + manual DevTools inspection |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| THEME-01 | `ctp-*` classes resolve correctly in computed styles | manual (DevTools) | N/A | N/A |
| THEME-03 | `.dark` toggle changes `--catppuccin-color-base` | manual (DevTools) | N/A | N/A |

### Sampling Rate
- **Per task commit:** Not applicable (single task, single commit)
- **Per wave merge:** Not applicable (single-task phase)
- **Phase gate:** FLAG-A result documented in CONTEXT.md

### Wave 0 Gaps
- [ ] No test infrastructure exists -- this phase uses manual verification only, which is appropriate for a compatibility verification phase

## Security Domain

> **Not applicable.** Phase 1 involves only CSS file modification (adding one `@import` line) and manual visual verification. No authentication, session management, access control, input validation, or cryptography concerns exist. The `index.css` file does not handle user input, expose APIs, or manage secrets.

## Sources

### Primary (HIGH confidence)
- [VERIFIED: npm registry] `@catppuccin/tailwindcss` v1.0.0 package.json -- confirmed `files` field: frappe.css, macchiato.css, mocha.css. No latte.css.
- [VERIFIED: Node modules] `frappe.css` source code -- verified `@variant dark { :root { ... } }` structure and `@layer base` wrapping. Verified `@theme inline` block defines `--color-ctp-base: var(--catppuccin-color-base)`.
- [CITED: Lightning CSS bundling docs] `@import` must precede all other statements except `@charset` and empty `@layer`. Source: lightningcss.dev/bundling.html

### Secondary (MEDIUM confidence)
- [CITED: catppuccin/tailwindcss issue #37] Confirmed `@variant dark { :root }` with custom dark class variant generates `:is(.dark *):root` selector that does not match `<html class="dark">`. Workaround uses `&:root` instead of `:root` (cannot modify package).
- [CITED: Tailwind CSS v4 docs via WebSearch] `@custom-variant dark (&:where(.dark, .dark *))` defines class-based dark mode. `@variant dark` inside rule blocks uses current variant definition at processing time.
- [VERIFIED: project CLI] `wails version` shows v2.12.0 -- DevTools enabled in dev mode via WebKitGTK Web Inspector.

### Tertiary (LOW confidence)
- None -- all claims either verified by source code (frappe.css), confirmed by project documentation (CATPPUCCIN docs), or documented by upstream issues.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All versions confirmed via installed node_modules
- Architecture/patterns: HIGH - Import order verified against CSS spec + Lightning CSS docs
- Pitfalls: HIGH - FLAG-A confirmed by upstream GitHub issue; build error confirmed by CSS spec
- Verification procedure: MEDIUM - Wails WebView DevTools behavior may differ from browser DevTools; untested in this specific setup

**Research date:** 2026-04-29
**Valid until:** 2026-05-29 (30 days) -- Tailwind v4 and `@catppuccin/tailwindcss` v1 are stable releases; unlikely to change rapidly.
