# Story 4.3: Use imported data in cycle analytics and phase logic

Status: done

## Story

As a user who has imported Apple Health cycle data,
I want the app to use that data for cycle analytics and phase logic where relevant,
so that I get better insights without logging more.

## Acceptance Criteria

1. **Given** the user has successfully uploaded and parsed an Apple Health cycle export (Stories 4.1, 4.2) **When** they view cycle analytics or the cycle view **Then** analytics can use imported cycle data (e.g. length trend, variability) in addition to manual params.
2. **And** phase/cycle day logic can use imported data to refine or confirm last period / cycle length when appropriate.
3. **And** all computation remains on the client; only the same minimal sync params (last period, cycle length, etc.) may be sent to the server if the user updates them.
4. **And** the one weekly action (Story 3.2) continues to be phase-based and does not require imported data to function.
5. **And** if the user has only manual params, the app still works as in Epic 3.

## Tasks / Subtasks

- [x] Persist imported cycle data client-side only (e.g. localStorage + context or state); no server (AC: 3)
- [x] Extend getSimpleAnalytics to accept optional AppleHealthCycleData; compute cycle length trend (avg, min, max) from period gaps (AC: 1)
- [x] Show imported-based insights in Cycle insights when import exists (AC: 1)
- [x] Use imported data to refine last period when appropriate (e.g. most recent imported date after saved lastPeriodStart) for phase/cycle view only (AC: 2)
- [x] Weekly action unchanged, phase-based from params (AC: 4)
- [x] When no import: app behaves as in Epic 3 (AC: 5)

## Dev Notes

- **Storage:** localStorage key e.g. `whealth_imported_cycle`; store `AppleHealthCycleData` as JSON. Clear on sign-out if desired; never send to server.
- **Analytics:** From periodStartDates compute gaps between consecutive dates → cycle lengths → average, min, max. Display e.g. "From import: avg cycle length X days (N cycles)".
- **Refine last period:** If most recent period start in import is after params.lastPeriodStart, use it for getCycleState (cycle day/phase) so the view reflects the import; do not overwrite saved params unless user explicitly updates.

### References

- Epics: _bmad-output/planning-artifacts/epics.md (Story 4.3)
- Architecture: _bmad-output/planning-artifacts/architecture-whealth-app.md
- src/lib/cycle/analytics.ts, src/lib/cycle/phase.ts, dashboard

## Dev Agent Record

### Completion Notes List

- Imported data stored in localStorage (`whealth_imported_cycle`); dashboard state synced on mount and on successful import. getSimpleAnalytics(params, referenceDate, importedData) extended with optional importedData; getImportedCycleStats(periodStartDates) computes avg/min/max cycle length from consecutive period gaps (14–60 days). Cycle insights show "From your import: avg X days (min, max) over N cycles" when import exists. Phase/cycle view uses effective last period: max(params.lastPeriodStart, most recent imported date) for getCycleState so import refines display without overwriting server params. "Clear imported data" button removes localStorage and state. No server upload of imported data; weekly action unchanged.

### File List

- src/lib/cycle/analytics.ts, src/app/(app)/dashboard/page.tsx
