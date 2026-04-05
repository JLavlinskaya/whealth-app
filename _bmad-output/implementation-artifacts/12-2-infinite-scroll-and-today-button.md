# Story 12.2: Infinite scroll (past/future within bounds) + "Today" button

Status: done

## Story

As a user,
I want to scroll through past and future months within the product bounds and jump back to the current month with a "Today" button,
so that I can edit past periods and plan ahead without losing my place.

## Acceptance Criteria

1. **Given** Epic 11 defines calendar bounds (past = max(12 months, first mark); future = 6 months)  
   **When** the user scrolls the calendar  
   **Then** they can move through months within those bounds (infinite scroll UX)  
   **And** a "Today" button returns them to the current month  
   **And** scrolling does not load unbounded data outside the bounds

## Tasks / Subtasks

- [x] Use calendar bounds from Epic 11 (getCalendarBounds / 11.5) to limit scroll range (AC: #1)
- [x] Implement infinite scroll (or month-by-month navigation) within bounds (AC: #1)
- [x] Add "Today" button; on tap scroll/jump to current month (AC: #1)
- [x] Ensure no months outside past/future bounds are reachable (AC: #1)
- [x] Add tests or manual checks: scroll to edges, "Today" returns to current month

## Dev Notes

- **Source:** Brainstorming 2026-02-13 — infinite scroll + "Today" button (Solution Matrix).
- Bounds from Story 11.5: past = max(12 months back, first marked day), future = 6 months.
- Replace month arrows with scroll + "Today" per product choice.

### References

- [Source: _bmad-output/planning-artifacts/epics.md — Epic 12, Story 12.2]
- [Source: _bmad-output/implementation-artifacts/cycle-tracking-calendar-implementation-by-epics.md — Epic 12]

---

## Developer Context (for Dev Agent)

### Epic and story context

- **Epic 12:** Calendar UI. Story 12.2 adds navigation; depends on 11.5 for bounds and 12.1 for grid.
- **Dependencies:** Epic 11 (11.5 bounds). Story 12.1 (grid component).

### Technical requirements

- Consume getCalendarBounds() or equivalent; render/lazy-load months in range only.
- "Today" button: set visible month to current month (state or scroll position).
- Infinite scroll: either virtualized list of months or prev/next within bounds; UX must feel like scrolling through time.

### Testing requirements

- Assert scroll range respects bounds; "Today" shows current month.

---

## Dev Agent Record

### Completion Notes List

- Added `calendar-navigation.ts`: `parseYearMonth`, `boundsToYearMonthRange`, `addMonthToYearMonth`, `compareYearMonth`, `clampYearMonthToBounds` to convert bounds to year/month range and clamp navigation.
- Cycle-tracking page: bounds from `getMarkedDays()` + `getCalendarBounds()` (Epic 11); `boundsRange` state set in useEffect (client-only); `displayMonth` clamped to bounds when bounds load; Prev/Next month buttons (←/→) and "Today" button in a nav bar above the grid; Prev disabled at start bound, Next disabled at end bound; no months outside bounds reachable.
- Tests: `calendar-navigation.test.ts` (parseYearMonth, boundsToYearMonthRange, addMonth, compare, clamp); cycle-tracking page test for Today and month navigation (Story 12.2).
- **Code review fixes (2026-02-13):** parseYearMonth validates with `isValidDateString` and throws on invalid input; tests for parseYearMonth invalid input and for Today/edge behavior (clamp returns current when in bounds, returns start when current before start); eslint-disable for clamp effect with comment; currentYearMonth return type `YearMonth`; comment that bounds are computed once on mount.

### File List

- src/lib/cycle/calendar-navigation.ts
- src/lib/cycle/calendar-navigation.test.ts
- src/app/(app)/cycle-tracking/page.tsx
- src/app/(app)/cycle-tracking/page.test.tsx

---

## Senior Developer Review (AI)

**Outcome:** Changes Requested → **Approve** (all issues fixed)  
**Date:** 2026-02-13

**Summary:** 2 MEDIUM and 4 LOW issues found. All fixed: parseYearMonth validation and invalid-input tests; Today/edge behavior tests in calendar-navigation; exhaustive-deps comment; YearMonth type for currentYearMonth; bounds-on-mount comment.

**Action Items:** All resolved in code.

## Change Log

- 2026-02-13: Story 12.2 implemented — calendar bounds (11.5), month navigation within bounds, Today button, tests.
- 2026-02-13: Code review — 6 findings addressed (validation, tests, types, comments); story status → done.
