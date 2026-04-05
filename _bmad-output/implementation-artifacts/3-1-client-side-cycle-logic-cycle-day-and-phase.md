# Story 3.1: Client-side cycle logic (cycle day and phase)

Status: done

## Story

As a developer,
I want shared client-side logic that computes cycle day and phase from last period and cycle length,
so that the UI and action picker use a single source of truth and no cycle logic runs on the server.

## Acceptance Criteria

1. **Given** lastPeriodStart and cycleLength (and optional lutealLength) are available on the client **When** the app needs the current cycle day and phase **Then** a function (e.g. in `src/lib/cycle/phase.ts`) computes cycle day: (today - lastPeriodStart) % cycleLength, 1-based (day 1 = first day of period).
2. **And** phase is derived from cycle day using the 4-phase model (menstrual, follicular, ovulatory, luteal) per architecture/backend-logic.
3. **And** logic is pure (no server calls); types are in `src/lib/cycle/types.ts`.
4. **And** edge cases are handled (e.g. past typical cycle end without new period: show "post-typical end" or prompt "Has your period started?" as per product/backend-logic).
5. **And** this module is used only by client code (no import in API routes).

## Tasks / Subtasks

- [x] Add types in src/lib/cycle/types.ts: CyclePhase, CycleState, CycleParams (AC: 3)
- [x] Implement getCycleState(params, referenceDate?) in src/lib/cycle/phase.ts — cycle day 1-based, phase from cycle day (AC: 1, 2)
- [x] Implement getPhaseFromCycleDay(cycleDay, cycleLength) for 4-phase model (AC: 2)
- [x] Handle edge case: isPastTypicalEnd when days since last period >= cycleLength (AC: 4)
- [x] Ensure no import of src/lib/cycle in API routes (AC: 5)

## Dev Notes

- **Phase model (backend-logic):** Menstrual 1–5, Follicular 6–13, Ovulatory 14–16, Luteal 17–cycleLength.
- **Cycle day:** 1-based; (daysSinceStart % cycleLength) with remainder 0 → cycleLength.
- **Reference date:** Optional second arg to getCycleState for tests; default = today (local date).

### References

- Epics: _bmad-output/planning-artifacts/epics.md (Story 3.1)
- Architecture: _bmad-output/planning-artifacts/architecture-whealth-app.md
- Backend logic: _bmad-output/planning-artifacts/backend-logic-next-steps.md

## Dev Agent Record

### Completion Notes List

- Added src/lib/cycle/types.ts with CyclePhase, CycleState, CycleParams. Added src/lib/cycle/phase.ts with getCycleState(params, referenceDate?) and getPhaseFromCycleDay(cycleDay, cycleLength). Cycle day computed 1-based; phase from 4-phase model (menstrual 1–5, follicular 6–13, ovulatory 14–16, luteal 17–end). isPastTypicalEnd set when days since last period >= cycleLength. Logic is pure; no API route imports lib/cycle.

### File List

- src/lib/cycle/types.ts, src/lib/cycle/phase.ts
