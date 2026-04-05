# Story 15.3: Validation - end date before last marked day

Status: deprecated

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

> **Deprecated / removed (2026-02-17):** The app must **not** show any automatic “Has your period ended?” prompts. Users adjust their period manually by marking/unmarking days.  
> This story is kept only as a historical artifact; do not reintroduce its behavior.

## Story

As a developer,
I want to treat an end date that is before the last marked day as invalid or cap it to the last marked day,
so that we never create inconsistent ranges.

## Acceptance Criteria

1. **Given** the user has entered an end date in the period-ended modal  
   **When** we apply the change  
   **Then** if the end date is before the last marked day of that streak, we treat it as invalid or cap to the last marked day (implementation choice)  
   **And** we do not persist an end date that would shorten the streak to before the first marked day in an invalid way

## Tasks / Subtasks

- [x] Validate modal end date against current streak boundaries before persistence (AC: #1)
- [x] Enforce chosen behavior for invalid input (`endDate < lastMarked`): cap or reject (AC: #1)
- [x] Ensure range persistence never produces inconsistent/negative range semantics (AC: #1)
- [x] Add/update tests for: before last marked, equal last marked, after last marked (AC: #1)
- [x] Update story 15.2 references/notes if implementation detail changed (AC: #1)

## Dev Notes

- **Source:** Brainstorming 2026-02-13 (Tree 3 edge) and Epic 15 Story 15.3.
- **Current state from Story 15.2:** `resolvePeriodEndDate()` in `src/lib/cycle/period-ended-modal.ts` already caps `endDateInput < lastMarked` to `lastMarked`.
- **Scope intent:** This story should formalize and verify validation behavior rather than reinvent modal logic.
- **Preferred implementation choice:** Keep **cap-to-last-marked** behavior for continuity with 15.2, unless product decides explicit validation error UX is required.

### References

- [Source: _bmad-output/planning-artifacts/epics.md - Epic 15, Story 15.3]
- [Source: _bmad-output/brainstorming/brainstorming-session-2026-02-13.md - Tree 3 edge]
- [Source: _bmad-output/implementation-artifacts/15-2-modal-ui-has-your-period-ended.md]

---

## Developer Context (for Dev Agent)

### Epic and story context

- **Epic 15:** "Has your period ended?" modal series.
- **15.1:** trigger logic complete.
- **15.2:** modal UI/actions complete and currently using cap behavior.
- **15.3 goal:** lock validation behavior with explicit tests and guardrails.

### Technical requirements

- Validate against **current streak** (last consecutive block from `groupIntoStreaks`).
- Use `resolvePeriodEndDate()` in `src/lib/cycle/period-ended-modal.ts` as single source of truth for cap behavior.
- If product keeps cap behavior:
  - `endDateInput < lastMarked` -> persist using `lastMarked`
  - `endDateInput >= lastMarked` -> persist using provided date
  - invalid/missing date -> use `todayISO()`
- Ensure no path persists a range that semantically shortens before streak start.

### Architecture compliance

- Client-only logic; no API calls.
- Reuse existing utilities in `src/lib/cycle/period-ended-modal.ts` and `src/lib/cycle/date.ts`.
- Avoid duplicating validation logic across component and tests.

### File structure requirements

| Purpose | Path |
|--------|------|
| Validation helper (existing) | `src/lib/cycle/period-ended-modal.ts` |
| Helper tests | `src/lib/cycle/period-ended-modal.test.ts` |
| Modal implementation | `src/components/cycle/PeriodEndedModal.tsx` |
| Modal tests | `src/components/cycle/PeriodEndedModal.test.tsx` |

### Testing requirements

- Add or update tests to explicitly assert:
  - `end < lastMarked` is capped to `lastMarked`
  - `end == lastMarked` accepted unchanged
  - `end > lastMarked` accepted unchanged
  - invalid/missing end date defaults to today
- Keep tests behavior-focused (not source-string only) where feasible under current test environment.

### Previous story intelligence (15.2)

- Modal submit path now marks through recalc API (`recalcOnMarkUnmarkWithStore`) and derives range from helper module.
- Validation currently happens in `resolvePeriodEndDate()`.
- 15.3 should prevent regressions by tightening tests and documenting expected behavior in story records.

---

## Dev Agent Record

### Agent Model Used

gpt-5.3-codex

### Debug Log References

- `npm run test:run -- src/lib/cycle/period-ended-modal.test.ts`
- `npm run test:run`
- `npm run lint` (fails on pre-existing unrelated lint issues outside Story 15.3 scope)

### Completion Notes List

- Confirmed Story 15.2 cap behavior remains the single validation source via `resolvePeriodEndDate()` in `src/lib/cycle/period-ended-modal.ts`.
- Added explicit regression tests for `endDate == lastMarked` and `endDate > lastMarked`.
- Added explicit range test proving we never shorten persisted range when `endDateInput < lastMarked` (caps to `lastMarked`).
- Verified invalid/missing end date default-to-today behavior remains covered.
- No implementation detail changed in 15.2 modal flow; references remain valid.
- Full regression suite passes (`289/289` tests). Lint reports pre-existing unrelated issues in dashboard/drawer files.

#### Code Review Fixes (2026-02-17)

- **HIGH #1 fixed:** Added `isValidDateString(lastMarked)` guard in `resolvePeriodEndDate` — skips lower-bound cap when `lastMarked` is garbage, preventing silent logic bomb for future callers.
- **MEDIUM #2 fixed:** Added upper-bound cap to today in `resolvePeriodEndDate` (future dates > today are capped), and added `max={todayISO()}` on `<input type="date">` in `PeriodEndedModal.tsx` for defense-in-depth.
- **MEDIUM #3 fixed:** Added 5 new `getCurrentStreak` edge-case tests (single-day, duplicates, unsorted, invalid, empty).
- **MEDIUM #4 fixed:** Added single-day streak + cap integration test for `getPeriodEndedMarkRange`.
- **LOW #5 fixed:** Restructured test file with nested `describe` blocks per function.
- **LOW #6 fixed:** Expanded `resolvePeriodEndDate` JSDoc documenting all resolution steps and invalid-`lastMarked` behavior.
- Full regression suite passes after fixes: 298/298 tests (9 net new). No new lint issues.

### File List

- `src/lib/cycle/period-ended-modal.ts` (modified: `resolvePeriodEndDate` hardened + JSDoc)
- `src/lib/cycle/period-ended-modal.test.ts` (rewritten: 18 tests with nested describes)
- `src/components/cycle/PeriodEndedModal.tsx` (modified: added `todayISO` import + `max` attr)
- `_bmad-output/implementation-artifacts/15-3-validation-end-date-before-last-marked-day.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`

### Change Log

- 2026-02-17: Completed Story 15.3 by formalizing cap-to-last-marked validation behavior with explicit edge-case tests and moving story to review.
- 2026-02-17: Code review — fixed 1 High, 3 Medium, 2 Low issues. Hardened `resolvePeriodEndDate`, added future-date cap, expanded test suite to 18 tests, restructured test file. Status → done.

---

## Senior Developer Review (AI)

**Review Date:** 2026-02-17
**Review Outcome:** Approve (after fixes applied)

### Action Items

- [x] [HIGH] Guard `resolvePeriodEndDate` against invalid `lastMarked` parameter
- [x] [MEDIUM] Add upper-bound validation — cap future end dates to today + add `max` on input
- [x] [MEDIUM] Add `getCurrentStreak` edge-case tests (single-day, duplicates, unsorted, invalid)
- [x] [MEDIUM] Add single-day streak + cap integration test for `getPeriodEndedMarkRange`
- [x] [LOW] Group 15.3 tests under nested `describe` blocks
- [x] [LOW] Expand `resolvePeriodEndDate` JSDoc for invalid-`lastMarked` behavior
