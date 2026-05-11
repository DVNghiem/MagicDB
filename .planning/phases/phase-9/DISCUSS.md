# Discussion: Playwright E2E test suite + MagicChat size verification

**Phase:** 9
**Date:** 2026-05-11T14:28:00Z
**Topic:** E2E test scope, environment, and panel size verification

## Decisions

D-01: **Scope** — All 8 features in scope:
  - Sidebar (database connection/disconnection)
  - Toolbar (import/export/new query/execute)
  - Panel Resize (resize handles, drag behavior)
  - QueryWorkspace (SQL editor and results)
  - MagicChat (chat messages and AI responses)
  - MagicChat panel size (50% width assertion — our bug fix verification)
  - Window controls (minimize/maximize/fullscreen)
  - TopBar menus (File/View/Help dropdowns and shortcuts)

D-02: **Test environment** — Local development only (`npx playwright test`)

D-03: **Test database** — In-memory SQLite database (no file needed, fastest)

D-04: **Panel size assertion** — Pixel ratio check:
  - `MagicChatWidth === QueryWorkspaceWidth` (each 50% of combined workspace)
  - Specific intent: MagicChat is currently ~645px (~85%); desired state is both panels equal at 50%/50%
  - Test will assert both panels are equal width

D-05: **Test-first approach (TDD)** — Tests should FAIL against current broken state (MagicChat at ~85%), confirming the test correctly catches the bug. Tests will pass once the resize fix is properly applied.

D-06: **Playwright setup** — Fresh install with `npx playwright install` (guided browser setup)

D-07: **Test file location** — `tests/e2e/` directory (8 separate spec files):
  - `tests/e2e/sidebar.spec.ts`
  - `tests/e2e/toolbar.spec.ts`
  - `tests/e2e/panel-resize.spec.ts`
  - `tests/e2e/query-workspace.spec.ts`
  - `tests/e2e/magic-chat.spec.ts`
  - `tests/e2e/magic-chat-size.spec.ts`
  - `tests/e2e/window-controls.spec.ts`
  - `tests/e2e/topbar-menus.spec.ts`

## Open Questions

- None — all 8 questions answered

## Next Steps

- Run `/fd-plan` to create implementation plan from these decisions
