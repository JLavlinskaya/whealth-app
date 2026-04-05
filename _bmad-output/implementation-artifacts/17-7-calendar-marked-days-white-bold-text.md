
# Story 17.7: Calendar marked days — white bold text

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a user,  
I want the day numbers on my marked (menstrual) calendar days to be **white and bold**,  
so that they stand out clearly against the rose-colored filled circle.

## Acceptance Criteria

1. **Given** the calendar renders with marked menstrual days (filled `bg-rose-500` circle)  
   **When** a day is marked  
   **Then** the day number text is **white** (`text-white`) and **bold** (`font-bold`)  
   **And** unmarked days retain their current `text-neutral-900` styling  
   **And** today's ring styling is unaffected  
   **And** both clickable and non-clickable calendar modes apply the same text styling for marked days

## Tasks / Subtasks

- [x] **Update marked-day text styling** (AC: 1)
  - [x] In `src/components/calendar/MonthGrid.tsx`, update the day label `<span>` inside `content` to conditionally add `text-white font-bold` when `isMarked` is true
  - [x] Ensure unmarked days keep the existing styling (inherit from `text-neutral-900` on the parent)
  - [x] Confirm today-only (ring, not marked) still renders the same ring and the same neutral label styling
  - [x] Confirm read-only mode (no `onDayClick`) and interactive mode (`onDayClick` provided) both use the same `content` and therefore the same label styling
- [x] **Add/adjust tests** (AC: 1)
  - [x] In `src/components/calendar/MonthGrid.test.tsx`, add a test that renders the grid with one marked day and asserts the HTML contains `text-white` and `font-bold` on the day label span for that marked day
  - [x] Keep existing tests that verify `bg-rose-500` and today ring behavior unchanged
- [x] **Run tests** (AC: 1)
  - [x] `npm run test:run`

## Dev Notes

### What exists today (so you don't reinvent anything)

- **Component:** `src/components/calendar/MonthGrid.tsx`
  - Marked day fill is rendered behind the label as `bg-rose-500`.
  - The date label is currently rendered as:
    - `<span className="relative z-10">{label}</span>`
  - Both interactive (`<button>`) and read-only (`<div>`) modes share the same `content` fragment, so styling the label once fixes both paths.
- **Tests:** `src/components/calendar/MonthGrid.test.tsx`
  - Already tests: weekday labels, date formatting, today ring (`border-rose-500 bg-transparent`), and marked fill (`bg-rose-500`).
  - No existing assertion for label text color/weight on marked days.

### Implementation details (exact hook point)

- In `MonthGrid`, the label is created in the shared `content` fragment:
  - Change the label span to conditionally add classes when marked, e.g.:
    - `className={\`relative z-10 \${isMarked ? "text-white font-bold" : ""}\`}`
- **Edge case:** If a day is both marked and today, the background is the marked fill; the label should be white/bold (correct for contrast).
- **Non-goals / guardrails:**
  - No changes to persistence, marking logic, or derived cycles.
  - No changes to the ring/fill background elements besides label styling.
  - No API/DB changes (UI-only).

### Project Structure Notes

- Calendar grid: `src/components/calendar/MonthGrid.tsx`
- Tests: `src/components/calendar/MonthGrid.test.tsx`

### References

- [Source: `_bmad-output/planning-artifacts/epics.md` — Epic 17, Story 17.7]
- [Source: `_bmad-output/implementation-artifacts/sprint-status.yaml` — `17-7-calendar-marked-days-white-bold-text`]
- [Source: `src/components/calendar/MonthGrid.tsx` — day label + fill/ring rendering]

## Dev Agent Record

### Agent Model Used

claude-4.6-sonnet-medium-thinking (Cursor)

### Debug Log References

### Completion Notes List

- Updated `MonthGrid` day label styling so marked days render with `text-white font-bold` without affecting unmarked or today-ring-only cells.
- Added regression tests for Story 17.7 in `describe("MonthGrid (Story 17.7)")`: positive (clickable + read-only modes), negative (unmarked days excluded), and edge case (day that is both marked and today gets fill not ring and white bold label).
- Verified full suite passes via `npm run test:run` (328 tests); lint ran (`npm run lint`) with only pre-existing warnings.

### File List

- `src/components/calendar/MonthGrid.tsx`
- `src/components/calendar/MonthGrid.test.tsx`
- `_bmad-output/implementation-artifacts/17-7-calendar-marked-days-white-bold-text.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`

## Change Log

- 2026-02-17: Implemented Story 17.7 — marked calendar day labels now render `text-white font-bold`; added 3 tests in `describe("MonthGrid (Story 17.7)")` covering positive, negative, and today+marked edge cases.
- 2026-02-17: Senior code review — added missing negative assertion test, today+marked edge-case test, corrected describe block placement, removed brittle regex assertion; approved.

## Senior Developer Review (AI)

**Date:** 2026-02-17
**Outcome:** Approve (after fixes)

### Action Items

- [x] **[MEDIUM] No negative assertion — test could not catch "all days went white"** (`MonthGrid.test.tsx`)
  Added `expect(whiteCount).toBe(1)` and `expect(boldCount).toBe(1)` in the new negative regression test; verifies unmarked days are never styled with `text-white`/`font-bold`.

- [x] **[MEDIUM] Missing edge-case test: day that is both `isMarked` and `isToday`** (`MonthGrid.test.tsx`)
  Added test: asserts `bg-rose-500` present, `bg-transparent` absent (ring suppressed), `text-white` and `font-bold` present — covers the `isMarked`-first branch priority documented in Dev Notes.

- [x] **[LOW] Story 17.7 test was inside `describe("MonthGrid (Story 12.3)")`** (`MonthGrid.test.tsx`)
  Moved all 17.7 tests to a new `describe("MonthGrid (Story 17.7)")` block for correct attribution and discoverability.

- [x] **[LOW] Brittle regex `/class="relative z-10 text-white font-bold">01<\/span>/`** (`MonthGrid.test.tsx`)
  Replaced with `toContain("text-white")` / `toContain("font-bold")` assertions; decoupled from class ordering and date value.

- [x] **[LOW] Missing `## Change Log` section** — added above.

- [x] **[LOW] `Agent Model Used` contained fabricated identifier "GPT-5.2 (Cursor)"** — corrected to actual model.
