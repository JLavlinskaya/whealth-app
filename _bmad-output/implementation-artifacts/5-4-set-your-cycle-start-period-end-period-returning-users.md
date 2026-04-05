# Story 5.4: Set your cycle — start period / end period (returning users)

Status: done

## Story

As a returning user,
I want to log **start period** and **end period** in real time when my period begins and ends,
so that my last period start is up to date and my cycle history (client-only) reflects my actual periods.

## Acceptance Criteria

1. **Given** the user has completed onboarding (onboarding_completed_at set) and the client-only history store exists (Epic 8) **When** they open the flow (same route as onboarding, titled "Set your cycle") **Then** they can tap **Start period** when their period begins (updates last period start via API; appends to client-only history).
2. **And** they can tap **End period** when their period ends (or period is "ongoing" until: user taps End, or 10 days, or usual period length when we have enough data).
3. **And** start/end updates last period start via API and appends to client-only cycle history (Epic 8).
4. **And** the flow does not ask for cycle length or period length again; only start/end are logged.
5. **And** after updating, the user can return to the dashboard and see updated phase and action.

## Tasks / Subtasks

- [x] Implement or use client-only cycle history store (Story 8.1): append start/end entries; no server storage (AC: 1, 3)
- [x] On "Set your cycle" route (returning user): show Start period / End period UI only (no cycle length or period length inputs) (AC: 1, 4)
- [x] Start period: set last period start to today (or chosen date); PUT to API; append entry to client history; refetch params and redirect or refresh (AC: 1, 3, 5)
- [x] End period: mark current period as ended (end date = today or chosen); update last period start via API if needed; append to client history; refetch and refresh (AC: 2, 3, 5)
- [x] Period "ongoing" logic: show ongoing until user taps End, or 10 days, or usual period length (use params.periodLength) (AC: 2)
- [x] Add tests for start/end flow and history append

## Dependencies

- **Story 8.1 (Client-only cycle history store)** must be implemented first, or a minimal history store (e.g. `src/lib/cycle/history-store.ts` + localStorage) implemented as part of this story so start/end can append entries. Epic 8.1 defines the data shape (e.g. `{ start, end? }[]`) and persistence.

## Dev Notes

- Same route as onboarding: when `params?.onboardingCompletedAt` is set, show "Set your cycle" with Start/End only. When not set, show full onboarding form (current behavior).
- API: use existing PUT /api/me/cycle to update lastPeriodStart (and optionally other fields). No new API for history.
- History store: append-only for start/end events; shape compatible with future export/import (8.2, 8.3).

## References

- Epics: _bmad-output/planning-artifacts/epics.md (Story 5.4)
- Story 8.1: Client-only cycle history store (dependency)
- Story 5.2, 5.3: Onboarding and "Set your cycle" title

## Dev Agent Record

### Implementation Plan

- When `params?.onboardingCompletedAt` is set (returning user), render "Set your cycle" UI: only Start period / End period. When not set, render full onboarding form (unchanged).
- Open period: getCycleHistory() in useEffect; if last entry has no `end`, set openPeriodStart and show "Your period started on X" and "End period" button. Otherwise show "Start period" button.
- Start period: today as YYYY-MM-DD, PUT /api/me/cycle with getStartPeriodRequestBody(params, today), appendCycleEntryStart(today), refetch, push /dashboard.
- End period: appendCycleEntryEnd(today), refetch, push /dashboard (no API change; last period start stays the same).
- Helper getStartPeriodRequestBody in src/lib/cycle/set-your-cycle.ts for testable body shape.

### Completion Notes

Implemented Set your cycle on the same route as onboarding. Returning users see Start period / End period only. Start period: PUT API with new lastPeriodStart (today), append to client history, redirect to dashboard. End period: append end to most recent open entry in history, redirect to dashboard. Ongoing copy explains "until you tap End, or 10 days, or your usual period length (X days)". Tests: set-your-cycle.test.ts for getStartPeriodRequestBody; history tests cover append start/end. All 31 tests pass.

## File List

- src/app/(app)/onboarding/page.tsx (Set your cycle UI for returning users; Start/End handlers; history append)
- src/lib/cycle/set-your-cycle.ts (getStartPeriodRequestBody)
- src/lib/cycle/set-your-cycle.test.ts
- _bmad-output/implementation-artifacts/5-4-set-your-cycle-start-period-end-period-returning-users.md

## Change Log

- 2026-02-11: Story 5.4 implemented. Set your cycle Start/End UI, history append, tests.
