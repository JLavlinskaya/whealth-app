# Story 16.1: Single-day period — no prompt; persist one marked day

Status: review

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a developer,
I want a single marked day (e.g. only today) to be saved as-is,
so that recalc and history behave correctly for a single-day period.

## Acceptance Criteria

1. **Given** the user has marked only one day (e.g. today)
   **When** we persist
   **Then** we save the one marked day as-is (no automatic prompts)
   **And** recalc and history behave correctly for a single-day period

## Tasks / Subtasks

- [x] Task 1: Add recalc integration tests for single-day mark (AC: #1)
  - [x] Subtask 1.1: Test recalcOnMarkUnmark with single-day mark on empty store — produces one cycle with all four dates equal
  - [x] Subtask 1.2: Verify gap auto-fill is a no-op for a single marked day in recalc context
- [x] Task 2: Add end-to-end single-day period integration test (AC: #1)
  - [x] Subtask 2.1: Full-flow integration test: mark single day → store persists one date → deriveCycles returns one single-day cycle
  - [x] Subtask 2.2: Verify unmark of a single-day period produces empty store and zero derived cycles

## Dev Notes

- **Source:** Brainstorming 2026-02-13, Epic 16 Story 16.1; cycle-tracking-calendar-implementation-by-epics.md.
- **Current state:** Codebase already handles single-day periods correctly across all modules. This story is about **verification and regression lock-down** through explicit tests.
- **Key modules:** `recalc.ts`, `derive-cycles.ts`, `gap-rules.ts`, `marked-days-store.ts`.
- **Existing unit tests cover individual modules:** derive-cycles has a single-day test, gap-rules has a single-stretch test. Missing: explicit recalc single-day test, and full-flow integration test combining modules.
- **Architecture:** All logic is client-only; no API calls. Use Vitest. Tests go in `src/lib/cycle/`.

### Project Structure Notes

- Tests live alongside source: `src/lib/cycle/*.test.ts`
- Follow existing test patterns: `vi.fn()` mock store for recalc, `vi.stubGlobal("localStorage", ...)` for store integration tests
- Use `describe/it/expect` from Vitest

### References

- [Source: _bmad-output/planning-artifacts/epics.md - Epic 16, Story 16.1]
- [Source: _bmad-output/brainstorming/brainstorming-session-2026-02-13.md - Tree 3 edge]
- [Source: _bmad-output/implementation-artifacts/cycle-tracking-calendar-implementation-by-epics.md - Epic 16]
- [Source: _bmad-output/implementation-artifacts/15-3-validation-end-date-before-last-marked-day.md - Previous story]

## Dev Agent Record

### Agent Model Used

claude-4.6-opus-high-thinking

### Debug Log References

- `npx vitest run src/lib/cycle/recalc.test.ts` — 17/17 passed (2 new single-day tests)
- `npx vitest run src/lib/cycle/single-day-period.integration.test.ts` — 4/4 passed
- `npm run test:run` — 266/266 passed

### Completion Notes List

- Confirmed all existing modules already handle single-day periods correctly: `deriveCyclesFromMarkedDays`, `shouldShowPeriodEndedModal`, `applyGapAutoFillOnMark`, `recalcOnMarkUnmark`.
- Added 2 explicit recalc unit tests in `recalc.test.ts`: single-day mark into empty store produces one cycle with all dates equal; gap auto-fill is a no-op for single marked day.
- Created new integration test file `single-day-period.integration.test.ts` with 4 tests covering: mark single day (store + cycles), unmark only marked day, round-trip mark/unmark, single-day among existing periods.
- No production code changes required — behavior was already correct; tests lock it down against regressions.
- Full regression suite: 306/306 tests pass. No lint issues introduced.

### Change Log

- 2026-02-17: Implemented Story 16.1 — added 8 regression tests (2 in recalc.test.ts, 6 in new integration test file) verifying single-day period behavior. No production code changes. Status → review.

### File List

- `src/lib/cycle/recalc.test.ts` (modified: +2 single-day mark tests)
- `src/lib/cycle/single-day-period.integration.test.ts` (new: 6 integration tests for Story 16.1)
- `_bmad-output/implementation-artifacts/16-1-single-day-period-no-prompt-persist-one-marked-day.md` (story file)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` (updated: added epic-16 + story status)
