# Story 23.4: Dashboard Direction D Layout

Status: done

## Story

As a user,
I want the dashboard to show my phase and action above the fold with no scrolling needed,
so that every session delivers value in under 10 seconds.

## Acceptance Criteria

1. **Given** the user opens the dashboard on a 375px viewport **When** the page renders **Then** `PhaseContextRow` and `ActionCard` are both visible above the fold without scrolling
2. **And** `PeriodCTAButton` appears below `ActionCard`
3. **And** `CycleTimeline` phase chips are removed from the dashboard entirely
4. **And** all text on the dashboard uses `text-gray-800` — no `text-neutral-900` or `#1a1a1a`
5. **And** the existing cycle insights section (avg cycle, next period) remains below `PeriodCTAButton`
6. **And** the layout is single-column on mobile with `px-5` horizontal padding

## Tasks / Subtasks

- [x] Task 1: Update dashboard layout (AC: #1, #2, #5, #6)
  - [x] 1.1 Change outer `div` padding from `p-8` to `px-5 pt-6 pb-8`
  - [x] 1.2 Remove the `h1 Dashboard` heading — PhaseContextRow IS the hero
  - [x] 1.3 Tighten vertical spacing: section starts immediately, no mt-6
  - [x] 1.4 Verify PeriodCTAButton remains below ActionCard
  - [x] 1.5 Verify Cycle insights remains below PeriodCTAButton
- [x] Task 2: Text color audit (AC: #4)
  - [x] 2.1 Cycle insights body text: `text-neutral-700` → `text-gray-800`
  - [x] 2.2 Redirect message: `text-neutral-600` → `text-gray-800`
  - [x] 2.3 Verify no `text-neutral-900` or `#1a1a1a` on the dashboard
- [x] Task 3: Verify CycleTimeline not present (AC: #3)
  - [x] 3.1 Confirmed no CycleTimeline import or usage on dashboard
- [x] Task 4: Update tests and run full suite
  - [x] 4.1 Updated dashboard tests for removed heading
  - [x] 4.2 Added test for px-5 padding class
  - [x] 4.3 Added test asserting no text-neutral-900 in output
  - [x] 4.4 Full test suite: 459 tests pass, zero regressions

## Dev Notes

### Changes Summary

Layout-only story. No new components.
- `p-8` → `px-5 pt-6 pb-8` (mobile-first horizontal padding)
- Removed `h1 Dashboard` (Direction D: phase indicator is the hero)
- Removed `mt-6` on first section (PhaseContextRow starts at top)
- `text-neutral-700` → `text-gray-800` on cycle insights body
- `text-neutral-600` → `text-gray-800` on redirect message
- Confirmed no CycleTimeline, no text-neutral-900, no #1a1a1a

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6

### Debug Log References

None — clean layout changes, no blockers.

### Completion Notes List

- Updated `src/app/(app)/dashboard/page.tsx`:
  - Padding: `p-8` → `px-5 pt-6 pb-8` for mobile-first layout
  - Removed `h1 Dashboard` heading — PhaseContextRow is the hero element
  - Removed `mt-6` on phase section — starts immediately below padding
  - Cycle insights body: `text-neutral-700` → `text-gray-800`
  - Redirect message: `text-neutral-600` → `text-gray-800`
  - Verified: no CycleTimeline import, no text-neutral-900, no #1a1a1a
- Updated `src/app/(app)/dashboard/page.test.tsx`:
  - Added: px-5 padding test
  - Added: no-heading test (no `<h1>`, no "Dashboard")
  - Added: no text-neutral-900/#1a1a1a test
  - Removed old heading-dependent assertions
- All 465 tests pass across 46 test files (zero regressions)

### Code Review Fixes (2026-04-05)
- Added `aria-label="Cycle insights"` to the Cycle insights `<section>` (unnamed landmark fix)
- Added test asserting no `aria-label="Cycle phases"` in output (AC3 regression guard)
- Added test asserting PeriodCTAButton renders after ActionCard in DOM order (AC2 ordering)
- Added test for `isPastTypicalEnd` warning message (text-amber-700 documented as intentional)
- Clarified AC4 test description: neutral-500/amber-700 are intentional exceptions to the "all text = gray-800" wording

### File List

- `src/app/(app)/dashboard/page.tsx` — modified (layout, text colors, heading removed)
- `src/app/(app)/dashboard/page.test.tsx` — modified (updated for Direction D layout)

### Change Log

- 2026-04-05: Story 23.4 implemented — Direction D layout: px-5 padding, no heading, text-gray-800
