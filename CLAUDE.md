# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 技术栈

| 层级 | 技术 |
|------|------|
| 桌面框架 | [Wails v2](https://wails.io) |
| 后端 | Go 1.23 |
| 前端框架 | React 19 |
| 类型系统 | TypeScript 6 |
| 构建工具 | Vite 8 |
| CSS 框架 | Tailwind CSS v4 (`@import "tailwindcss"`, 无 config 文件) |
| UI 组件库 | shadcn/ui (radix-nova 风格) + Radix UI primitives |
| 图标 | Lucide icons |
| 状态管理 | Zustand v5 |
| 路由 | react-router-dom v7 |
| 国际化 | react-i18next + i18next-browser-languagedetector |
| 主题 | Catppuccin 四种风格 (Latte / Frappé / Macchiato / Mocha) |
| 字体 | Geist Variable (Google Fonts) + Nunito (本地 woff2) |

## 命令

```bash
wails dev                  # 实时开发模式（前端热更新 + Go 后端）
wails build                # 生产构建

# frontend/ 目录下：
pnpm dev                   # 仅 Vite dev server（不含 Go 后端）
pnpm build                 # TypeScript 类型检查 + Vite 生产构建
pnpm preview               # 预览生产构建产物
```

## 架构

Wails v2 桌面应用：Go 后端 + React 前端（Vite 打包）。

### 后端 (Go)

- `main.go` — 入口。通过 `//go:embed all:frontend/dist` 嵌入前端构建产物，启动 Wails 窗口（1024×768，深色背景）。
- `app.go` — `App` 结构体，包含 `startup(ctx)` 生命周期钩子和绑定的公开方法。`App` 上所有 public 方法自动暴露给前端。

### 前端 (React + TypeScript)

- `frontend/wailsjs/` — Wails 自动生成的桥接代码。**禁止手动编辑。** 从 Go `App` 结构体生成，前端通过它调用 Go 方法（如 `Greet(name: string): Promise<string>`）。
- `frontend/src/App.tsx` — 根组件。
- `frontend/src/components/ui/` — shadcn/ui 组件，通过 `shadcn` CLI 安装管理。
- `frontend/src/lib/utils.ts` — `cn()` 工具函数（`clsx` + `tailwind-merge`）。
- 路径别名：`@/` → `frontend/src/`（`vite.config.ts` 和 `tsconfig.json` 中均有配置）。

### 主题系统

使用 Catppuccin 四风格配色，通过 CSS 自定义属性（`index.css` 中的 `:root` / `.dark` 等选择器）定义设计令牌。Tailwind v4 使用 `@theme inline` 将 CSS 变量映射为 Tailwind 工具类。

<!-- GSD:project-start source:PROJECT.md -->
## Project

**Simple Wails**

一个基于 Wails v2 的桌面应用项目，Go 后端 + React 前端（Vite 打包）。目前处于脚手架阶段，正在建立规范的项目基础——统一主题系统、优化目录结构、规范化代码组织。

**Core Value:** 提供一套干净、可维护的 Wails + React + Tailwind CSS v4 桌面应用基础架构，作为后续功能开发的标准起点。

### Constraints

- **技术栈**: Wails v2 + React + Tailwind CSS v4（不可更改）
- **主题**: 必须使用 Catppuccin 官方调色板
- **UI 组件**: 使用 shadcn/ui (radix-nova 风格)，主题变更需兼容已有组件
- **兼容性**: 必须支持 `.dark` class 切换模式（shadcn/ui 标准模式）
<!-- GSD:project-end -->

<!-- GSD:stack-start source:codebase/STACK.md -->
## Technology Stack

## Languages
- Go 1.23.0 - Backend application logic, Wails app lifecycle, exported methods bound to frontend via Wails bridge
- TypeScript 6.0.3 - Frontend application code (React components, UI logic, state management)
- CSS (with Tailwind v4 `@import` directives) - Styling and theming via `frontend/src/index.css`
- HTML - Single entry point `frontend/index.html`
## Runtime
- Go runtime (for Wails backend) - Compiled binary
- Node.js runtime (for Vite dev server) - Development only
- WebView2 (Windows) / WKWebView (macOS) / WebKitGTK (Linux) - Runtime WebView engine used by Wails
- Go modules (`go.mod` + `go.sum`) - Go dependency management
- pnpm (`frontend/pnpm-lock.yaml` present) - Frontend dependency management
## Frameworks
- [Wails v2.12.0](https://wails.io) - Desktop application framework: Go backend + WebView frontend
- [React 19.2.5](https://react.dev) - Frontend UI library
- [Vite 8.0.10](https://vitejs.dev) - Frontend build tool and dev server
- [Tailwind CSS v4.2.4](https://tailwindcss.com) - Utility-first CSS framework (v4 uses `@import "tailwindcss"` without config file)
- Not detected - No test framework configured
- Wails CLI (`wails dev` / `wails build`) - Desktop app build tool that orchestrates Go build + Vite frontend build
- TypeScript compiler (`tsc`) - Type checking via `pnpm build` script
- Vite dev server (`vite`) - HMR frontend development server
## Key Dependencies
- `github.com/wailsapp/wails/v2 v2.12.0` - Core desktop framework (Go)
- `react ^19.2.5` - Frontend UI library
- `react-dom ^19.2.5` - React DOM renderer
- `typescript ^6.0.3` - Type system and compiler
- `vite ^8.0.10` - Build tool and dev server
- `radix-ui ^1.4.3` - Headless UI primitives (Slot, etc.)
- `class-variance-authority ^0.7.1` - Component variant API (used by `button.tsx`)
- `clsx ^2.1.1` + `tailwind-merge ^3.5.0` - Class merging utility (`cn()` function in `frontend/src/lib/utils.ts`)
- `lucide-react ^1.14.0` - Icon library
- `tw-animate-css ^1.4.0` - Tailwind CSS animation utilities
- `shadcn ^4.6.0` - shadcn/ui CLI for component management (components.json config)
- `zustand ^5.0.12` - State management (declared in `package.json`, not yet imported in source)
- `react-router-dom ^7.14.2` - Client-side routing (declared in `package.json`, not yet imported in source)
- `i18next ^26.0.8` - i18n engine (declared in `package.json`, not yet imported in source)
- `react-i18next ^17.0.6` - React bindings for i18next (declared in `package.json`, not yet imported in source)
- `i18next-browser-languagedetector ^8.2.1` - Language detection (declared in `package.json`, not yet imported in source)
- `@fontsource-variable/geist ^5.2.8` - Geist Variable font (Google Fonts via npm package)
- Nunito - Local woff2 font at `frontend/src/assets/fonts/nunito-v16-latin-regular.woff2`
- `github.com/labstack/echo/v4 v4.13.3` - HTTP framework used internally by Wails
- `github.com/gorilla/websocket v1.5.3` - WebSocket for Wails dev server HMR
- `github.com/go-ole/go-ole v1.3.0` - Windows COM interop
- `github.com/godbus/dbus/v5 v5.1.0` - Linux D-Bus interop
- `github.com/wailsapp/go-webview2 v1.0.22` - WebView2 binding on Windows
## Configuration
- No `.env` files detected
- No runtime environment variables required
- No `.nvmrc` or `.node-version` file present
- `wails.json` - Wails project configuration (name, output filename, frontend commands, author)
- `frontend/vite.config.ts` - Vite configuration (React plugin, Tailwind plugin, `@` path alias)
- `frontend/tsconfig.json` - TypeScript compiler configuration (strict mode, ESNext target, `@/*` path alias)
- `frontend/tsconfig.node.json` - TypeScript config for Vite config file
- `frontend/components.json` - shadcn/ui configuration (radix-nova style, lucide icons, no RSC)
- `.gitignore` ignores: `build/`, `frontend/node_modules`, `frontend/dist`
## Platform Requirements
- Go 1.23+
- Node.js (version matching pnpm lockfile, not specified)
- pnpm (version matching lockfile, not specified)
- Wails CLI v2 (`wails dev` / `wails build`)
- Platform-specific dependencies per Wails docs (WebView2 on Windows, xcode on macOS, GTK/WebKit on Linux)
- Desktop binary compiled via `wails build`
- Cross-platform: Windows (WebView2), macOS (WKWebView), Linux (WebKitGTK)
- No server deployment required - standalone desktop application
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->
## Conventions

## Project Structure
## Naming Patterns
- React component files: kebab-case with `.tsx` extension (e.g., `button.tsx`, `input.tsx`, `utils.ts`)
- Standard TypeScript modules: kebab-case with `.ts` extension (e.g., `utils.ts`, `vite-env.d.ts`)
- Go files: snake_case (e.g., `app.go`, `main.go`)
- React components: PascalCase, declared as function declarations (e.g., `function Button(...)`, `function Input(...)`, `function App()`)
- Utility functions: camelCase (e.g., `cn(...)` in `frontend/src/lib/utils.ts`)
- Go methods: PascalCase, receiver-based (e.g., `func (a *App) Greet(name string) string` in `app.go`)
- Go lifecycle hooks: camelCase (e.g., `func (a *App) startup(ctx context.Context)` in `app.go`)
- camelCase throughout TypeScript/React code (e.g., `dark`, `className`, `asChild` in `App.tsx`, `button.tsx`)
- Go uses short variable names idiomatic to Go (e.g., `app`, `err`, `ctx`)
- TypeScript interfaces and type aliases: PascalCase (e.g., `VariantProps`, `ClassValue`, `ComponentProps`)
- Go structs: PascalCase (e.g., `type App struct` in `app.go`)
## Code Style
- No Prettier config detected. No formatting tool is configured for this project.
- No ESLint config detected. No linting tool is configured for this project.
- Go code uses standard `gofmt` conventions (enforced by the Go toolchain).
- TypeScript strict mode is enabled in `frontend/tsconfig.json`.
- No linter configured for the frontend. The `package.json` scripts (`dev`, `build`, `preview`) do not include any lint step.
- TypeScript compilation (`tsc`) serves as the primary type-checking mechanism, run as part of `pnpm build`.
- `strict: true`
- `target: ESNext`
- `module: ESNext` with `moduleResolution: bundler`
- `jsx: react-jsx`
- Path alias: `@/*` maps to `./src/*`
## Import Organization
- `@/` maps to `frontend/src/` (configured in both `vite.config.ts` and `tsconfig.json`)
## Component Conventions
- Components are declared as plain function declarations (not arrow functions)
- Props use `React.ComponentProps<"element">` for HTML attribute extension
- `VariantsProps<typeof className>` pattern for variant props via class-variance-authority
- Named exports (e.g., `export { Button, buttonVariants }`) -- never default exports except for page-level components like `App`
- Components use `data-slot` attributes for styling targets
- The `cn()` utility is always used to merge and resolve Tailwind classes
- All styling uses Tailwind CSS utility classes via `className`
- Tailwind v4 is imported via `@import "tailwindcss"` in CSS (no `tailwind.config.js`)
- CSS custom properties define the design token system using `@theme inline`
- The `cn()` utility (`frontend/src/lib/utils.ts`) combines `clsx` and `tailwind-merge`:
- shadcn/ui components: use named exports (`export { Button, buttonVariants }`)
- Page-level components: use default export (`export default App` in `App.tsx`)
- Utilities: use named export (`export function cn` in `utils.ts`)
## Error Handling
- No try/catch blocks exist in the current codebase. Error handling is minimal.
- Go backend uses Go-style error return pattern (e.g., `if err != nil { println("Error:", err.Error()) }` in `main.go`)
- React components do not implement error boundaries or error states
- No error handling utilities or patterns have been established yet
## Logging
- Go: `println("Error:", err.Error())` in `main.go` for Wails runtime errors
- Frontend: No logging infrastructure established
## Comments
- Go code uses standard Go doc comments (e.g., `// App struct`, `// NewApp creates a new App application struct`, `// startup is called when the app starts.`)
- Frontend code has minimal comments. Only `vite.config.ts` has a URL comment.
- No JSDoc/TSDoc annotations are used in TypeScript code.
- Not used. No JSDoc annotations found in any TypeScript file.
## Function Design
- Components tend to be small and focused. `Button` is 22 lines of logic, `Input` is 16 lines.
- Utility functions are single-purpose (`cn()` is 3 lines).
- React components: destructured props object pattern with defaults
- Go functions: explicit typed parameters
- React components: JSX elements
- Go methods: simple typed return values (strings, etc.)
## Module Design
- Named exports for reusable utilities and components
- Default export only for page-level `App` component
- Not used. `index.ts` files do not exist yet.
## CSS & Theming Conventions
- Tailwind v4 `@import "tailwindcss"` approach (no config file)
- CSS custom properties in `:root` and `.dark` selectors in `frontend/src/index.css`
- `@theme inline` maps CSS variables to Tailwind design tokens
- `@custom-variant dark (&:is(.dark *))` for dark mode support
- Theme toggling via `document.documentElement.classList.toggle('dark', dark)` in `App.tsx`
- Catppuccin color palette (Latte for light, Mocha for dark, with Frappe and Macchiato available)
## Go Backend Conventions
- `App` struct with `ctx context.Context` field
- `NewApp()` constructor returning `*App`
- `startup(ctx)` lifecycle method
- Public methods on `App` are automatically exposed to frontend via Wails bridge
- Standard Go package structure with `package main`
## Anti-Patterns Observed
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->
## Architecture

## System Overview
```text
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
- Single binary output: frontend is compiled by Vite and embedded into the Go binary via `//go:embed`
- Go backend methods exposed to frontend via Wails Bind mechanism -- all public methods on `App` struct become callable from JavaScript as `window.go.main.App.methodName()`
- Frontend is a standard React SPA rendered inside a native window (not a browser tab)
- No HTTP server -- Go-to-frontend communication uses Wails' internal WebSocket-based IPC
- Theming is done entirely client-side via CSS custom properties (no Go involvement in theme)
## Layers
- Purpose: Application entry point, native OS integration, business logic exposed to frontend
- Location: Project root (`main.go`, `app.go`)
- Contains: Wails app initialization, lifecycle hooks, bound API methods
- Depends on: Wails v2 SDK (`github.com/wailsapp/wails/v2`); indirect dependencies for WebView2, IPC (Echo/WebSocket), OS integration
- Used by: Frontend via auto-generated `wailsjs/go/main/App.js` bridge
- Purpose: UI rendering, user interaction, state management
- Location: `frontend/src/`
- Contains: Components, utilities, CSS theme, entry point
- Depends on: React 19, Tailwind CSS v4, shadcn/ui, Radix UI, Zustand, react-router-dom, react-i18next, Vite plugins
- Used by: End user via native window
- Purpose: Bridge between Go and JavaScript; provides window control, events, clipboard, notifications
- Location: `frontend/wailsjs/runtime/` (auto-generated)
- Contains: Runtime API functions (EventsEmit/On, WindowSetSize, etc.)
- Depends on: Embedded in Wails binary
- Used by: Frontend JavaScript code directly
## Data Flow
### Primary Request Path (Frontend to Backend)
### Theme Toggle Flow
- Currently: Local React `useState` for dark mode
- Declared but not yet active: Zustand v5 store (`frontend/package.json`) for global state
- No Go-side state persistence yet
## Key Abstractions
- Purpose: Central API surface exposed to the frontend via Wails Bind
- File: `app.go`
- Pattern: Struct with `context.Context` field for lifecycle; public methods auto-bound; `startup(context)` hook for initialization
- Constraint: Only exported methods (capitalized) are bound to frontend
- Purpose: Reusable, styled UI primitives installed via shadcn CLI
- Location: `frontend/src/components/ui/`
- Pattern: Each component uses `class-variance-authority` (CVA) for variant/size props, `cn()` for className merging, Radix UI primitives for accessibility
- Examples: `Button` (`button.tsx`), `Input` (`input.tsx`)
- Purpose: Merge Tailwind classes without conflicts
- File: `frontend/src/lib/utils.ts`
- Pattern: `clsx` for conditional class merging + `tailwind-merge` for deduplication
- Purpose: Provide Catppuccin 4-flavor (Latte, Frappe, Macchiato, Mocha) design tokens
- File: `frontend/src/index.css`
- Pattern: `:root` = light theme (Latte), `.dark` = dark theme (Mocha); all tokens via CSS custom properties; Tailwind v4 `@theme inline` block maps CSS vars to utility classes
## Entry Points
- Location: `main.go:14`
- Triggers: OS launches the compiled binary
- Responsibilities: Create App struct, configure Wails options (title, size, background color, asset server), bind App to frontend, start event loop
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
## Error Handling
- Go: No error handling beyond `println("Error:", err.Error())` in `main.go:34`
- Frontend: No error boundaries, no loading states, no error state management
## Cross-Cutting Concerns
<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->
## Project Skills

No project skills found. Add skills to any of: `.claude/skills/`, `.agents/skills/`, `.cursor/skills/`, `.github/skills/`, or `.codex/skills/` with a `SKILL.md` index file.
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->
## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->

<!-- GSD:profile-start -->
## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
