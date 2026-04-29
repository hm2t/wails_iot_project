<!-- refreshed: 2026-04-29 -->
# Architecture

**Analysis Date:** 2026-04-29

## System Overview

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                        Wails v2 Desktop Shell                            │
│                     `main.go` / `wails.json`                             │
├─────────────────────────────┬───────────────────────────────────────────┤
│   Go Backend                │  React Frontend (Vite-bundled)             │
│   `main.go`                 │  `frontend/src/main.tsx`                   │
│   `app.go`                  │  `frontend/src/App.tsx`                    │
│                             │                                           │
│   App struct (bound API)    │  Components (`components/ui/`)             │
│   └─ Greet(name)            │  State (Zustand, declared)                │
│   └─ startup(ctx)           │  Routing (react-router-dom, declared)      │
│                             │  i18n (react-i18next, declared)            │
└────────────┬────────────────┴─────────────────────┬─────────────────────┘
             │                                      │
             │  Wails Bind (auto-generated bridge)   │
             │  `frontend/wailsjs/go/main/App.js`    │
             │  `frontend/wailsjs/runtime/runtime.js`│
             └──────────────────┬────────────────────┘
                                │
             ┌──────────────────▼────────────────────┐
             │  Compiled Output                      │
             │  `frontend/dist/` (Vite build)         │
             │  Embedded via `//go:embed` into Go     │
             │  binary at build time                   │
             └─────────────────────────────────────────┘
```

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| Go Entry Point | Create App struct, configure Wails window (1024x768), embed frontend assets, bind App methods | `main.go` |
| App (Go) | Lifecycle hook (`startup`), bound API methods (`Greet`) | `app.go` |
| React Entry | Mount React app into DOM, import global CSS | `frontend/src/main.tsx` |
| App (React) | Root component, manages dark mode state, renders UI | `frontend/src/App.tsx` |
| Button (UI) | shadcn/ui button with CVA variants (default, outline, secondary, ghost, destructive, link) and sizes | `frontend/src/components/ui/button.tsx` |
| Input (UI) | shadcn/ui input component with Tailwind styling | `frontend/src/components/ui/input.tsx` |
| Utils | `cn()` helper combining `clsx` + `tailwind-merge` | `frontend/src/lib/utils.ts` |
| CSS Theme | Catppuccin 4-flavor design tokens via CSS custom properties | `frontend/src/index.css` |
| Wails Bridge | Auto-generated bindings from Go `App` struct, exposes `window.go.main.App.*` | `frontend/wailsjs/go/main/App.js` |
| Wails Runtime | Runtime API for window control, events, clipboard, notifications, etc. | `frontend/wailsjs/runtime/runtime.js` |

## Pattern Overview

**Overall:** Desktop single-window application using Wails v2 (Go backend + browser-based frontend via embedded WebView2/WebKit).

**Key Characteristics:**
- Single binary output: frontend is compiled by Vite and embedded into the Go binary via `//go:embed`
- Go backend methods exposed to frontend via Wails Bind mechanism -- all public methods on `App` struct become callable from JavaScript as `window.go.main.App.methodName()`
- Frontend is a standard React SPA rendered inside a native window (not a browser tab)
- No HTTP server -- Go-to-frontend communication uses Wails' internal WebSocket-based IPC
- Theming is done entirely client-side via CSS custom properties (no Go involvement in theme)

## Layers

**Go Backend Layer:**
- Purpose: Application entry point, native OS integration, business logic exposed to frontend
- Location: Project root (`main.go`, `app.go`)
- Contains: Wails app initialization, lifecycle hooks, bound API methods
- Depends on: Wails v2 SDK (`github.com/wailsapp/wails/v2`); indirect dependencies for WebView2, IPC (Echo/WebSocket), OS integration
- Used by: Frontend via auto-generated `wailsjs/go/main/App.js` bridge

**React Frontend Layer:**
- Purpose: UI rendering, user interaction, state management
- Location: `frontend/src/`
- Contains: Components, utilities, CSS theme, entry point
- Depends on: React 19, Tailwind CSS v4, shadcn/ui, Radix UI, Zustand, react-router-dom, react-i18next, Vite plugins
- Used by: End user via native window

**Wails Runtime Layer:**
- Purpose: Bridge between Go and JavaScript; provides window control, events, clipboard, notifications
- Location: `frontend/wailsjs/runtime/` (auto-generated)
- Contains: Runtime API functions (EventsEmit/On, WindowSetSize, etc.)
- Depends on: Embedded in Wails binary
- Used by: Frontend JavaScript code directly

## Data Flow

### Primary Request Path (Frontend to Backend)

1. User interacts with React component (`frontend/src/App.tsx`)
2. Component calls auto-generated function from `frontend/wailsjs/go/main/App.js` (e.g., `Greet(name)`)
3. Wails IPC layer routes call to Go `App.Greet()` method (`app.go:26`)
4. Go method executes and returns result
5. Wails IPC serializes the return value back to the JavaScript `Promise`
6. React component receives the resolved value and updates state/UI

### Theme Toggle Flow

1. User clicks "toggle dark" button in `App.tsx`
2. `setDark(!dark)` toggles React state
3. `useEffect` toggles `document.documentElement.classList` (`.dark` class)
4. Tailwind CSS v4 `@custom-variant dark (&:is(.dark *))` in `index.css` activates dark-theme CSS custom properties
5. All Tailwind classes referencing CSS variables (e.g., `bg-background`, `text-foreground`) automatically update

**State Management:**
- Currently: Local React `useState` for dark mode
- Declared but not yet active: Zustand v5 store (`frontend/package.json`) for global state
- No Go-side state persistence yet

## Key Abstractions

**App struct (Go):**
- Purpose: Central API surface exposed to the frontend via Wails Bind
- File: `app.go`
- Pattern: Struct with `context.Context` field for lifecycle; public methods auto-bound; `startup(context)` hook for initialization
- Constraint: Only exported methods (capitalized) are bound to frontend

**shadcn/ui Components:**
- Purpose: Reusable, styled UI primitives installed via shadcn CLI
- Location: `frontend/src/components/ui/`
- Pattern: Each component uses `class-variance-authority` (CVA) for variant/size props, `cn()` for className merging, Radix UI primitives for accessibility
- Examples: `Button` (`button.tsx`), `Input` (`input.tsx`)

**`cn()` Utility:**
- Purpose: Merge Tailwind classes without conflicts
- File: `frontend/src/lib/utils.ts`
- Pattern: `clsx` for conditional class merging + `tailwind-merge` for deduplication

**CSS Theme System:**
- Purpose: Provide Catppuccin 4-flavor (Latte, Frappe, Macchiato, Mocha) design tokens
- File: `frontend/src/index.css`
- Pattern: `:root` = light theme (Latte), `.dark` = dark theme (Mocha); all tokens via CSS custom properties; Tailwind v4 `@theme inline` block maps CSS vars to utility classes

## Entry Points

**Go Application Entry:**
- Location: `main.go:14`
- Triggers: OS launches the compiled binary
- Responsibilities: Create App struct, configure Wails options (title, size, background color, asset server), bind App to frontend, start event loop

**React Frontend Entry:**
- Location: `frontend/src/main.tsx`
- Triggers: Wails loads embedded `frontend/dist/index.html` which imports the Vite-bundled `main.tsx`
- Responsibilities: Mount React app into `#root` DOM element, apply global CSS

## Architectural Constraints

- **Threading:** Single-threaded Go event loop for the main goroutine; Go-bound methods run on the same goroutine (no explicit goroutine usage detected). Frontend is single-threaded (browser event loop).
- **Global state:** `App.ctx` (`app.go:10`) holds a `context.Context` stored at startup -- a module-level singleton on the App instance. No other global state detected.
- **Circular imports:** None detected. Go backend is a single `main` package. Frontend has minimal dependencies (App -> components/ui, lib).
- **Frontend path alias:** All frontend source imports MUST use `@/` prefix (e.g., `@/components/ui/button`, `@/lib/utils`) as configured in `vite.config.ts` and `tsconfig.json`.
- **Wails bridge immutability:** Files under `frontend/wailsjs/` are auto-generated by `wails dev` / `wails build`. They MUST NOT be manually edited.

## Anti-Patterns

### Not Yet Applicable

This is an early-stage project (single commit, minimal code). No anti-patterns have accumulated.

## Error Handling

**Strategy:** No explicit error handling strategy is established yet.
- Go: No error handling beyond `println("Error:", err.Error())` in `main.go:34`
- Frontend: No error boundaries, no loading states, no error state management

**Patterns:** (Not yet established)

## Cross-Cutting Concerns

**Logging:** Not yet configured. Go uses `println` for fatal errors only (`main.go:34`). Wails runtime provides `LogPrint`, `LogDebug`, `LogInfo`, `LogWarning`, `LogError`, `LogFatal` via `frontend/wailsjs/runtime/runtime.d.ts` but they are not used yet.

**Validation:** Not yet implemented. `App.Greet()` accepts any `string` without validation.

**Authentication:** Not applicable (local desktop application).

---

*Architecture analysis: 2026-04-29*
