# Technology Stack

**Analysis Date:** 2026-04-29

## Languages

**Primary:**
- Go 1.23.0 - Backend application logic, Wails app lifecycle, exported methods bound to frontend via Wails bridge
- TypeScript 6.0.3 - Frontend application code (React components, UI logic, state management)

**Secondary:**
- CSS (with Tailwind v4 `@import` directives) - Styling and theming via `frontend/src/index.css`
- HTML - Single entry point `frontend/index.html`

## Runtime

**Environment:**
- Go runtime (for Wails backend) - Compiled binary
- Node.js runtime (for Vite dev server) - Development only
- WebView2 (Windows) / WKWebView (macOS) / WebKitGTK (Linux) - Runtime WebView engine used by Wails

**Package Manager:**
- Go modules (`go.mod` + `go.sum`) - Go dependency management
- pnpm (`frontend/pnpm-lock.yaml` present) - Frontend dependency management
  - Lockfile: present (`frontend/pnpm-lock.yaml`)
  - Install command: `pnpm install` (configured in `wails.json` as `frontend:install`)

## Frameworks

**Core:**
- [Wails v2.12.0](https://wails.io) - Desktop application framework: Go backend + WebView frontend
  - Config: `wails.json`
  - Entry point: `main.go`
  - Bridge code (auto-generated): `frontend/wailsjs/`

- [React 19.2.5](https://react.dev) - Frontend UI library
  - Entry: `frontend/src/main.tsx`
  - Root component: `frontend/src/App.tsx`
  - StrictMode enabled in development

- [Vite 8.0.10](https://vitejs.dev) - Frontend build tool and dev server
  - Config: `frontend/vite.config.ts`
  - Plugin: `@vitejs/plugin-react` v6.0.1

- [Tailwind CSS v4.2.4](https://tailwindcss.com) - Utility-first CSS framework (v4 uses `@import "tailwindcss"` without config file)
  - Plugin: `@tailwindcss/vite` v4.2.4
  - CSS entry: `frontend/src/index.css`

**Testing:**
- Not detected - No test framework configured

**Build/Dev:**
- Wails CLI (`wails dev` / `wails build`) - Desktop app build tool that orchestrates Go build + Vite frontend build
- TypeScript compiler (`tsc`) - Type checking via `pnpm build` script
- Vite dev server (`vite`) - HMR frontend development server

## Key Dependencies

**Critical:**
- `github.com/wailsapp/wails/v2 v2.12.0` - Core desktop framework (Go)
- `react ^19.2.5` - Frontend UI library
- `react-dom ^19.2.5` - React DOM renderer
- `typescript ^6.0.3` - Type system and compiler
- `vite ^8.0.10` - Build tool and dev server

**UI Components:**
- `radix-ui ^1.4.3` - Headless UI primitives (Slot, etc.)
- `class-variance-authority ^0.7.1` - Component variant API (used by `button.tsx`)
- `clsx ^2.1.1` + `tailwind-merge ^3.5.0` - Class merging utility (`cn()` function in `frontend/src/lib/utils.ts`)
- `lucide-react ^1.14.0` - Icon library
- `tw-animate-css ^1.4.0` - Tailwind CSS animation utilities
- `shadcn ^4.6.0` - shadcn/ui CLI for component management (components.json config)

**State & Routing:**
- `zustand ^5.0.12` - State management (declared in `package.json`, not yet imported in source)
- `react-router-dom ^7.14.2` - Client-side routing (declared in `package.json`, not yet imported in source)

**Internationalization:**
- `i18next ^26.0.8` - i18n engine (declared in `package.json`, not yet imported in source)
- `react-i18next ^17.0.6` - React bindings for i18next (declared in `package.json`, not yet imported in source)
- `i18next-browser-languagedetector ^8.2.1` - Language detection (declared in `package.json`, not yet imported in source)

**Fonts:**
- `@fontsource-variable/geist ^5.2.8` - Geist Variable font (Google Fonts via npm package)
- Nunito - Local woff2 font at `frontend/src/assets/fonts/nunito-v16-latin-regular.woff2`

**Infrastructure (Go indirect dependencies):**
- `github.com/labstack/echo/v4 v4.13.3` - HTTP framework used internally by Wails
- `github.com/gorilla/websocket v1.5.3` - WebSocket for Wails dev server HMR
- `github.com/go-ole/go-ole v1.3.0` - Windows COM interop
- `github.com/godbus/dbus/v5 v5.1.0` - Linux D-Bus interop
- `github.com/wailsapp/go-webview2 v1.0.22` - WebView2 binding on Windows

## Configuration

**Environment:**
- No `.env` files detected
- No runtime environment variables required
- No `.nvmrc` or `.node-version` file present

**Build:**
- `wails.json` - Wails project configuration (name, output filename, frontend commands, author)
- `frontend/vite.config.ts` - Vite configuration (React plugin, Tailwind plugin, `@` path alias)
- `frontend/tsconfig.json` - TypeScript compiler configuration (strict mode, ESNext target, `@/*` path alias)
- `frontend/tsconfig.node.json` - TypeScript config for Vite config file
- `frontend/components.json` - shadcn/ui configuration (radix-nova style, lucide icons, no RSC)

**Git:**
- `.gitignore` ignores: `build/`, `frontend/node_modules`, `frontend/dist`

## Platform Requirements

**Development:**
- Go 1.23+
- Node.js (version matching pnpm lockfile, not specified)
- pnpm (version matching lockfile, not specified)
- Wails CLI v2 (`wails dev` / `wails build`)
- Platform-specific dependencies per Wails docs (WebView2 on Windows, xcode on macOS, GTK/WebKit on Linux)

**Production:**
- Desktop binary compiled via `wails build`
- Cross-platform: Windows (WebView2), macOS (WKWebView), Linux (WebKitGTK)
- No server deployment required - standalone desktop application

---

*Stack analysis: 2026-04-29*
