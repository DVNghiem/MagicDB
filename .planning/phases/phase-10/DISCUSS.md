# Discussion: Add more Playwright test cases

**Phase:** 10
**Date:** 2026-05-11T14:58:00Z
**Topic:** Additional Playwright E2E test coverage

## Decisions

D-01: **Scope — All 10 categories in scope:**
  - Edge cases (empty states, error states, loading states, timeout handling)
  - Keyboard interactions (Ctrl+N, Ctrl+Enter, Alt+F, tab navigation, focus management)
  - SQL injection / safety (malicious SQL is handled safely)
  - Error handling (invalid SQL, failed connections, network errors)
  - Boundary conditions (long SQL queries, large result sets, Unicode data)
  - Integration flows (connect DB → write SQL → execute → see results)
  - AI/MagicChat edge cases (empty chat, long AI responses, special characters)
  - State persistence (panel sizes persist, database list persists)
  - Accessibility (ARIA labels, keyboard navigation, screen reader compatibility)
  - Performance (large result sets render without freezing)

D-02: **Test environment** — Local development only (same as Phase 9)

D-03: **Test database** — In-memory SQLite (same as Phase 9)

D-04: **Test-first approach (TDD)** — Tests should fail against current state where applicable (e.g., error handling tests should fail if error states aren't implemented)

D-05: **Playwright setup** — Same config as Phase 9 (`playwright.config.ts` already exists)

D-06: **Test file location** — `tests/e2e/` directory (same as Phase 9):
  - `tests/e2e/edge-cases.spec.ts`
  - `tests/e2e/keyboard-interactions.spec.ts`
  - `tests/e2e/sql-safety.spec.ts`
  - `tests/e2e/error-handling.spec.ts`
  - `tests/e2e/boundary-conditions.spec.ts`
  - `tests/e2e/integration-flows.spec.ts`
  - `tests/e2e/magic-chat-edge-cases.spec.ts`
  - `tests/e2e/state-persistence.spec.ts`
  - `tests/e2e/accessibility.spec.ts`
  - `tests/e2e/performance.spec.ts`

## Open Questions

- None — all categories confirmed

## Next Steps

- Run /fd-plan to create implementation plan from these decisions
