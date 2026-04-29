# Phase 2: shadcn Token Mapping + CSS Cleanup — Research

**Researched:** 2026-04-29
**Domain:** CSS theming, Tailwind CSS v4, shadcn/ui design tokens, Catppuccin palette mapping
**Confidence:** HIGH

## Summary

Phase 2 extracts all CSS custom property definitions (`:root` / `.dark` blocks) from `index.css` into a dedicated `styles/shadcn.css` file, using the Catppuccin hex values confirmed in the D-01 mapping table. This creates a clean separation between infrastructure (`index.css` with imports and `@theme inline` bridge) and theme values (`shadcn.css` with the actual color tokens).

**Primary recommendation:** Create `frontend/src/styles/shadcn.css` with `:root` (Latte) and `.dark` (Frappe) blocks containing all 29 shadcn design tokens. Slim `index.css` to ~40 lines by removing the inline `:root`/`.dark` blocks and adding `@import "./styles/shadcn.css"`. The `@theme inline` block must stay in `index.css` — it is the Tailwind bridge, not a theming concern.

**Key findings:**
1. D-01 mapping is complete — all standard shadcn tokens are covered (verified against official shadcn theming docs) [CITED: ui.shadcn.com/docs/theming]
2. `--destructive-foreground` is NOT a required shadcn token — confirmed by official docs and existing component usage [CITED: ui.shadcn.com/docs/theming]
3. D-01 Frappe border/input value `#626880` is actually Frappe surface2 (not surface1 as annotated) — needs clarification [CITED: catppuccin.com/palette]
4. shadcn/tailwind.css provides animation keyframes and data-* custom variants, NOT CSS variables [VERIFIED: node_modules/shadcn/dist/tailwind.css]
5. @theme inline must stay in index.css as it is the Tailwind v4 bridge layer [CITED: tailwindcss.com docs, agent skill patterns]

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01:** shadcn semantic token -> Catppuccin hex mapping table (all 29 tokens mapped)
- **D-02:** Mapping table and Catppuccin role comments written to `styles/shadcn.css` file header
- **D-03:** Current index.css hex values are approximate; migration uses D-01 table as source of truth
- **D-04:** `frontend/src/index.css` slimmed to import list + @theme inline + @layer base + @font-face (~40 lines)
- **D-05:** New `frontend/src/styles/shadcn.css` with `:root` and `.dark` CSS variable blocks (~45 lines)
- **D-06:** index.css adds `@import "./styles/shadcn.css"` before `@custom-variant dark`
- **D-07:** No further splitting — 2 shadcn components only, over-splitting is premature optimization
- **D-08:** Keep existing `.dark` class toggle mechanism (shadcn/ui radix-nova standard)
- **D-09:** `@custom-variant dark (&:is(.dark *))` remains unchanged
- **D-10:** Phase 3 will add Zustand store + useTheme hook; underlying `.dark` class mechanism stays

### Claude's Discretion
- Comment format in `styles/shadcn.css`
- Whether the surface1 value difference for border/input introduces visible difference

### Deferred Ideas (OUT OF SCOPE)
- None — discussion strictly within Phase 2 scope
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| THEME-02 | Map shadcn/ui semantic design tokens to Catppuccin palette (Latte light, Frappe dark) | D-01 mapping verified complete against official shadcn token list; all 29 tokens covered |
| THEME-04 | Clean old hand-written CSS variables from index.css | D-04/D-05 confirmed feasible; removing `:root`/`.dark` from index.css reduces it ~95 lines |
| STRUCT-01 | Create `frontend/src/styles/` directory, extract shadcn tokens to `shadcn.css` | D-05 structure verified; no conflicts with existing project structure |
| CODE-02 | All colors use semantic Tailwind classes, no hardcoded hex in components | Existing Button and Input already use semantic classes only — verified by grep |
</phase_requirements>

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| shadcn design token definitions | Browser / Client | — | CSS custom properties are a client-side concern; no Go backend or SSR involvement |
| Tailwind utility class bridging | Browser / Client | — | `@theme inline` maps CSS vars to Tailwind utility names at build time |
| Dark mode class toggle | Browser / Client | — | `document.documentElement.classList.toggle('dark')` in React `useEffect` |
| CSS file organization | Build tool (Vite) | — | Vite resolves `@import` chains during build; CSS is bundled for the browser |
| Semantic Tailwind classes in components | Browser / Client | — | Component `className` values are purely client-side rendering |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Tailwind CSS | 4.2.4 | Utility-first CSS framework | Project foundation, immutable [VERIFIED: package.json] |
| shadcn/ui (radix-nova) | 4.6.0 | UI component library with CSS variable theming | Project foundation, provides the semantic token system [VERIFIED: package.json] |
| tw-animate-css | 1.4.0 | Animation utilities for shadcn components | Required by shadcn/ui components (accordion, collapsible, etc.) [VERIFIED: package.json] |
| Catppuccin palette | — | Color reference for hex values | Project theme decision; values sourced from catppuccin.com/palette [CITED] |

### Key Files
| File | Purpose | Status |
|------|---------|--------|
| `frontend/src/index.css` | CSS entry point: imports, @theme inline, @layer base, @font-face | Refactor (remove `:root`/`.dark`, add import) |
| `frontend/src/styles/shadcn.css` | New file: `:root` and `.dark` CSS variable blocks | Create |

**Version verification:** npm registry confirmed tailwindcss@4.2.4, shadcn@4.6.0, tw-animate-css@1.4.0 as current versions. [VERIFIED: npm view output]

## Architecture Patterns

### CSS Import Order (Critical)

The correct import sequence for Tailwind v4 + shadcn/ui radix-nova, confirmed by official docs and production patterns:

```css
/* 1st — ALWAYS first: Tailwind base */
@import "tailwindcss";

/* 2nd — Animation utilities for shadcn components */
@import "tw-animate-css";

/* 3rd — shadcn built-in: keyframes, data-* custom variants, utility classes */
@import "shadcn/tailwind.css";

/* 4th — PROJECT-SPECIFIC: our theme CSS variable blocks */
@import "./styles/shadcn.css";

/* @custom-variant and all other rules follow @import blocks */
@custom-variant dark (&:is(.dark *));
```

**Why this order:** CSS spec requires all `@import` statements before any other rules. Tailwind v4 must be first because it resets the CSS cascade. `tw-animate-css` provides `@keyframes` that shadcn components reference. `shadcn/tailwind.css` provides data-* `@custom-variant` definitions. Our `shadcn.css` comes last so theme values have highest priority among the imports. [CITED: c15t.com/docs/frameworks/next/styling/tailwind, tailwind-v4-shadcn agent skill]

### File Structure After Phase 2

```
frontend/src/
├── index.css                      # ~40 lines: imports + @theme inline + @font-face + @layer base
├── styles/
│   └── shadcn.css                 # ~45 lines: :root (Latte) + .dark (Frappé) variable blocks
├── components/
│   └── ui/
│       ├── button.tsx             # Unchanged — already uses semantic Tailwind classes
│       └── input.tsx              # Unchanged — already uses semantic Tailwind classes
├── lib/
│   └── utils.ts                   # Unchanged
├── App.tsx                        # Unchanged in Phase 2
└── main.tsx                       # Unchanged
```

### Pattern 1: CSS Variable + @theme inline Bridge

**What:** CSS custom properties define actual color values in `:root`/`.dark` blocks. `@theme inline` maps them to Tailwind utility class names via `var()` references.

**When to use:** Required for all shadcn/ui projects using Tailwind v4. The `@theme inline` block must remain in `index.css` — it is part of the Tailwind infrastructure, not theming.

**Why this separation:** `@theme inline` generates Tailwind utility classes at build time. If it were in `shadcn.css`, the mapping would be tied to a theme file that might change independently. Keeping it in `index.css` with the other infrastructure imports makes the architecture clearer: infrastructure (index.css) vs. values (shadcn.css).

**Example (current index.css structure, to be retained):**
```css
@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  /* ... all other token mappings */
  --radius-sm: calc(var(--radius) * 0.6);
  --radius-md: calc(var(--radius) * 0.8);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) * 1.4);
}
```

### Anti-Patterns to Avoid

- **Putting `:root`/`.dark` inside `@layer base`:** Causes cascade issues because layer ordering can override specificity. CSS variables should be at the document level (no layer wrapper). [CITED: Tailwind v4 migration guides]
- **Double-wrapping with `hsl()`:** Not applicable here (using hex), but if ever switching to HSL/OKLCH values, `--destructive: oklch(...)` should be bare, not wrapped in `hsl(var(--destructive))`. [CITED: shadcn theming docs]
- **Nested `@theme` inside `.dark`:** Tailwind v4 does not support nested `@theme` directives. All `@theme inline` must be at top level. [CITED: Tailwind v4 docs]
- **Importing shadcn.css after `@custom-variant`:** CSS `@import` statements must precede all other rules. Always place project CSS imports in the `@import` block before `@custom-variant dark`.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| CSS variable to Tailwind utility mapping | Custom utility generation | `@theme inline` block | Tailwind v4 ships this; custom generation would duplicate core framework logic and break with Tailwind updates |
| Dark mode data-* custom variants | Custom `@media`/`.dark` selectors | `@custom-variant dark (&:is(.dark *))` + `shadcn/tailwind.css` variants | shadcn/tailwind.css already provides `data-open`, `data-closed`, `data-checked`, etc. [VERIFIED: node_modules/shadcn/dist/tailwind.css] |
| Animation keyframes | Manual `@keyframes` | `tw-animate-css` package | shadcn/tailwind.css references animation names from tw-animate-css; hand-rolling would miss edge cases |
| Theme color values | Guessing/eyeballing | Catppuccin official palette | Official hex values from catppuccin.com/palette are the canonical reference; eyeballing introduces drift |

**Key insight:** Phase 2 is purely organizational — no new functionality, just extracting and cleaning existing CSS. The `@theme inline` block in particular must NOT be moved to shadcn.css because it is the Tailwind bridge layer, not a theming concern.

## Common Pitfalls

### Pitfall 1: Frappé Border/Input Value Discrepancy
**What goes wrong:** The D-01 mapping annotates `--border` and `--input` Frappé values as "surface1" but provides `#626880`, which is the official Frappé **surface2** value. The correct Frappé surface1 value is `#51576d` (what the current index.css already uses for Frappé borders).
**Why it matters:** If `#626880` (surface2) is used for borders, borders will be lighter and less contrasty against the base background (`#303446`) than intended. If `#51576d` (surface1) is used, borders have slightly more contrast.
**How to avoid:** This needs user confirmation before planning. See Open Questions #1.

| Value | Frappé Role | Contrast against `#303446` | Source |
|-------|-------------|---------------------------|--------|
| `#51576d` | surface1 | Higher border contrast | Current index.css |
| `#626880` | surface2 | Lower border contrast | D-01 (annotated as surface1, value is surface2) |

### Pitfall 2: Primary-Foreground Latte Value Correction
**What goes wrong:** Current `index.css` `:root` block has `--primary-foreground: #eff1f5` (base). D-01 says `#dce0e8` (crust). These are visually similar but crust is darker, providing slightly more contrast against blue primary.
**Why it matters:** Per D-03, D-01 is the source of truth. If the migration uses current values instead of D-01 values, the result won't match the design decision.
**How to avoid:** Always use D-01 table values, not current index.css values.

### Pitfall 3: Wrong Import Order for shadcn.css
**What goes wrong:** Adding `@import "./styles/shadcn.css"` after `@custom-variant dark` instead of before it.
**Why it happens:** CSS allows `@import` only at the top of stylesheets. If placed after `@custom-variant`, the browser ignores the import entirely. Tailwind v4 may also fail to process it.
**How to avoid:** Place the new import in the `@import` block with the other imports, before any `@custom-variant` or other rules. Per D-06: before `@custom-variant dark`.

### Pitfall 4: Moving @theme inline to shadcn.css
**What goes wrong:** The `@theme inline` block maps CSS variables to Tailwind utility class names. If moved to `shadcn.css`, it creates a dependency where theme file changes could break Tailwind utility resolution.
**Why it matters:** `@theme inline` is build-time infrastructure that belongs with the other infrastructure imports in index.css. Moving it would violate separation of concerns and potentially confuse future maintainers.
**How to avoid:** Keep `@theme inline` and `@layer base` in index.css. Only `:root`/`.dark` variable value blocks move to shadcn.css.

### Pitfall 5: `.dark` Selector Scope
**What goes wrong:** If `.dark` is accidentally scoped inside `@layer base` or another layer, CSS custom properties defined within it may not cascade correctly.
**Why it happens:** CSS `@layer` affects specificity. Variables at the document level (no layer) have the highest cascade priority.
**How to avoid:** `:root` and `.dark` blocks in shadcn.css must be at document level, NOT wrapped in any `@layer`.

## Code Examples

### Example 1: Target index.css after refactoring (~40 lines)

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "./styles/shadcn.css";

@custom-variant dark (&:is(.dark *));

@font-face {
    font-family: "Nunito";
    font-style: normal;
    font-weight: 400;
    src: local(""),
    url("assets/fonts/nunito-v16-latin-regular.woff2") format("woff2");
}

@theme inline {
    --font-heading: var(--font-sans);
    --font-sans: 'Nunito', sans-serif;
    --color-sidebar-ring: var(--sidebar-ring);
    --color-sidebar-border: var(--sidebar-border);
    --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
    --color-sidebar-accent: var(--sidebar-accent);
    --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
    --color-sidebar-primary: var(--sidebar-primary);
    --color-sidebar-foreground: var(--sidebar-foreground);
    --color-sidebar: var(--sidebar);
    --color-chart-5: var(--chart-5);
    --color-chart-4: var(--chart-4);
    --color-chart-3: var(--chart-3);
    --color-chart-2: var(--chart-2);
    --color-chart-1: var(--chart-1);
    --color-ring: var(--ring);
    --color-input: var(--input);
    --color-border: var(--border);
    --color-destructive: var(--destructive);
    --color-accent-foreground: var(--accent-foreground);
    --color-accent: var(--accent);
    --color-muted-foreground: var(--muted-foreground);
    --color-muted: var(--muted);
    --color-secondary-foreground: var(--secondary-foreground);
    --color-secondary: var(--secondary);
    --color-primary-foreground: var(--primary-foreground);
    --color-primary: var(--primary);
    --color-popover-foreground: var(--popover-foreground);
    --color-popover: var(--popover);
    --color-card-foreground: var(--card-foreground);
    --color-card: var(--card);
    --color-foreground: var(--foreground);
    --color-background: var(--background);
    --radius-sm: calc(var(--radius) * 0.6);
    --radius-md: calc(var(--radius) * 0.8);
    --radius-lg: var(--radius);
    --radius-xl: calc(var(--radius) * 1.4);
    --radius-2xl: calc(var(--radius) * 1.8);
    --radius-3xl: calc(var(--radius) * 2.2);
    --radius-4xl: calc(var(--radius) * 2.6);
}

@layer base {
  * {
    @apply border-border outline-ring/50;
    }
  body {
    @apply bg-background text-foreground;
    }
  html {
    @apply font-sans;
    }
}
```

### Example 2: Target styles/shadcn.css (~45 lines)

```css
/**
 * shadcn/ui Semantic Tokens -> Catppuccin Palette
 * 
 * Light mode: Catppuccin Latte
 * Dark mode:  Catppuccin Frappé
 *
 * Reference: https://catppuccin.com/palette
 */

:root {
    --background: #eff1f5;
    --foreground: #4c4f69;
    --card: #e6e9ef;
    --card-foreground: #4c4f69;
    --popover: #e6e9ef;
    --popover-foreground: #4c4f69;
    --primary: #1e66f5;
    --primary-foreground: #dce0e8;
    --secondary: #ccd0da;
    --secondary-foreground: #4c4f69;
    --muted: #ccd0da;
    --muted-foreground: #6c6f85;
    --accent: #ccd0da;
    --accent-foreground: #4c4f69;
    --destructive: #d20f39;
    --border: #bcc0cc;
    --input: #bcc0cc;
    --ring: #1e66f5;
    --chart-1: #8839ef;
    --chart-2: #40a02b;
    --chart-3: #fe640b;
    --chart-4: #04a5e5;
    --chart-5: #df8e1d;
    --radius: 0.625rem;
    --sidebar: #e6e9ef;
    --sidebar-foreground: #4c4f69;
    --sidebar-primary: #1e66f5;
    --sidebar-primary-foreground: #dce0e8;
    --sidebar-accent: #ccd0da;
    --sidebar-accent-foreground: #4c4f69;
    --sidebar-border: #bcc0cc;
    --sidebar-ring: #1e66f5;
}

.dark {
    --background: #303446;
    --foreground: #c6d0f5;
    --card: #292c3c;
    --card-foreground: #c6d0f5;
    --popover: #292c3c;
    --popover-foreground: #c6d0f5;
    --primary: #8caaee;
    --primary-foreground: #232634;
    --secondary: #51576d;
    --secondary-foreground: #c6d0f5;
    --muted: #414559;
    --muted-foreground: #a5adce;
    --accent: #51576d;
    --accent-foreground: #c6d0f5;
    --destructive: #e78284;
    --border: #626880;    /* NOTE: D-01 says #626880 — see Open Question 1 */
    --input: #626880;     /* NOTE: D-01 says #626880 — see Open Question 1 */
    --ring: #8caaee;
    --chart-1: #ca9ee6;
    --chart-2: #a6d189;
    --chart-3: #ef9f76;
    --chart-4: #99d1db;
    --chart-5: #e5c890;
    --sidebar: #292c3c;
    --sidebar-foreground: #c6d0f5;
    --sidebar-primary: #8caaee;
    --sidebar-primary-foreground: #232634;
    --sidebar-accent: #414559;
    --sidebar-accent-foreground: #c6d0f5;
    --sidebar-border: #626880;   /* NOTE: D-01 says #626880 — see Open Question 1 */
    --sidebar-ring: #8caaee;
}
```

### Example 3: Component using semantic Tailwind classes (no changes needed)

```tsx
// button.tsx (existing — no changes needed for Phase 2)
// Uses: bg-primary, text-primary-foreground, border-border, bg-destructive/10, text-destructive
// All tokens resolve via @theme inline -> var(--background) etc.

// input.tsx (existing — no changes needed for Phase 2)  
// Uses: border-input, bg-transparent, text-muted-foreground, border-ring
// All tokens resolve via @theme inline -> var(--input) etc.
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| CSS variables in index.css inline block | CSS variables in styles/shadcn.css import | Phase 2 | Cleaner separation; index.css becomes infrastructure-only |
| Latte `--primary-foreground: #eff1f5` | `#dce0e8` (crust) | Phase 2 | Slightly darker text on primary buttons for better contrast |
| Frappé `--border: #51576d` | `#626880` or `#51576d` | Open question | See Pitfall 1 |

**Deprecated/outdated:**
- `@import "@catppuccin/tailwindcss/frappe.css"` — removed in Phase 1 (FLAG-A FAIL). Not coming back.
- Inline `:root`/`.dark` CSS variable blocks in index.css — being extracted to shadcn.css.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `@theme inline` must remain in index.css, not moved to shadcn.css | Architecture Patterns | LOW — if moved, it would still work at runtime, but the architectural separation would be muddied. Tailwind docs recommend keeping `@theme` config with the Tailwind entry point, not in theme value files. |
| A2 | `--destructive-foreground` is not needed by any existing or future shadcn component | Standard Stack | LOW — confirmed by official theming docs [CITED] and existing component grep. If a newer shadcn version adds it, the missing variable would fall through to default (no visual break). |
| A3 | The `shadcn/tailwind.css` import does not need to be after `./styles/shadcn.css` | Import Order | LOW — shadcn/tailwind.css defines only animations and custom variants, not CSS variables. Order between the two does not matter. |

## Open Questions (RESOLVED)

1. **Frappé border/input value: surface1 (`#51576d`) vs surface2 (`#626880`)?** — RESOLVED: D-01 confirmed `#626880` for Frappé border/input (surface2). User confirmed via UI-SPEC.
   - What we know: D-01 annotates `--border`/`--input` Frappé as "surface1" but gives `#626880` (surface2). The current index.css uses `#51576d` (surface1). The official Catppuccin Frappé surface1 = `#51576d`, surface2 = `#626880`. [CITED: catppuccin.com/palette]
   - What's unclear: Is `#626880` intentional (choosing surface2 for borders) or a typo (meant `#51576d`)?
   - Recommendation: Flag this for user confirmation. The planner should implement whichever value is confirmed. Use `#626880` (as written in D-01) as default, but add a comment in shadcn.css noting the discrepancy.

2. **Latte primary-foreground value confirmation?** — RESOLVED: D-01 confirmed `#dce0e8` for Latte primary-foreground (crust).
   - What we know: D-01 says `#dce0e8` (crust). Current has `#eff1f5` (base). On blue `#1e66f5` background, crust (`#dce0e8`) provides slightly better contrast.
   - What's unclear: Is crust the intended text color on primary buttons?
   - Recommendation: Low risk — D-01 is explicit. Use `#dce0e8`.

## Environment Availability

> Skip — Phase 2 is a CSS-only refactoring with no external dependencies beyond what is already installed and verified in Phases 0-1.

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| tailwindcss | CSS build | yes | 4.2.4 | — |
| shadcn | theme tokens reference | yes | 4.6.0 | — |
| tw-animate-css | animations | yes | 1.4.0 | — |
| Node.js | Vite build | yes | 24.15.0 | — |
| pnpm | package manager | yes | 10.33.2 | — |
| Wails CLI | `wails dev` for verification | yes | 2.12.0 | — |

**Missing dependencies with no fallback:** None.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | None — no test framework configured in this project |
| Config file | N/A |
| Quick run command | `pnpm build` (TypeScript type check + Vite build) |
| Full suite command | `wails dev` (manual visual verification) |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| THEME-02 | shadcn tokens map to correct Catppuccin hex values | manual | — | ❌ (no test framework) |
| THEME-04 | index.css cleaned of old variable blocks | manual review | — | ❌ |
| STRUCT-01 | styles/shadcn.css exists with correct structure | manual | `ls styles/shadcn.css` | ❌ (will be created) |
| CODE-02 | No hardcoded hex in components | grep | `grep -r '#[0-9a-f]\{6\}' src/components/ui/` | ✅ already passing |

### Sampling Rate
- **Per task commit:** `pnpm build` (must pass TypeScript check)
- **Per wave merge:** `wails dev` with visual check of light/dark toggle
- **Phase gate:** Both Latte and Frappé modes show correct colors on Button and Input components

### Wave 0 Gaps
- [ ] No test framework exists — visual verification is the only validation method available
- [ ] Manual verification checklist needed: light mode button colors, dark mode button colors, border colors, input focus ring colors

## Security Domain

> `security_enforcement` is not set in config.json (absent) — treat as enabled. However, this phase has zero security-relevant code paths. No authentication, session management, access control, input handling, or cryptography. CSS variable definitions and file restructuring have no security implications.

### Applicable ASVS Categories
| ASVS Category | Applies | Reason |
|---------------|---------|--------|
| V2-V4 | no | No auth, sessions, or access control in this phase |
| V5 Input Validation | no | No user input processed in CSS files |
| V6 Cryptography | no | No cryptographic operations |

## Sources

### Primary (HIGH confidence)
- [CITED: ui.shadcn.com/docs/theming] — Official shadcn theming documentation; confirmed all 27+ tokens and their naming conventions
- [CITED: catppuccin.com/palette] — Official Catppuccin palette; verified all Latte and Frappé hex values
- [VERIFIED: node_modules/shadcn/dist/tailwind.css] — Read actual shadcn/tailwind.css file; confirmed it provides only keyframes and custom variants, not CSS variables
- [VERIFIED: npm view] — Confirmed package versions: tailwindcss@4.2.4, shadcn@4.6.0, tw-animate-css@1.4.0
- [VERIFIED: package.json] — Confirmed project dependencies and scripts

### Secondary (MEDIUM confidence)
- [CITED: c15t.com/docs/frameworks/next/styling/tailwind] — Confirmed import order recommendations
- [CITED: tailwind-v4-shadcn agent skill (antigravity.codes)] — Confirmed production-tested architecture patterns
- [CITED: ui.shadcn.com/docs/changelog/2025-12-shadcn-create] — Confirmed radix-nova style is valid

### Tertiary (LOW confidence)
- None — all critical findings have HIGH confidence sources

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all versions verified via npm registry and package.json
- Architecture: HIGH — import order and file structure verified against official docs
- Pitfalls: HIGH — tile discrepancies verified against both D-01 and official Catppuccin palette

**Research date:** 2026-04-29
**Valid until:** 2026-05-29 (stable ecosystem, unlikely to change within 30 days)
