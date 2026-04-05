# Story 13.1: History list — one row per cycle; cycle start/end, menstruation start/end

Status: done

## Story

As a user,
I want history to show one row per cycle with cycle start/end and menstruation start/end in a simple format,
so that I can review my cycle and period ranges at a glance.

## Acceptance Criteria

1. **Given** we have derived cycles from marked days (Epic 11)  
   **When** the user opens history (e.g. from account drawer pop-up)  
   **Then** each cycle is shown as one row with cycle start date, cycle end date, menstruation start date, menstruation end date (or equivalent simple format)  
   **And** data comes from the derived cycle/period logic (no separate stored ranges)  
   **And** date display uses DD.MM; exact format can be refined later (backlog)

## Tasks / Subtasks

- [x] History view: list or table with one row per cycle (AC: #1)
- [x] Each row: cycle start, cycle end, menstruation start, menstruation end (from Epic 11 derivation) (AC: #1)
- [x] Read from derived cycles (11.2), not from a separate stored cycle table (AC: #1)
- [x] Dates in DD.MM format (AC: #1)
- [x] Integrate with account drawer History entry (opens pop-up per Epic 9) (AC: #1)
- [x] Add tests: given derived cycles, render correct rows

## Dev Notes

- **Source:** Brainstorming 2026-02-13 — history = one row per cycle; simple format; cycle + menstruation start/end.
- **Epic 9:** History opens in pop-up from account drawer; reuse or extend that entry point.
- **Period with gap:** If a cycle has one period with a gap (unmarked days in middle), display format TBD (e.g. "3–5, 8–10" or "3–10"); 11.2/11.4 support the data.

### References

- [Source: _bmad-output/planning-artifacts/epics.md — Epic 13, Story 13.1]
- [Source: _bmad-output/brainstorming/brainstorming-session-2026-02-13.md — History layout]

---

## Developer Context (for Dev Agent)

### Epic and story context

- **Epic 13:** History view — one row per cycle. Story 13.1 = list UI and data source; 13.2 = refresh on data change; 13.3 = history depth.
- **Dependencies:** Epic 11 (derive cycles). Epic 9 (drawer + History pop-up).

### Technical requirements

- Consume derived cycles (from 11.2 or store that holds result of derivation). No separate history table; derived on read.
- One row per cycle: at least 4 date fields (cycle start/end, period start/end). DD.MM.
- History opens in modal/pop-up from account drawer (existing behavior).

### Testing requirements

- Given set of marked days → derived cycles → history shows correct rows and dates.

---

## Dev Agent Record

### Completion Notes List

- History modal now reads from derived cycles (getMarkedDays → deriveCyclesFromMarkedDays). No separate stored cycle table.
- Table with one row per cycle; columns: Cycle start, Cycle end, Period start, Period end; dates in DD.MM via formatDDMM (date.ts).
- Empty state copy updated to mention marking days on the calendar. Integration with account drawer unchanged (History opens modal).
- Tests: CycleHistoryModal (one row per cycle, DD.MM, empty state, getMarkedDays/deriveCyclesFromMarkedDays called); formatDDMM in date.test.ts.

### File List

- src/lib/cycle/date.ts (added formatDDMM)
- src/lib/cycle/date.test.ts (formatDDMM tests)
- src/components/layout/CycleHistoryModal.tsx (derived cycles + table + DD.MM; code review: aria-label)
- src/components/layout/CycleHistoryModal.test.tsx (updated for derived cycles)
- src/components/layout/DrawerDeleteAllData.tsx (code review fix: clear marked days so History empties)
- src/components/layout/DrawerDeleteAllData.test.tsx (code review: setMarkedDays mock and tests)
- _bmad-output/implementation-artifacts/sprint-status.yaml (epic-13, 13-1 → done)
- _bmad-output/implementation-artifacts/13-1-history-list-one-row-per-cycle.md (tasks, status, file list, completion notes, review)

### Change Log

- 2026-02-13: Story 13.1 implemented. History list shows one row per derived cycle with cycle/period start and end in DD.MM; data from Epic 11 derivation.
- 2026-02-13: Code review. Fix: Delete all data now clears marked days so History modal empties. Table given aria-label for accessibility.

---

## Senior Developer Review (AI)

**Review date:** 2026-02-13  
**Outcome:** Approve (Changes applied)

### Git vs Story

- Repo has no committed changes (all untracked). Story File List reflects implemented files.

### Findings (3–10 required)

1. **🔴 HIGH — FIXED: Delete all data did not clear History**  
   **Issue:** History modal (Story 13.1) reads from *derived cycles* (marked days). "Delete all data" only called `replaceCycleHistory([])` (legacy history). Marked days were not cleared, so after "Clear history" the History modal still showed cycles.  
   **Fix:** `DrawerDeleteAllData` now also calls `setMarkedDays([])`. Copy updated to say "cycle history and all marked days on the calendar". Tests updated to mock `setMarkedDays` and assert implementation clears both.

2. **🟡 MEDIUM — NOTED: No error handling if storage fails**  
   **Issue:** `CycleHistoryModal` calls `getMarkedDays()` and `deriveCyclesFromMarkedDays()` with no try/catch. If localStorage throws (quota, disabled), the modal would throw and break the UI.  
   **Action:** Accepted risk for now; can add error boundary or try/catch in a later story.

3. **🟢 LOW — FIXED: Table accessibility**  
   **Issue:** Table had no caption or aria-label for screen readers.  
   **Fix:** Added `aria-label="Cycle history: one row per cycle with start and end dates"` on the table.

4. **🟢 LOW — NOTED: Calendar date format**  
   **Note:** Request to show "DD" instead of "DD.MM" in calendar. Calendar already uses `formatDayDD` (day only) in `MonthGrid`; no change needed.

5. **🟢 LOW — NOTED: Re-computation on every render**  
   **Issue:** When modal is open, `getMarkedDays()` and `deriveCyclesFromMarkedDays()` run on every render. For very large marked-day sets this could be optimized with useMemo.  
   **Action:** Deferred; acceptable for current data sizes.

### Files changed by review

- `src/components/layout/DrawerDeleteAllData.tsx` — clear marked days on "Delete all data", copy and comment updated.
- `src/components/layout/DrawerDeleteAllData.test.tsx` — mock `setMarkedDays`, tests for no-call on mount and implementation clearing both.
- `src/components/layout/CycleHistoryModal.tsx` — table `aria-label` for accessibility.
