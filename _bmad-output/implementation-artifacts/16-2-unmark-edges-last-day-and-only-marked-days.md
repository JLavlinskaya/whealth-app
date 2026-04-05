# Story 16.2: Unmark edges — last day of period; only marked days in cycle (history display)

Status: review

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a developer,
I want clear behavior when the user unmarks the last day of a period or the only marked day(s) in a cycle: recalc moves last menstrual day or the cycle disappears / shows "no menstruation range" in history,
so that edge cases are defined and visible in the UI.

## Acceptance Criteria

1. **Given** the user unmarks the last day of a period
   **When** we recalc (Epic 11)
   **Then** the cycle's last menstrual day becomes the previous marked day; history and calendar update

2. **Given** the user unmarks the only marked day(s) in a cycle
   **When** we recalc and render history
   **Then** we apply a defined display rule (e.g. that cycle disappears from history or shows as cycle with no menstruation range)
   **And** the rule is implemented in the history view (Epic 13) and any dashboard copy

## Tasks / Subtasks

- [x] Task 1: Add recalc tests for unmarking the last day of a multi-day period (AC: #1)
  - [x] Subtask 1.1: Test recalcOnMarkUnmark unmark last day of 5-day period — cycleEnd/periodEnd become the previous marked day
  - [x] Subtask 1.2: Test unmark last day of first period in a two-period scenario — first cycle's cycleEnd updates; second cycle's cycleStart adjusts
  - [x] Subtask 1.3: Test deriveCyclesFromMarkedDays directly with last-day-removed arrays to lock down boundary derivation
- [x] Task 2: Add tests for unmarking all marked days in a cycle (AC: #2)
  - [x] Subtask 2.1: Test progressive unmark of all days in a multi-day period — cycle disappears from derived cycles; store is empty
  - [x] Subtask 2.2: Test unmark all days in second period of a two-period scenario — second cycle disappears; first cycle remains unchanged
  - [x] Subtask 2.3: Verify CycleHistoryModal shows "No cycle history yet" after all marked days are removed (display rule = cycle disappears)
- [x] Task 3: Add integration test combining unmark-last-day and history refresh (AC: #1, #2)
  - [x] Subtask 3.1: Full-flow integration test: 5-day period → unmark last day → verify store, derived cycles reflect new periodEnd
  - [x] Subtask 3.2: Full-flow integration test: unmark all days → verify store empty, zero cycles

## Dev Notes

- **Source:** Brainstorming 2026-02-13 (Tree 2 — Unmark day), Epic 16 Story 16.2; cycle-tracking-calendar-implementation-by-epics.md.
- **Display rule decision:** The codebase implements "**cycle disappears**" when all marked days are removed: `deriveCyclesFromMarkedDays` returns `[]`, and `CycleHistoryModal` shows "No cycle history yet" (line 121–122). This is the chosen display rule — no "cycle with no menstruation range" variant is needed.
- **Current state:** The underlying derivation and recalc logic already handle these edge cases correctly by design. `periodEnd = period[period.length - 1]` naturally updates when the last day is removed. `deriveCyclesFromMarkedDays` returns `[]` when no marked days remain. Explicit tests are missing to lock down this behavior.
- **Key modules to test against:**
  - `src/lib/cycle/recalc.ts` — `recalcOnMarkUnmark()` with unmark action
  - `src/lib/cycle/derive-cycles.ts` — `deriveCyclesFromMarkedDays()` boundary behavior
  - `src/lib/cycle/marked-days-store.ts` — store state after progressive unmarks
  - `src/components/layout/CycleHistoryModal.tsx` — empty state display (already tested in `CycleHistoryModal.test.tsx`)
- **Tree 2 — Unmark day rule (brainstorming):** Remove that day only; one period with a gap (no split); recalc; UI refresh.
- **Gap rules on unmark:** Unmark does NOT trigger gap auto-fill (only mark does). Unmark creates "one period with a gap" if in the middle. This is implemented in `recalc.ts` lines 117–119 (gap auto-fill only runs on `action === "mark"`).

### Architecture compliance

- All logic is client-only; no API calls.
- Reuse `recalcOnMarkUnmark` from `src/lib/cycle/recalc.ts` with mock or real store.
- Tests in `src/lib/cycle/` using Vitest (`describe/it/expect`).
- Follow existing patterns from `recalc.test.ts` (`vi.fn()` mock store) and `single-day-period.integration.test.ts` (`vi.stubGlobal("localStorage", ...)` for real store).

### File structure requirements

| Purpose | Path |
|---------|------|
| Recalc unit tests (existing) | `src/lib/cycle/recalc.test.ts` |
| Derive cycles unit tests (existing) | `src/lib/cycle/derive-cycles.test.ts` |
| Integration test (new) | `src/lib/cycle/unmark-edges.integration.test.ts` |
| History modal component | `src/components/layout/CycleHistoryModal.tsx` |
| History modal tests (existing) | `src/components/layout/CycleHistoryModal.test.tsx` |

### Testing requirements

- Add recalc unit tests to `recalc.test.ts` for unmark-last-day scenarios.
- Add derive-cycles unit tests to `derive-cycles.test.ts` for explicit boundary verification.
- Create new `unmark-edges.integration.test.ts` for full-flow integration tests with real localStorage mock.
- Verify existing `CycleHistoryModal.test.tsx` empty-state test covers the "all days removed" scenario (it does — line 47–56).

### Previous story intelligence (16.1)

- Story 16.1 added 8 tests (2 in `recalc.test.ts`, 6 in `single-day-period.integration.test.ts`) for single-day period behavior.
- Test patterns: `vi.fn()` mock store for recalc unit tests; `vi.stubGlobal("localStorage", ...)` for integration tests.
- Full regression suite: 306/306 tests at completion of 16.1.
- Story 16.1 confirmed that `deriveCyclesFromMarkedDays` returns one cycle for a single day and `recalcOnMarkUnmark` unmark of a single day produces empty store and zero cycles.
- `single-day-period.integration.test.ts` provides a pattern for the integration test file in this story.

### References

- [Source: _bmad-output/planning-artifacts/epics.md - Epic 16, Story 16.2]
- [Source: _bmad-output/brainstorming/brainstorming-session-2026-02-13.md - Tree 2: Unmark day]
- [Source: _bmad-output/implementation-artifacts/cycle-tracking-calendar-implementation-by-epics.md - Epic 16]
- [Source: _bmad-output/implementation-artifacts/16-1-single-day-period-no-prompt-persist-one-marked-day.md - Previous story]
- [Source: src/lib/cycle/recalc.ts - recalcOnMarkUnmark, lines 100–128]
- [Source: src/lib/cycle/derive-cycles.ts - deriveCyclesFromMarkedDays, lines 73–100]
- [Source: src/components/layout/CycleHistoryModal.tsx - empty state, lines 121–122]

## Dev Agent Record

### Agent Model Used

gpt-5.2

### Debug Log References

- `npm run test:run`

### Completion Notes List

- Added regression tests covering unmark-last-day and unmark-all-days edge cases.
- No production code changes required — behavior existed; tests lock it down.

### File List

- `src/lib/cycle/recalc.test.ts` (modified)
- `src/lib/cycle/derive-cycles.test.ts` (modified)
- `src/lib/cycle/unmark-edges.integration.test.ts` (new)
- `_bmad-output/implementation-artifacts/16-2-unmark-edges-last-day-and-only-marked-days.md` (updated)
