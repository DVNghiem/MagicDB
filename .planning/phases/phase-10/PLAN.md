# Plan: Phase 10 — Add more Playwright test cases

**Phase:** 10
**Created:** 2026-05-11T14:58:00Z
**Status:** confirmed

## Wave Structure

```
Wave 1 (Write tests 1-5)  →  Wave 2 (Write tests 6-10)  →  Wave 3 (Run & verify)
[5 parallel tasks]                 [5 parallel tasks]                [sequential]
```

## Tasks

### Wave 1 — Spec files 1–5 (parallel, independent)
| # | Task | D-XX | Files | Status |
|---|------|------|-------|--------|
| 1.1 | `tests/e2e/edge-cases.spec.ts` — empty states, error states, loading states | D-01, D-03 | `tests/e2e/edge-cases.spec.ts` | pending |
| 1.2 | `tests/e2e/keyboard-interactions.spec.ts` — Ctrl+N, Ctrl+Enter, Alt+F, tab navigation, focus | D-01, D-03 | `tests/e2e/keyboard-interactions.spec.ts` | pending |
| 1.3 | `tests/e2e/sql-safety.spec.ts` — SQL injection, malicious queries | D-01, D-03 | `tests/e2e/sql-safety.spec.ts` | pending |
| 1.4 | `tests/e2e/error-handling.spec.ts` — invalid SQL, failed connections, network errors | D-01, D-03, D-04 | `tests/e2e/error-handling.spec.ts` | pending |
| 1.5 | `tests/e2e/boundary-conditions.spec.ts` — long SQL queries, large result sets, Unicode data | D-01, D-03 | `tests/e2e/boundary-conditions.spec.ts` | pending |

### Wave 2 — Spec files 6–10 (parallel, independent)
| # | Task | D-XX | Files | Status |
|---|------|------|-------|--------|
| 2.1 | `tests/e2e/integration-flows.spec.ts` — full user journeys (connect → write → execute → results) | D-01, D-03 | `tests/e2e/integration-flows.spec.ts` | pending |
| 2.2 | `tests/e2e/magic-chat-edge-cases.spec.ts` — empty chat, long AI responses, special characters | D-01, D-03 | `tests/e2e/magic-chat-edge-cases.spec.ts` | pending |
| 2.3 | `tests/e2e/state-persistence.spec.ts` — panel sizes persist, database list persists | D-01, D-03 | `tests/e2e/state-persistence.spec.ts` | pending |
| 2.4 | `tests/e2e/accessibility.spec.ts` — ARIA labels, keyboard navigation, screen reader compatibility | D-01, D-03 | `tests/e2e/accessibility.spec.ts` | pending |
| 2.5 | `tests/e2e/performance.spec.ts` — large result sets render without freezing | D-01, D-03 | `tests/e2e/performance.spec.ts` | pending |

### Wave 3 — Run & Verify
| # | Task | D-XX | Status |
|---|------|------|--------|
| 3.1 | Run `npx playwright test` — all new specs execute | D-02, D-05 | pending |
| 3.2 | Count total tests (Phase 9: 45 + Phase 10: ~40+ = ~85+) | D-01 | pending |
| 3.3 | Verify TDD: error-handling tests fail where applicable | D-04 | pending |

## D-XX Decision Tracing

| Decision | Traced To |
|----------|-----------|
| D-01: All 10 categories | Tasks 1.1–2.5 |
| D-02: Local dev only | Task 3.1 (existing playwright.config.ts) |
| D-03: In-memory SQLite | All Wave 1–2 specs |
| D-04: TDD (tests fail against current state) | Tasks 1.4, 3.3 |
| D-05: Existing Playwright config | Task 3.1 (no new config needed) |
| D-06: `tests/e2e/` directory | All Wave 1–2 specs |

## File Dependencies

```
Wave 1 → Wave 2 → Wave 3
  All Wave 1/2 specs are independent (parallel execution)
  Wave 3 must run after all specs are written
```

## Verification Criteria

- [ ] All 10 spec files exist in `tests/e2e/`
- [ ] `npx playwright test --list` shows all new tests discovered
- [ ] `npx playwright test` runs without errors (tests may pass or fail based on app state)
- [ ] Error-handling tests (1.4) demonstrate TDD: fail against current state where error handling is missing
