# Plan: Phase 9 — Playwright E2E Tests + MagicChat Size Verification

**Phase:** 9
**Created:** 2026-05-11T14:28:00Z
**Status:** confirmed

## Wave Structure

```
Wave 1 (Setup)     → Wave 2 (Write specs)     → Wave 3 (Run & verify)
[parallel tasks]      [8 independent specs]        [sequential]
```

## Tasks

### Wave 1 — Setup & Configuration
| # | Task | D-XX | Files | Status |
|---|------|------|-------|--------|
| 1.1 | Install Playwright with guided browser setup | D-06 | `package.json`, `node_modules/` | pending |
| 1.2 | Create `playwright.config.ts` (headless, 800×600 viewport, 30s timeout, local only) | D-02, D-06 | `playwright.config.ts` | pending |
| 1.3 | Create `tests/e2e/` directory | D-07 | `tests/e2e/` | pending |

### Wave 2 — Write all 8 spec files (parallel, independent)
| # | Task | D-XX | Files | Status |
|---|------|------|-------|--------|
| 2.1 | `tests/e2e/sidebar.spec.ts` — add/connect/disconnect database | D-01, D-03 | `tests/e2e/sidebar.spec.ts` | pending |
| 2.2 | `tests/e2e/toolbar.spec.ts` — import/export/new query/execute buttons | D-01, D-03 | `tests/e2e/toolbar.spec.ts` | pending |
| 2.3 | `tests/e2e/panel-resize.spec.ts` — drag resize handles, verify size changes | D-01, D-03 | `tests/e2e/panel-resize.spec.ts` | pending |
| 2.4 | `tests/e2e/query-workspace.spec.ts` — SQL editor, execute query, view results | D-01, D-03 | `tests/e2e/query-workspace.spec.ts` | pending |
| 2.5 | `tests/e2e/magic-chat.spec.ts` — send message, receive AI response | D-01, D-03 | `tests/e2e/magic-chat.spec.ts` | pending |
| 2.6 | `tests/e2e/magic-chat-size.spec.ts` — assert `MagicChatWidth === QueryWorkspaceWidth` (each 50%) | D-01, D-03, D-04, D-05 | `tests/e2e/magic-chat-size.spec.ts` | pending |
| 2.7 | `tests/e2e/window-controls.spec.ts` — minimize/maximize/fullscreen | D-01, D-03 | `tests/e2e/window-controls.spec.ts` | pending |
| 2.8 | `tests/e2e/topbar-menus.spec.ts` — File/View/Help dropdowns and shortcuts | D-01, D-03 | `tests/e2e/topbar-menus.spec.ts` | pending |

### Wave 3 — Run & Verify
| # | Task | D-XX | Status |
|---|------|------|--------|
| 3.1 | Run `npx playwright test` — all 8 specs execute | D-02 | pending |
| 3.2 | Verify `magic-chat-size.spec.ts` **FAILS** (TDD — bug not yet fixed) | D-05 | pending |
| 3.3 | All other specs run without errors | D-05 | pending |

## D-XX Decision Tracing

| Decision | Traced To |
|----------|-----------|
| D-01: All 8 features in scope | Tasks 2.1–2.8 |
| D-02: Local dev only | Task 1.2 (playwright.config.ts) |
| D-03: In-memory SQLite | All Wave 2 specs use in-memory DB via Tauri |
| D-04: Pixel ratio `MagicChatWidth === QueryWorkspaceWidth` | Task 2.6 |
| D-05: Tests FAIL against current broken state | Task 3.2 |
| D-06: Fresh install with `npx playwright install` | Task 1.1 |
| D-07: `tests/e2e/` directory | Tasks 1.3, 2.1–2.8 |

## File Dependencies

```
Wave 1 → Wave 2
  Task 1.1, 1.2, 1.3 (setup) must complete before Wave 2 specs can run

Wave 2 — parallel independent
  All 8 specs are independent and can be written in parallel

Wave 3 → Wave 2
  Task 3.1, 3.2, 3.3 must run after all specs are written
```

## Verification Criteria

- [ ] Playwright installed, browsers downloaded
- [ ] `playwright.config.ts` exists with correct local-only config
- [ ] All 8 spec files exist in `tests/e2e/`
- [ ] `npx playwright test` runs without errors
- [ ] `magic-chat-size.spec.ts` FAILS with assertion error (bug confirmed caught by test)
- [ ] All other specs pass or run without errors
