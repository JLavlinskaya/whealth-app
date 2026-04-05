# Story 14.2: After sign-up, calendar and history reflect onboarding data

Status: done

## Story

As a new user,
I want the calendar and history to show the period I entered at sign-up as soon as I finish onboarding,
so that I see my data immediately without re-entering.

## Acceptance Criteria

1. **Given** the user has completed sign-up and entered first period via calendar picker (Story 14.1)  
   **When** they land on the app (e.g. dashboard or Cycle tracking)  
   **Then** the calendar shows the marked days from onboarding  
   **And** history (one row per cycle) shows the derived cycle/period for that data  
   **And** no extra first-use modal or "Set your cycle" block is shown

## Tasks / Subtasks

- [x] After 14.1 writes marked days, redirect or land on view that shows calendar (or dashboard) (AC: #1)
- [x] Calendar (Epic 12) reads from same marked-days store; shows onboarding range (AC: #1)
- [x] History (Epic 13) reads derived cycles; shows one row for the onboarding period (AC: #1)
- [x] Ensure no "Set your cycle" or first-use modal appears when marked days already exist from 14.1 (AC: #1)
- [x] Add test: complete 14.1 flow → open calendar → see marked days; open history → see one row

## Dev Notes

- **Source:** Brainstorming 2026-02-13 — "Calendar then shows data from that onboarding"; no first-use block.
- **Depends on:** 14.1 (writes to store); 11 (store + derive); 12 (calendar); 13 (history). Mostly integration; no new UI if 12/13 already read from Epic 11.
- **Set your cycle:** Only for returning users (existing flow); first-time data comes from 14.1 only.

### References

- [Source: _bmad-output/planning-artifacts/epics.md — Epic 14, Story 14.2]
- [Source: _bmad-output/brainstorming/brainstorming-session-2026-02-13.md]

---

## Developer Context (for Dev Agent)

### Epic and story context

- **Epic 14:** Sign-up first period. Story 14.2 verifies end-to-end: after 14.1, calendar and history show the data; no duplicate first-use UI.
- **Dependencies:** 14.1, Epic 11, 12, 13.

### Technical requirements

- No new persistence; 14.1 already wrote marked days. Ensure calendar and history components read from same store and derive correctly.
- Suppress "Set your cycle" or first-use modal when user has completed 14.1 (e.g. marked days non-empty or onboarding_completed_at set and marked days from sign-up).

### Testing requirements

- Post–14.1: open calendar → marked days visible; open history → one row with correct cycle/period.

---

## Dev Agent Record

### Completion Notes List

- Verified integration path from Story 14.1: onboarding submit persists selected range to marked-days store only after successful API save, and redirects to dashboard.
- Confirmed calendar and dashboard consume the same marked-days source (`getMarkedDays`) so onboarding dates are immediately available after redirect.
- Confirmed history modal derives one row for a single onboarding period from marked-days (`deriveCyclesFromMarkedDays`) and shows it in one-row-per-cycle format.
- Confirmed returning user cycle-tracking view does not show "Set your cycle" copy or first-use modal copy.
- Added Story 14.2-focused tests to validate onboarding-to-calendar/history behavior and no first-use UI regressions.
- Full regression suite passes.
- **Code review 2026-02-16:** Fixed Task 4 AC reference (#2→#1); added MonthGrid test for calendar marked days; added CycleHistoryModal test for history one row; Task 5 scope now covered by first-period-submit, MonthGrid, CycleHistoryModal, and page tests.

### File List

- `src/lib/cycle/first-period-submit.test.ts` (modified)
- `src/app/(app)/cycle-tracking/page.test.tsx` (modified)
- `src/components/calendar/MonthGrid.test.tsx` (modified)
- `src/components/layout/CycleHistoryModal.test.tsx` (modified)
- `_bmad-output/implementation-artifacts/14-2-after-sign-up-calendar-and-history-reflect-onboarding.md` (modified)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` (modified)

### Change Log

- 2026-02-16: Story 14.2 completed — validated onboarding data appears immediately in calendar/history, no first-use "Set your cycle" UI regression, and added integration-focused tests.
- 2026-02-16: Code review fixes — Task 4 AC reference, MonthGrid test (calendar shows marked days), CycleHistoryModal test (history shows one row).
