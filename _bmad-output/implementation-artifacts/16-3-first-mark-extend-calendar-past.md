# Story 16.3: First mark — extend calendar past when first mark is before 12-month window

Status: pending

## Story

As a developer,
I want the calendar past range to extend back to the user's first marked day when that day is before the default 12-month window,
so that the product constraint (past = max(12 months, first mark)) is fully implemented.

## Acceptance Criteria

1. **Given** the user's first mark in the app is more than 12 months ago (e.g. from import or sign-up with old dates)  
   **When** we compute calendar bounds (Epic 11.5)  
   **Then** the past range includes all months from that first marked day  
   **And** the user can scroll back and see/edit that period

## Tasks / Subtasks

- [ ] 11.5 already defines past = min(today - 12 months, first marked day); verify first marked day is taken from store (AC: #1)
- [ ] When marked days contain a date older than 12 months, bounds extend to that date (AC: #1)
- [ ] Calendar (12.2) uses bounds so user can scroll to that month and see/edit (AC: #2)
- [ ] Add test: add marked day 18 months ago → getCalendarBounds returns past including 18 months; calendar can show that month

## Dev Notes

- **Source:** Brainstorming 2026-02-13 — "Calendar is available for all past months since the user's first mark in the application, but not less than 12 months."
- **Story 11.5** implements this; 16.3 is verification and tests. If 11.5 is complete, this story is regression tests and doc.
- **First mark:** Can come from sign-up (14.1) with old dates or future import; store has that date; 11.5 uses min(today-12M, firstMarkedDay).

### References

- [Source: _bmad-output/planning-artifacts/epics.md — Epic 16, Story 16.3]
- [Source: _bmad-output/brainstorming/brainstorming-session-2026-02-13.md — Calendar scope]

---

## Developer Context (for Dev Agent)

### Epic and story context

- **Epic 16:** Edge cases & integration. Story 16.3 ensures first-mark extension is implemented and testable; 11.5 does the logic.
- **Dependencies:** 11.5 (bounds), 11.1 (marked days — first date), 12.2 (calendar uses bounds).

### Technical requirements

- 11.5 getCalendarBounds(markedDays): firstMarkedDay = min(markedDays) or null; pastStart = firstMarkedDay ? min(today-12M, firstMarkedDay) : today-12M. Verify and add test with marked day 18 months ago.
- Calendar 12.2 must use these bounds so scrolling can reach that month.

### Testing requirements

- Unit: getCalendarBounds with one marked day 18 months ago → pastStart that month. E2E or manual: scroll to that month, see day marked.

---

## Dev Agent Record

### Completion Notes List

(To be filled when story is implemented.)

### File List

(TBD after implementation.)
