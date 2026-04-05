# Story 12.1: Calendar grid — month view, week start Monday, DD.MM; show current month

Status: done

## Story

As a user,
I want a month-based calendar grid with week starting Monday and dates in DD.MM format,
so that I see the current month in a familiar layout.

## Acceptance Criteria

1. **Given** the user is on the Cycle tracking (calendar) view  
   **When** the view loads or the user scrolls to a month  
   **Then** they see a month grid with week start Monday and date format DD.MM  
   **And** the current month is available and can be shown (e.g. on first load or when "Today" is tapped)

## Tasks / Subtasks

- [x] Build calendar grid component: one month view, 7 columns (week), rows for weeks (AC: #1)
- [x] Week start Monday (first column = Monday) (AC: #1)
- [x] Date display in DD.MM format (AC: #1)
- [x] On initial load (or "Today"), show current month (AC: #1)
- [x] Integrate with route/view for Cycle tracking (e.g. `/cycle-tracking` or dedicated calendar view) (AC: #1)
- [x] Add tests for grid structure and locale (Monday, DD.MM)

## Dev Notes

- **Source:** Brainstorming 2026-02-13 — locale DD.MM, week start Monday; calendar shows current month.
- **Epic 12** depends on Epic 11 (bounds in 12.2; mark/unmark in 12.3). This story is UI shell only; 12.2 adds scroll + "Today", 12.3 adds day interaction.
- Consider reusing or aligning with existing cycle-tracking page layout.

### References

- [Source: _bmad-output/planning-artifacts/epics.md — Epic 12, Story 12.1]
- [Source: _bmad-output/brainstorming/brainstorming-session-2026-02-13.md — Locale & format]

---

## Developer Context (for Dev Agent)

### Epic and story context

- **Epic 12:** Calendar UI. Story 12.1 = grid + locale; 12.2 = infinite scroll + "Today"; 12.3 = day cells mark/unmark + visuals; 12.4 = month indicator (optional).
- **Dependencies:** Epic 11 (for data); this story can be built with static or mock month data.

### Technical requirements

- Month grid: 7 columns (Mon–Sun), variable rows (4–6) depending on month; DD.MM for each day label.
- Week start Monday: day 0 = Monday in date logic.
- Current month: default visible month = today's month when view loads.

### Testing requirements

- Render a month; assert Monday is first column; assert date format DD.MM; assert current month can be shown.

---

## Dev Agent Record

### Completion Notes List

- Implemented `calendar-month.ts`: `getMondayBasedDayOfWeek`, `formatDayDDMM`, `getMonthWeeks` for Monday-first month grid and DD.MM display.
- Implemented `MonthGrid` component: 7-column header (Mon–Sun), rows from `getMonthWeeks`, DD.MM in each cell.
- Cycle-tracking page shows calendar at top with current month on load (`displayMonth` state from `currentYearMonth()`); grid integrated for both returning-user and onboarding views.
- Tests: `calendar-month.test.ts` (Monday offset, DD.MM, 7 columns, current month); `MonthGrid.test.tsx` (Monday first column, DD.MM in output, aria-label).
- **Code review fixes (2026-02-13):** formatDayDDMM now validates with `isValidDateString` and returns original string when invalid; `mondayOffset` naming; stable React keys in MonthGrid; DRY calendar section on cycle-tracking page; comment for `setDisplayMonth` (reserved for 12.2); edge-case tests for formatDayDDMM and getMonthWeeks (month bounds); cycle-tracking page test added; React import added for test env.

### File List

- src/lib/cycle/calendar-month.ts
- src/lib/cycle/calendar-month.test.ts
- src/components/calendar/MonthGrid.tsx
- src/components/calendar/MonthGrid.test.tsx
- src/app/(app)/cycle-tracking/page.tsx
- src/app/(app)/cycle-tracking/page.test.tsx

---

## Senior Developer Review (AI)

**Outcome:** Changes Requested → **Approve** (all issues fixed)  
**Date:** 2026-02-13

**Summary:** 3 MEDIUM and 4 LOW issues found. All were fixed automatically: input validation in formatDayDDMM, setDisplayMonth comment, edge-case and bounds tests, naming (mondayOffset), stable keys in MonthGrid, DRY calendar section, and cycle-tracking page integration test.

**Action Items:** All resolved in code.

## Change Log

- 2026-02-13: Story 12.1 implemented — calendar grid (month view, Monday week start, DD.MM), current month on load, integrated into /cycle-tracking; tests added.
- 2026-02-13: Code review — 7 findings addressed (validation, tests, naming, keys, DRY, page test); story status → done.
