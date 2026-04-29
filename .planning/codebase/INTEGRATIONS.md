# External Integrations

**Analysis Date:** 2026-04-29

## APIs & External Services

**None detected.**
- The project is a standalone Wails desktop application with no external API calls, no REST/gRPC clients, and no third-party SaaS integrations.
- The only network connectivity is the Wails dev server WebSocket for HMR (development only).

## Data Storage

**Databases:**
- None. No database driver or ORM is imported or configured.
- No local persistence mechanism is implemented.

**File Storage:**
- Local filesystem only (via Wails runtime for dialogs, clipboard, file drop)
  - `ClipboardGetText` / `ClipboardSetText` exposed through Wails runtime
  - `OnFileDrop` / `ResolveFilePaths` exposed through Wails runtime

**Caching:**
- None detected.

## Authentication & Identity

**Auth Provider:**
- Not implemented. No authentication system is configured.
- No login, session management, or identity provider integration exists.

## Monitoring & Observability

**Error Tracking:**
- None. No Sentry, Datadog, or similar service is configured.

**Logs:**
- Wails built-in runtime logging: `LogPrint`, `LogTrace`, `LogDebug`, `LogInfo`, `LogWarning`, `LogError`, `LogFatal` available via `frontend/wailsjs/runtime/runtime.js`
- Frontend console logging via browser devtools (development only)

## CI/CD & Deployment

**Hosting:**
- Not applicable. This is a desktop application distributed as a compiled binary, not a hosted service.

**CI Pipeline:**
- None detected. No GitHub Actions, GitLab CI, or similar configuration present.

## Environment Configuration

**Required env vars:**
- None. The application does not read any environment variables.

**Secrets location:**
- No secrets configuration detected. No `.env` files exist. No credential files present.

## Webhooks & Callbacks

**Incoming:**
- No HTTP server is run by the application. No incoming webhook endpoints exist.

**Outgoing:**
- None detected. No outgoing webhook calls are configured.

## Platform-Level Integrations (via Wails Runtime)

The Wails v2 framework provides built-in OS-level integrations accessible through `frontend/wailsjs/runtime/runtime.js`:

**Window Management:**
- Fullscreen, minimize, maximize, position, size, title, background color
- Theme: system default, light, dark

**Notifications:**
- Desktop notification support (initialization, permission, sending, managing)
- macOS-specific: notification categories, actions, reply fields

**Clipboard:**
- Get/set text via system clipboard

**File System:**
- Drag-and-drop file handling with path resolution

**Browser:**
- Open URLs in the system default browser via `BrowserOpenURL`

**Application Lifecycle:**
- Quit, hide, show

## External Fonts

**Geist Variable:**
- Source: Google Fonts via npm package `@fontsource-variable/geist` (downloaded at install time, served locally)
- No runtime CDN dependency

## Summary

This project has **zero external service integrations**. It is a pure desktop application with no backend server, no database, no authentication, no API consumers, and no telemetry. All integrations are provided by the Wails v2 desktop framework at the OS level (window, clipboard, notifications, file system).

---

*Integration audit: 2026-04-29*
