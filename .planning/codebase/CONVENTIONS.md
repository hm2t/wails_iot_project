# Coding Conventions

**Analysis Date:** 2026-04-29

## Project Structure

This is a [Wails v2](https://wails.io) desktop application with a Go 1.23 backend and a React 19 frontend using TypeScript 6, Vite 8, and Tailwind CSS v4.

The frontend lives entirely under `frontend/` and uses a `src/` directory structure with path alias `@/` mapping to `frontend/src/`.

## Naming Patterns

**Files:**
- React component files: kebab-case with `.tsx` extension (e.g., `button.tsx`, `input.tsx`, `utils.ts`)
- Standard TypeScript modules: kebab-case with `.ts` extension (e.g., `utils.ts`, `vite-env.d.ts`)
- Go files: snake_case (e.g., `app.go`, `main.go`)

**Functions:**
- React components: PascalCase, declared as function declarations (e.g., `function Button(...)`, `function Input(...)`, `function App()`)
- Utility functions: camelCase (e.g., `cn(...)` in `frontend/src/lib/utils.ts`)
- Go methods: PascalCase, receiver-based (e.g., `func (a *App) Greet(name string) string` in `app.go`)
- Go lifecycle hooks: camelCase (e.g., `func (a *App) startup(ctx context.Context)` in `app.go`)

**Variables:**
- camelCase throughout TypeScript/React code (e.g., `dark`, `className`, `asChild` in `App.tsx`, `button.tsx`)
- Go uses short variable names idiomatic to Go (e.g., `app`, `err`, `ctx`)

**Types:**
- TypeScript interfaces and type aliases: PascalCase (e.g., `VariantProps`, `ClassValue`, `ComponentProps`)
- Go structs: PascalCase (e.g., `type App struct` in `app.go`)

## Code Style

**Formatting:**
- No Prettier config detected. No formatting tool is configured for this project.
- No ESLint config detected. No linting tool is configured for this project.
- Go code uses standard `gofmt` conventions (enforced by the Go toolchain).
- TypeScript strict mode is enabled in `frontend/tsconfig.json`.

**Linting:**
- No linter configured for the frontend. The `package.json` scripts (`dev`, `build`, `preview`) do not include any lint step.
- TypeScript compilation (`tsc`) serves as the primary type-checking mechanism, run as part of `pnpm build`.

**Key tsconfig settings** (`frontend/tsconfig.json`):
- `strict: true`
- `target: ESNext`
- `module: ESNext` with `moduleResolution: bundler`
- `jsx: react-jsx`
- Path alias: `@/*` maps to `./src/*`

## Import Organization

**Order in TypeScript files:**
1. External framework imports (e.g., `react`, `react-dom`)
2. Internal project imports using `@/` alias (e.g., `@/components/ui/button`, `@/lib/utils`)
3. Style/CSS imports (e.g., `./index.css`)
4. Relative local imports (e.g., `./App`)

**Specific import patterns observed:**

```typescript
// App.tsx pattern
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'

// button.tsx pattern
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import { cn } from "@/lib/utils"

// main.tsx pattern
import React from 'react'
import {createRoot} from 'react-dom/client'
import './index.css'
import App from './App'
```

**Path Aliases:**
- `@/` maps to `frontend/src/` (configured in both `vite.config.ts` and `tsconfig.json`)

## Component Conventions

**Component structure** (from `frontend/src/components/ui/button.tsx`):
- Components are declared as plain function declarations (not arrow functions)
- Props use `React.ComponentProps<"element">` for HTML attribute extension
- `VariantsProps<typeof className>` pattern for variant props via class-variance-authority
- Named exports (e.g., `export { Button, buttonVariants }`) -- never default exports except for page-level components like `App`
- Components use `data-slot` attributes for styling targets
- The `cn()` utility is always used to merge and resolve Tailwind classes

```typescript
// Standard component pattern
function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"
  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}
```

**Styling pattern:**
- All styling uses Tailwind CSS utility classes via `className`
- Tailwind v4 is imported via `@import "tailwindcss"` in CSS (no `tailwind.config.js`)
- CSS custom properties define the design token system using `@theme inline`
- The `cn()` utility (`frontend/src/lib/utils.ts`) combines `clsx` and `tailwind-merge`:

```typescript
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

**Component exports convention:**
- shadcn/ui components: use named exports (`export { Button, buttonVariants }`)
- Page-level components: use default export (`export default App` in `App.tsx`)
- Utilities: use named export (`export function cn` in `utils.ts`)

## Error Handling

**Patterns:**
- No try/catch blocks exist in the current codebase. Error handling is minimal.
- Go backend uses Go-style error return pattern (e.g., `if err != nil { println("Error:", err.Error()) }` in `main.go`)
- React components do not implement error boundaries or error states
- No error handling utilities or patterns have been established yet

## Logging

**Framework:** None for the frontend. Go backend uses `println()` for error output.

**Patterns:**
- Go: `println("Error:", err.Error())` in `main.go` for Wails runtime errors
- Frontend: No logging infrastructure established

## Comments

**When to Comment:**
- Go code uses standard Go doc comments (e.g., `// App struct`, `// NewApp creates a new App application struct`, `// startup is called when the app starts.`)
- Frontend code has minimal comments. Only `vite.config.ts` has a URL comment.
- No JSDoc/TSDoc annotations are used in TypeScript code.

**JSDoc/TSDoc:**
- Not used. No JSDoc annotations found in any TypeScript file.

## Function Design

**Size:**
- Components tend to be small and focused. `Button` is 22 lines of logic, `Input` is 16 lines.
- Utility functions are single-purpose (`cn()` is 3 lines).

**Parameters:**
- React components: destructured props object pattern with defaults
- Go functions: explicit typed parameters

**Return Values:**
- React components: JSX elements
- Go methods: simple typed return values (strings, etc.)

## Module Design

**Exports:**
- Named exports for reusable utilities and components
- Default export only for page-level `App` component

**Barrel Files:**
- Not used. `index.ts` files do not exist yet.

## CSS & Theming Conventions

**Pattern:**
- Tailwind v4 `@import "tailwindcss"` approach (no config file)
- CSS custom properties in `:root` and `.dark` selectors in `frontend/src/index.css`
- `@theme inline` maps CSS variables to Tailwind design tokens
- `@custom-variant dark (&:is(.dark *))` for dark mode support
- Theme toggling via `document.documentElement.classList.toggle('dark', dark)` in `App.tsx`
- Catppuccin color palette (Latte for light, Mocha for dark, with Frappe and Macchiato available)

## Go Backend Conventions

**Pattern** (from `app.go`):
- `App` struct with `ctx context.Context` field
- `NewApp()` constructor returning `*App`
- `startup(ctx)` lifecycle method
- Public methods on `App` are automatically exposed to frontend via Wails bridge
- Standard Go package structure with `package main`

## Anti-Patterns Observed

**No linting or formatting tools:**
The project lacks ESLint, Prettier, or any code quality enforcement. All formatting consistency relies on developer discipline. Adding Prettier and ESLint is recommended before the codebase grows.

**No error boundaries:**
The React app has no error boundary components. Any runtime error will unmount the entire tree.

**Unused dependencies:**
The `package.json` includes `zustand`, `react-router-dom`, `react-i18next`, `@fontsource-variable/geist`, `i18next`, and `i18next-browser-languagedetector` as dependencies, but none are imported or used anywhere in the current source files.

---

*Convention analysis: 2026-04-29*
