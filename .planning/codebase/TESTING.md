# Testing Patterns

**Analysis Date:** 2026-04-29

## Test Framework

**Runner:**
- Not detected. No test framework is configured for this project.
- No `jest.config.*`, `vitest.config.*`, or test runner configuration files exist.
- The `package.json` scripts do not include any test commands.

**Assertion Library:**
- Not detected.

**Run Commands:**
```bash
# No test commands exist. To add testing, configure a test runner first.
```

## Test File Organization

**Location:**
- No test files exist in the project source.
- No `__tests__/` directories or `*.test.*` / `*.spec.*` files are present outside of `node_modules`.

**Naming:**
- No test naming convention established.

## Test Structure

**Suite Organization:**
- No test suites exist. No patterns to document.

**Patterns:**
- No setup, teardown, or assertion patterns established.

## Mocking

**Framework:**
- None configured.

**Patterns:**
- No mocking patterns established.

**What to Mock:**
- Not applicable. No test infrastructure exists.

## Fixtures and Factories

**Test Data:**
- Not detected. No fixture files or test data factories exist.

**Location:**
- No fixtures directory exists.

## Coverage

**Requirements:**
- None enforced. No coverage tooling configured.

## Test Types

**Unit Tests:**
- None exist. No test files found for any source file.

**Integration Tests:**
- None exist.

**E2E Tests:**
- None exist. No Playwright, Cypress, or other E2E framework configured.

## Recommendations for Adding Tests

Given that this is a Wails v2 project with a TypeScript/React frontend, the following testing stack is recommended:

### Recommended test framework setup

1. **Install test dependencies** (Vitest is the best fit for a Vite-based project):
   ```bash
   cd frontend
   pnpm add -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
   ```

2. **Add Vitest config** to `frontend/vite.config.ts` or create `frontend/vitest.config.ts`:
   ```typescript
   /// <reference types="vitest" />
   import { defineConfig } from 'vite'
   import react from '@vitejs/plugin-react'
   import tailwindcss from '@tailwindcss/vite'
   import path from 'path'

   export default defineConfig({
     plugins: [react(), tailwindcss()],
     resolve: {
       alias: { "@": path.resolve(__dirname, "./src") },
     },
     test: {
       environment: 'jsdom',
       globals: true,
       setupFiles: './src/test/setup.ts',
     },
   })
   ```

3. **Add test setup file** `frontend/src/test/setup.ts`:
   ```typescript
   import '@testing-library/jest-dom'
   ```

4. **Add test scripts** to `frontend/package.json`:
   ```json
   "scripts": {
     "test": "vitest",
     "test:run": "vitest run",
     "test:coverage": "vitest run --coverage"
   }
   ```

### Recommended test patterns

**Test file location:** Co-locate `*.test.tsx` files next to the components they test:
```
frontend/src/components/ui/button.tsx
frontend/src/components/ui/button.test.tsx
frontend/src/lib/utils.ts
frontend/src/lib/utils.test.ts
```

**Component test pattern:**
```typescript
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from './button'

describe('Button', () => {
  it('renders children text', () => {
    render(<Button>Click me</Button>)
    expect(screen.getByRole('button')).toHaveTextContent('Click me')
  })

  it('applies variant class', () => {
    render(<Button variant="outline">Outline</Button>)
    const button = screen.getByRole('button')
    expect(button.dataset.variant).toBe('outline')
  })

  it('handles click events', async () => {
    const handleClick = vi.fn()
    render(<Button onClick={handleClick}>Click</Button>)
    await userEvent.click(screen.getByRole('button'))
    expect(handleClick).toHaveBeenCalledTimes(1)
  })
})
```

**Utility test pattern:**
```typescript
import { cn } from './utils'

describe('cn', () => {
  it('merges class strings', () => {
    expect(cn('px-2', 'py-1')).toBe('px-2 py-1')
  })

  it('handles conditional classes', () => {
    expect(cn('base', false && 'hidden', 'visible')).toBe('base visible')
  })

  it('resolves tailwind conflicts', () => {
    expect(cn('px-4', 'px-2')).toBe('px-2')
  })
})
```

### Go backend testing

Go tests should be placed alongside the Go source files:
```
app.go
app_test.go
main.go
main_test.go
```

**Go test pattern:**
```go
package main

import (
    "context"
    "testing"
)

func TestApp_Greet(t *testing.T) {
    app := NewApp()
    app.startup(context.Background())

    result := app.Greet("World")
    expected := "Hello World, It's show time!"
    if result != expected {
        t.Errorf("Greet() = %q, want %q", result, expected)
    }
}
```

Run with:
```bash
go test ./...
```

---

## Missing Infrastructure Summary

| Item | Status |
|------|--------|
| Test runner | Not configured |
| Assertion library | Not configured |
| Test files | None exist |
| Coverage tooling | Not configured |
| Mocking library | Not configured |
| Test scripts in package.json | Missing |
| E2E testing | Not configured |

---

*Testing analysis: 2026-04-29*
