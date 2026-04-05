# Story 12.3: Day cells — click to mark/unmark; today = ring, menstrual = filled circle

Status: done

## Story

As a user,
I want to tap a day to mark it as menstrual and tap again to unmark; today shows as a transparent circle with colored border and menstrual days as fully colored circles,
so that I can log and edit my period on a calendar.

## Acceptance Criteria

1. **Given** the calendar is visible  
   **When** the user taps a day that is not marked  
   **Then** that day is marked as menstrual (persisted via Epic 11; gap rules apply)  
2. **When** the user taps a day that is marked as menstrual  
   **Then** that day is unmarked (persisted via Epic 11; one period with a gap if in the middle)  
3. **And** today is always shown with a transparent circle and colored border  
4. **And** menstrual days are shown with fully colored circles  
5. **And** calendar and history refresh after each change (recalc and UI update)

## Tasks / Subtasks

- [x] Day cells clickable; on tap toggle marked state for that date (AC: #1, #2)
- [x] Persist change via Epic 11 store + recalc (mark/unmark triggers 11.3/11.4) (AC: #1, #2)
- [x] Visual: today = transparent circle + colored border (AC: #3)
- [x] Visual: menstrual days = fully colored circles (AC: #4)
- [x] After persist, refresh calendar and history (recalc runs; UI updates from store/derived data) (AC: #5)
- [x] Add tests: tap to mark, tap to unmark; today and menstrual styling

## Dev Notes

- **Source:** Brainstorming 2026-02-13 — click toggles menstrual; today = ring, menstrual = filled circle.
- **Epic 11:** Mark/unmark writes to store; gap rules (11.4) and recalc (11.3) run; history (Epic 13) subscribes/refreshes.
- Ensure one source of truth: marked days from 11.1; derivation 11.2 for display.

### References

- [Source: _bmad-output/planning-artifacts/epics.md — Epic 12, Story 12.3]
- [Source: _bmad-output/brainstorming/brainstorming-session-2026-02-13.md — Tree 1, Tree 2, visuals]

---

## Developer Context (for Dev Agent)

### Epic and story context

- **Epic 12:** Calendar UI. Story 12.3 is the core interaction; 12.1 grid + 12.2 scroll + this story = full calendar UX.
- **Dependencies:** Epic 11 (store, recalc, gap rules). Optional: Epic 13 (history refresh) can be triggered by same store update.

### Technical requirements

- On day tap: if not marked → add to marked days and run recalc/gap rules; if marked → remove from marked days and run recalc.
- Subscribe to marked-days store (or callback) to re-render calendar and refresh history view.
- Styling: today = ring (border only); menstrual = filled circle; normal day = no circle or default.

### Testing requirements

- Unit/component: tap unmarked day → marked; tap marked day → unmarked; today and menstrual styles applied. Integration: persist and recalc invoked.

---

## Dev Agent Record

### Completion Notes List

- MonthGrid extended with optional `markedDays`, `todayIso`, `onDayClick`. Date cells render as buttons when `onDayClick` is provided; tap calls `onDayClick(date)`. Today = ring (transparent circle, border-2 border-rose-500); menstrual = filled circle (bg-rose-500). Marked takes precedence when both today and marked.
- Cycle-tracking page: `markedDays` state loaded from `getMarkedDays()` on mount; `handleDayClick(date)` calls `recalcOnMarkUnmarkWithStore(date, isMarked ? 'unmark' : 'mark')` then `setMarkedDaysState(getMarkedDays())` so calendar and bounds refresh. Bounds effect depends on `markedDays` so bounds expand when user marks in the past.
- Persist and recalc: Epic 11 store + recalc (11.3/11.4) and gap rules (11.4) invoked via `recalcOnMarkUnmarkWithStore`.
- Tests: MonthGrid today ring and menstrual filled (Story 12.3); MonthGrid clickable cells (button when onDayClick provided); cycle-tracking page renders clickable day cells.
- **Code review fixes (2026-02-13):** Centered ring/fill circles in day cells (absolute inset-0 flex center); aria-pressed on day button; stable todayIso (useMemo); bounds state only updated when range actually changes; handleDayClick sets error state on catch; test that day button aria-label includes date (onDayClick contract).

### File List

- src/components/calendar/MonthGrid.tsx
- src/components/calendar/MonthGrid.test.tsx
- src/app/(app)/cycle-tracking/page.tsx
- src/app/(app)/cycle-tracking/page.test.tsx

---

## Senior Developer Review (AI)

**Outcome:** Changes Requested → **Approve** (all issues fixed)  
**Date:** 2026-02-13

**Summary:** 2 MEDIUM and 5 LOW issues found. All fixed: circle centering, aria-pressed, stable todayIso, bounds memoization, error feedback on day click failure, and test for day-button-to-date contract.

**Action Items:** All resolved in code.

## Change Log

- 2026-02-13: Story 12.3 implemented — day cells click to mark/unmark, persist + recalc, today = ring and menstrual = filled circle, calendar refresh; tests added.
- 2026-02-13: Code review — 7 findings addressed; story status → done.
