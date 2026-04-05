# Story 12.4: Month-in-view indicator (optional)

Status: done

## Story

As a user,
I want to see which month I am viewing while scrolling,
so that I don't lose context (e.g. sticky month label or similar).

## Acceptance Criteria

1. **Given** the user has scrolled away from the current month  
   **When** they view the calendar  
   **Then** the visible month is indicated (e.g. sticky header or label)  
   **And** the implementation is optional UX polish per product

## Tasks / Subtasks

- [x] Add month indicator (e.g. "February 2026") that reflects the currently visible month (AC: #1)
- [x] Prefer sticky header or fixed label so it stays visible while scrolling (AC: #1)
- [x] Treat as optional: can be minimal or deferred if scope is tight (AC: #2)

## Dev Notes

- **Source:** Brainstorming 2026-02-13 — "clear indication of which month is in view"; Solution Matrix implied bounded scroll.
- **Optional:** Product may ship without this and add later; acceptance criteria allow "optional UX polish."

### References

- [Source: _bmad-output/planning-artifacts/epics.md — Epic 12, Story 12.4]
- [Source: _bmad-output/implementation-artifacts/cycle-tracking-calendar-implementation-by-epics.md]

---

## Developer Context (for Dev Agent)

### Epic and story context

- **Epic 12:** Calendar UI. Story 12.4 is optional polish; 12.2 scroll state can drive "current visible month."
- **Dependencies:** 12.2 (scroll/visible month); 12.1 (grid).

### Technical requirements

- Derive "visible month" from scroll position or current month state (12.2); display as text or header.
- Format: e.g. "January 2026" or locale-appropriate; DD.MM elsewhere but month name is fine for indicator.

### Testing requirements

- When user scrolls to another month, indicator updates. Optional story — minimal tests acceptable.

---

## Dev Agent Record

### Completion Notes List

- Added `formatMonthYear(year, month)` and `MONTH_NAMES` on the cycle-tracking page; month indicator shows in the calendar nav bar (e.g. "February 2026") and reflects `displayMonth` (visible month from 12.2).
- Visible month is the navigated month (`displayMonth`); no scroll observer, as only one month is shown at a time.
- Nav bar uses `sticky top-0 z-10` so the indicator stays visible when the page scrolls; label has `aria-live="polite"` for screen readers when month changes.
- Minimal test: page renders a month name and year (regex match); additional test verifies default indicator shows current month.

### File List

- src/app/(app)/cycle-tracking/page.tsx
- src/app/(app)/cycle-tracking/page.test.tsx

## Senior Developer Review (AI)

**Reviewer:** JL on 2026-02-13

- **Git vs Story:** No committed changes to compare; File List (page.tsx, page.test.tsx) matches implementation.
- **AC #1:** Visible month is indicated via sticky nav bar label; implementation is optional UX polish. **Implemented.**
- **Tasks:** All [x] verified: month indicator reflects displayMonth; sticky header; optional scope. **Done.**
- **Findings addressed:** (1) Test added that indicator shows current month by default. (2) formatMonthYear now clamps month 1–12 with comment. (3) Dev Agent Record updated to note visible month = displayMonth (no scroll observer).
- **Outcome:** Approve. Status → done.

## Change Log

- 2026-02-13: Story 12.4 implemented — month-in-view indicator (e.g. "February 2026") in sticky calendar nav bar; minimal test.
- 2026-02-13: Code review (AI): formatMonthYear bounds check, test that indicator shows current month by default, Dev Agent Record note on visible month = displayMonth.
