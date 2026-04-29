---
phase: 04-directory-conventions-package-cleanup
plan: 01
subsystem: ui
tags: [directory-conventions, kebab-case, shadcn, devDependencies]

requires: []
provides:
  - features/ component directory with .gitkeep placeholder
  - kebab-case naming convention verified across all source files
  - shadcn CLI moved from dependencies to devDependencies
affects: []

tech-stack:
  added: []
  patterns:
    - "components/features/ directory reserved for feature-level components"
    - "shadcn CLI package in devDependencies (not at runtime)"

key-files:
  created:
    - frontend/src/components/features/.gitkeep
  modified:
    - frontend/package.json
    - frontend/pnpm-lock.yaml

key-decisions:
  - "shadcn CLI belongs in devDependencies -- it is a scaffolding tool, not a runtime dependency"

patterns-established:
  - "Feature components go in frontend/src/components/features/"
  - "shadcn CLI is a devDependency only"

requirements-completed:
  - STRUCT-04
  - STRUCT-06
  - CODE-03

duration: 2min
completed: 2026-04-29
---

# Phase 04 Plan 01: Directory Conventions + Package Cleanup Summary

**Created features/ component directory with .gitkeep placeholder, verified all source files follow kebab-case naming, and moved shadcn CLI from dependencies to devDependencies**

## Performance

- **Duration:** 2min
- **Started:** 2026-04-30T00:12:43+08:00
- **Completed:** 2026-04-29T16:14:13Z
- **Tasks:** 3
- **Files modified:** 3 (1 created, 2 modified)

## Accomplishments

- Created `frontend/src/components/features/` directory with `.gitkeep` placeholder, reserving it for future feature-level components (STRUCT-04)
- Verified all source `.ts`/`.tsx` files under `frontend/src/` (excluding `wailsjs/`, `App.tsx`, and `vite-env.d.ts`) follow kebab-case naming convention -- zero violations found (CODE-03)
- Moved `shadcn` CLI package from `dependencies` to `devDependencies`, confirming it is a scaffolding tool not required at runtime (STRUCT-06)
- Ran `pnpm install`, `pnpm build`, and `pnpm ls shadcn` -- all pass with no errors or peer dependency warnings

## Task Commits

Each task was committed atomically:

1. **Task 1: Create features/ component directory with .gitkeep placeholder** -- `aacb0a8` (feat)
2. **Task 2: Verify source files follow kebab-case naming** -- `8a6249f` (chore, read-only verification)
3. **Task 3: Move shadcn CLI from dependencies to devDependencies** -- `5106d11` (chore)

**Plan metadata:** will be added in final commit below.

## Files Created/Modified

- `frontend/src/components/features/.gitkeep` -- Reserve directory for feature components (Phase 4, STRUCT-04)
- `frontend/package.json` -- shadcn removed from dependencies, added to devDependencies before @types/node
- `frontend/pnpm-lock.yaml` -- Updated by pnpm install: shadcn moved from dependencies section to devDependencies section

## Decisions Made

- **shadcn CLI belongs in devDependencies** -- shadcn is a CLI scaffolding tool used only during development (installing/adding shadcn/ui components). shadcn/ui components (Button, Input) use radix-ui + class-variance-authority + tailwind-merge at runtime, not shadcn itself. Moving it to devDependencies is standard practice and aligns with package.json conventions.

## Deviations from Plan

None -- plan executed exactly as written. All three tasks completed without errors. No auto-fixes needed.

## Issues Encountered

None -- all tasks completed on first attempt.

## User Setup Required

None -- no external service configuration required.

## Next Phase Readiness

- Project foundation is clean: features/ directory ready, naming conventions verified, dependencies correctly categorized
- Phase 4 is the final phase of M1 milestone
- No remaining structural cleanup work identified

---
*Phase: 04-directory-conventions-package-cleanup*
*Completed: 2026-04-29*
