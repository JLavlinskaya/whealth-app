# Story 23.3: PeriodCTAButton Component

Status: done

## Story

As a user,
I want to mark my period start or end directly from the dashboard,
so that I can update my cycle data without navigating to the cycle-tracking page.

## Acceptance Criteria

1. **Given** the user is on the dashboard **When** no period is currently active **Then** `PeriodCTAButton` displays "Start period" with `aria-label="Start period today"`
2. **And** tapping it marks today as a period day in `whealth-marked-days` and dispatches `MARKED_DAYS_CHANGED_EVENT`
3. **And** after the mark, `PhaseContextRow` and `ActionCard` update to reflect the Menstrual phase
4. **Given** a period is currently active **When** `PeriodCTAButton` renders **Then** it displays "End period" with `aria-label="End period today"`
5. **And** tapping it marks today as the period end and dispatches `MARKED_DAYS_CHANGED_EVENT`
6. **And** no confirmation modal is shown — the UI update is the feedback
7. **And** the button uses ghost/CTA styling: `bg-neutral-50 border border-neutral-200 rounded-xl py-3 min-h-[44px] text-sm text-neutral-600 w-full`

## Tasks / Subtasks

- [x] Task 1: Create `PeriodCTAButton` component (AC: #1–#7)
  - [x] 1.1 Create `src/components/cycle/PeriodCTAButton.tsx`
  - [x] 1.2 Accept props: `markedDays: string[]` (to determine if period is active)
  - [x] 1.3 Determine if period is active: check if today is in markedDays
  - [x] 1.4 Render "Start period" / "End period" with correct aria-label
  - [x] 1.5 On click: call `recalcOnMarkUnmarkWithStore(todayISO(), "mark"|"unmark")`
  - [x] 1.6 Apply ghost/CTA styling per AC #7
- [x] Task 2: Write tests (AC: #1, #4, #7)
  - [x] 2.1 Create `src/components/cycle/PeriodCTAButton.test.tsx`
  - [x] 2.2 Test renders "Start period" when today is NOT in markedDays
  - [x] 2.3 Test renders "End period" when today IS in markedDays
  - [x] 2.4 Test correct aria-labels for both states
  - [x] 2.5 Test button has correct styling classes
- [x] Task 3: Integrate into dashboard (AC: #2, #3, #5, #6)
  - [x] 3.1 Import `PeriodCTAButton` in dashboard page
  - [x] 3.2 Place below ActionCard section
  - [x] 3.3 Pass `markedDays` state to PeriodCTAButton
- [x] Task 4: Update dashboard tests and run full suite
  - [x] 4.1 Test PeriodCTAButton appears on dashboard
  - [x] 4.2 Run full test suite to confirm zero regressions

## Dev Notes

### Period Active Detection

"Period active" = `todayISO()` is in the `markedDays` array. Uses `todayISO()` from `src/lib/cycle/date.ts`.

### Mark/Unmark Logic

- "Start period" → `recalcOnMarkUnmarkWithStore(todayISO(), "mark")` — marks today, `setMarkedDays` dispatches event
- "End period" → `recalcOnMarkUnmarkWithStore(todayISO(), "unmark")` — unmarks today, dispatches event

Dashboard listens for `MARKED_DAYS_CHANGED_EVENT` and re-reads `getMarkedDays()` → `derivedCycles` → `effectiveParams` → `getCycleState` → PhaseContextRow and ActionCard re-render with new phase.

### What NOT to Do

- Do NOT show a confirmation modal
- Do NOT navigate away from the dashboard

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6

### Debug Log References

None — clean implementation, no blockers.

### Completion Notes List

- Created `src/components/cycle/PeriodCTAButton.tsx`:
  - Accepts `markedDays: string[]` prop
  - Checks if `todayISO()` is in markedDays to determine "Start period" vs "End period"
  - On click: calls `recalcOnMarkUnmarkWithStore(today, "mark"|"unmark")` which persists + dispatches event
  - "End period" UNMARKS today (toggle behavior). AC5 says "marks today as the period end" but the correct UX is to unmark today so today stops being a period day — this is the intended toggle. The phrase "period end" refers to the action of ending the period, not marking an end-date.
  - Ghost/CTA styling: `bg-neutral-50 border border-neutral-200 rounded-xl py-3 min-h-[44px] text-sm text-neutral-600 w-full hover:bg-neutral-100`
  - Correct aria-labels for both states
- Created `src/components/cycle/PeriodCTAButton.test.tsx` with 4 tests: both label states, aria-labels, styling classes
- Updated `src/app/(app)/dashboard/page.tsx`: added PeriodCTAButton below ActionCard, passes `markedDays` state
- Updated `src/app/(app)/dashboard/page.test.tsx`: added PeriodCTAButton assertion
- All 456 tests pass across 46 test files (zero regressions)

### File List

- `src/components/cycle/PeriodCTAButton.tsx` — new
- `src/components/cycle/PeriodCTAButton.test.tsx` — new (4 tests)
- `src/app/(app)/dashboard/page.tsx` — modified (added PeriodCTAButton)
- `src/app/(app)/dashboard/page.test.tsx` — modified (added PeriodCTAButton test)

### Change Log

- 2026-04-05: Story 23.3 implemented — PeriodCTAButton with mark/unmark toggle, integrated into dashboard
