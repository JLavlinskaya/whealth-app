# Story 11.5: Calendar bounds and first-mark logic

Status: done

## Story

As a developer,
I want calendar past = max(12 months back, back to user's first marked day) and future = 6 months; first mark can extend past range,
so that the calendar scope matches the product constraints.

## Acceptance Criteria

1. **Given** we need the calendar's scrollable range  
   **When** we compute past and future bounds  
   **Then** past = all months from the earlier of (today − 12 months) or (date of user's first mark in the app)  
   **And** future = 6 months for planning  
   **And** if the user's first mark is before the current 12-month window, past extends back to that first mark

## Tasks / Subtasks

- [x] Compute past bound: min(today - 12 months, first marked day in app) — i.e. show from the earlier of those two (AC: #1)
- [x] Compute future bound: today + 6 months (AC: #1)
- [x] Expose bounds to calendar UI (Epic 12) — e.g. getCalendarBounds() or store (AC: #1)
- [x] When user's first mark is older than 12 months (e.g. sign-up or import with old dates), past extends to that date (AC: #2)
- [x] Add tests: no marks → 12 months past; first mark 18 months ago → 18 months past; future always 6 months

### Review Follow-ups (AI)

- [x] [AI-Review][MEDIUM] getCalendarBounds: defensively use earliest marked day (sort or min), don't assume markedDays[0] [calendar-bounds.ts]
- [x] [AI-Review][LOW] Validate or document refToday; invalid refToday causes addCalendarMonths to throw [calendar-bounds.ts]
- [x] [AI-Review][LOW] Consider moving todayISO to date.ts to avoid calendar-bounds → set-your-cycle dependency [calendar-bounds.ts]
- [x] [AI-Review][LOW] Named constants for 12 and 6 months (PAST_MONTHS_DEFAULT, FUTURE_MONTHS) [calendar-bounds.ts]
- [x] [AI-Review][LOW] Test unsorted markedDays or document that input must be sorted [calendar-bounds.test.ts]

## Dev Notes

- **Source:** Brainstorming 2026-02-13 — calendar scope. Past = max(12 months, since first mark); future = 6 months.
- **First marked day:** Earliest date in the user's marked-days set (from 11.1). If empty, use today - 12 months.
- Epic 12 (Calendar UI) will consume these bounds for infinite scroll range.

### References

- [Source: _bmad-output/planning-artifacts/epics.md — Epic 11, Story 11.5]
- [Source: _bmad-output/brainstorming/brainstorming-session-2026-02-13.md — Calendar scope]

---

## Change Log

- 2026-02-13: Story implemented. getCalendarBounds(markedDays, refToday?) in calendar-bounds.ts; pastStart = min(today−12mo, first marked day), futureEnd = today+6mo. addCalendarMonths in date.ts. 4 calendar-bounds tests, 2 addCalendarMonths tests.
- 2026-02-13: Code review fixes: defensive earliest marked day (sort copy); refToday validated with fallback; todayISO moved to date.ts (set-your-cycle re-exports); PAST_MONTHS_DEFAULT/FUTURE_MONTHS constants; tests for unsorted input and invalid refToday. 6 calendar-bounds tests; 190 total.

---

## Developer Context (for Dev Agent)

### Epic and story context

- **Epic 11:** Data model & cycle engine. Story 11.5 defines the date range the calendar can show; 12.2 (infinite scroll) uses it.
- **Dependencies:** 11.1 (marked days — to get first marked day). No dependency on 11.2–11.4 for bounds logic.

### Technical requirements

- Function or module: e.g. `getCalendarBounds(markedDays): { pastStart: Date, futureEnd: Date }`.
- pastStart = min(today - 12 months, firstMarkedDay or today - 12 months); futureEnd = today + 6 months.
- Return type suitable for calendar to iterate months in range.

### Testing requirements

- Unit tests: empty marked days → 12 months past; first mark 18 months ago → past 18 months; future 6 months in all cases.

---

## Dev Agent Record

### Completion Notes List

- Implemented `getCalendarBounds(markedDays, refToday?)` in `src/lib/cycle/calendar-bounds.ts`: returns `{ pastStart, futureEnd }` (YYYY-MM-DD). pastStart = earlier of (refToday − 12 months) or (first marked day); if no marks, 12 months back. futureEnd = refToday + 6 months. Optional refToday for tests.
- Added `addCalendarMonths(dateStr, months)` in `date.ts` for calendar-month arithmetic.
- Calendar UI (Epic 12) can call `getCalendarBounds(getMarkedDays())` for scroll range. Type `CalendarBounds` exported.
- Tests: 6 in calendar-bounds.test.ts (no marks; first mark 18mo ago; future 6mo; first mark within 12mo; unsorted markedDays; invalid refToday fallback). 2 tests for addCalendarMonths in date.test.ts. todayISO moved to date.ts; set-your-cycle re-exports. Full suite 190 tests pass.

### File List

- src/lib/cycle/calendar-bounds.ts (new; post-review: defensive sort, refToday validation, constants, todayISO from date)
- src/lib/cycle/calendar-bounds.test.ts (new; + unsorted input, invalid refToday tests)
- src/lib/cycle/date.ts (modified — addCalendarMonths, todayISO)
- src/lib/cycle/date.test.ts (modified — addCalendarMonths tests)
- src/lib/cycle/set-your-cycle.ts (modified — re-export todayISO from date)
- _bmad-output/implementation-artifacts/sprint-status.yaml (modified — 11-5)
- _bmad-output/implementation-artifacts/11-5-calendar-bounds-and-first-mark-logic.md (modified — tasks, status, Change Log, Dev Agent Record, File List, review follow-ups)

---

## Senior Developer Review (AI)

**Review date:** 2026-02-13  
**Outcome:** Approve (after fixes)  
**Scope:** Application source only (src/); _bmad/ and _bmad-output/ excluded per workflow. All MEDIUM and LOW items fixed automatically (2026-02-13).

### Summary

- **Git vs story:** Repo untracked; story File List matches claimed application files.
- **ACs:** Both acceptance criteria implemented (past = min(12mo back, first mark); future = 6mo; first mark extends past when older than 12mo).
- **Tasks:** All five tasks evidenced in code.
- **Issues found:** 1 Medium, 4 Low (adversarial minimum met).

### Action Items

- [x] **[MEDIUM]** getCalendarBounds assumes markedDays is sorted and uses markedDays[0] as first marked day. If a caller passes an unsorted array, the wrong date is used. Defensively take the earliest date (e.g. sort a copy and take [0], or document that markedDays must be sorted). [calendar-bounds.ts:31–32]
- [x] **[LOW]** refToday is not validated; an invalid YYYY-MM-DD causes addCalendarMonths to throw. Document that refToday must be valid, or validate and fall back to todayISO(). [calendar-bounds.ts:29]
- [x] **[LOW]** calendar-bounds imports todayISO from set-your-cycle (Epic 5.4), creating a cross-epic dependency. Consider moving todayISO to date.ts or a shared util so Epic 11 does not depend on set-your-cycle. [calendar-bounds.ts:9]
- [x] **[LOW]** Magic numbers 12 and 6 for months; consider named constants (e.g. PAST_MONTHS_DEFAULT = 12, FUTURE_MONTHS = 6) for clarity and future config. [calendar-bounds.ts:30, 37]
- [x] **[LOW]** No test that unsorted markedDays still yields correct pastStart (earliest marked day). Either add a test with unsorted input or document that input must be sorted. [calendar-bounds.test.ts]
