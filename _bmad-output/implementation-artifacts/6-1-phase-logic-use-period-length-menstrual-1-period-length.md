# Story 6.1: Phase logic — use period length (menstrual = 1–periodLength)

Status: done

## Story

As a developer,
I want phase derived from cycle day and **period length** so that menstrual phase is days 1–periodLength (not fixed 1–5),
so that the UI and action picker match the user's actual period length.

## Acceptance Criteria

1. **Given** lastPeriodStart, cycleLength, and **periodLength** are available on the client **When** the app needs the current phase **Then** a function (e.g. in `src/lib/cycle/phase.ts`) accepts **periodLength** (e.g. `getPhase(cycleDay, cycleLength, periodLength)`).
2. **And** **menstrual phase = days 1–periodLength**; follicular, ovulatory, luteal per architecture.
3. **And** logic remains client-only and pure; no server calls.
4. **And** existing call sites are updated to pass periodLength (with a default if needed for backward compatibility until Epic 5 is done).

## Tasks / Subtasks

- [x] Update `getPhaseFromCycleDay` (or equivalent) in `src/lib/cycle/phase.ts` to accept `periodLength` (e.g. third parameter; default 5 for backward compatibility) (AC: 1, 2)
- [x] Define menstrual = days 1–periodLength; follicular = periodLength+1–13, ovulatory 14–16, luteal 17–cycleLength (AC: 2)
- [x] Update `getCycleState` to pass `params.periodLength` (or default) into phase computation (AC: 1, 3)
- [x] Ensure existing call sites (e.g. dashboard) pass params that include periodLength; no new API calls (AC: 4)
- [x] Add or update unit tests for phase logic with various periodLength values; keep tests passing (AC: 2, 3)

## Dependencies

- Epic 5 (period length in API and params) — periodLength is already in CycleParams and loaded on app load (Stories 5.1–5.3).

## Dev Notes

- Phase model per architecture: menstrual = days 1–periodLength; follicular, ovulatory, luteal boundaries unchanged (follicular 6–13 → periodLength+1 to 13 when using period length).
- `CycleParams` in `src/lib/cycle/types.ts` already includes `periodLength?: number`. Use it in getCycleState and pass through to phase function.
- Default periodLength (e.g. 5) when not provided preserves behavior for any code paths that don’t yet pass it.

## References

- Epics: _bmad-output/planning-artifacts/epics.md (Story 6.1)
- Architecture: phase model in backend-logic / product brief
- Story 5.3: Load period length on app load (params expose periodLength)

## Dev Agent Record

### Implementation Plan

- Extended `getPhaseFromCycleDay(cycleDay, cycleLength, periodLength = 5)` so menstrual = days 1–periodLength; follicular/ovulatory/luteal boundaries unchanged.
- `getCycleState` now passes `params.periodLength ?? 5` into `getPhaseFromCycleDay`. Dashboard already uses `effectiveParams` (from API) which includes `periodLength`; no call-site changes.
- Added `src/lib/cycle/phase.test.ts` for phase logic and getCycleState with/without periodLength.

### Completion Notes

Phase logic now uses period length: `getPhaseFromCycleDay(cycleDay, cycleLength, periodLength)` with default `periodLength = 5`. Menstrual = days 1–periodLength; follicular = periodLength+1–13; ovulatory 14–16; luteal 17–cycleLength. `getCycleState` reads `params.periodLength ?? 5` and passes it through. No server calls; existing dashboard passes params that include periodLength from API. All 46 tests pass including 13 phase tests.

**Code review fixes (2026-02-12):** (1) periodLength clamped to 1..cycleLength in phase.ts (clampPeriodLength) so 0/negative yield day 1 menstrual. (2) JSDoc corrected: reference date is local calendar date, not UTC. (3) Fallback when invalid/future date documented in JSDoc. (4) Tests use explicit local dates `new Date(y, m, d)` to avoid timezone flakiness. (5) Tests added for invalid periodLength (0, negative, > cycleLength) to assert clamping.

## Senior Developer Review (AI)

**Outcome:** Approve (after fixes).  
**Findings addressed:** 3 MEDIUM, 2 LOW. All fixed automatically.

- **MEDIUM** Invalid periodLength: Added `clampPeriodLength(periodLength, cycleLength)` (1..cycleLength); used in getPhaseFromCycleDay and getCycleState.
- **MEDIUM** JSDoc UTC vs local: Updated to "local calendar date (start of day in local timezone)".
- **MEDIUM** Test timezone: Replaced `new Date("ISO")` with `new Date(year, monthIndex, day)` in getCycleState tests.
- **LOW** Invalid periodLength tests: Added describe "getPhaseFromCycleDay with invalid periodLength (clamped)" (0, negative, > cycleLength).
- **LOW** Fallback JSDoc: Added note that when lastPeriodStart invalid or future, result is default (day 1, menstrual) and periodLength not used.

## File List

- src/lib/cycle/phase.ts (getPhaseFromCycleDay periodLength + clampPeriodLength; getCycleState passes clamped periodLength; JSDoc fixes)
- src/lib/cycle/phase.test.ts (unit tests for phase, getCycleState, invalid periodLength clamping)
- _bmad-output/implementation-artifacts/6-1-phase-logic-use-period-length-menstrual-1-period-length.md
- _bmad-output/implementation-artifacts/sprint-status.yaml

## Change Log

- 2026-02-12: Story 6.1 implemented. Phase logic uses periodLength (menstrual = 1–periodLength); tests added; all AC satisfied.
- 2026-02-12: Code review fixes. periodLength clamping, JSDoc (local date, fallback), timezone-safe test dates, invalid periodLength tests. Status → done.
