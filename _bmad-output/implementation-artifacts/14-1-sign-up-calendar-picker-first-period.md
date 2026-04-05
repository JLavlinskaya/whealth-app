# Story 14.1: Sign-up step — calendar picker for first period; write to marked-days store

Status: done

## Story

As a new user,
I want to enter my first period (e.g. start and end or range) using a calendar picker during sign-up,
so that my first data is in the same format as the calendar and I don't see a separate "Set your cycle" block later.

## Acceptance Criteria

1. **Given** the user is in the sign-up / registration flow (e.g. step 2 after account creation)  
   **When** we collect first period data  
   **Then** we use a calendar picker (or equivalent) for the user to select first period (e.g. start and end dates)  
   **And** the selected dates are written to the marked-days store (Epic 11)  
   **And** no separate "Set your cycle" pop-up or block is shown on first open of the calendar

## Tasks / Subtasks

- [x] Add first-period capture to sign-up/registration flow (e.g. step 2 after Clerk sign-up) (AC: #1)
- [x] UI: calendar picker (or date range picker) for user to select first period start and end (AC: #1)
- [x] On submit, write selected dates to marked-days store (Epic 11); persist (AC: #1)
- [x] Do not show "Set your cycle" block on first calendar open — first data is from this step only (AC: #1)
- [x] Add tests: complete sign-up with first period → marked days contain selected range

## Dev Notes

- **Source:** Brainstorming 2026-02-13 — first data at sign-up via calendar picker; no "Set your cycle" block.
- **Flow:** Sign-up (Clerk) → redirect to cycle-tracking (or onboarding step) → calendar picker for first period → write to 11.1 store → continue to dashboard or cycle view.
- **Epic 10:** Cycle tracking route and registration redirect; this story adds the calendar-picker step and writes to Epic 11 store.

### References

- [Source: _bmad-output/planning-artifacts/epics.md — Epic 14, Story 14.1]
- [Source: _bmad-output/brainstorming/brainstorming-session-2026-02-13.md — First use / sign-up]

---

## Developer Context (for Dev Agent)

### Epic and story context

- **Epic 14:** Sign-up first period capture. Story 14.1 = collect first period at sign-up; 14.2 = calendar/history reflect it.
- **Dependencies:** Epic 11 (marked-days store). Sign-up/registration flow (Epic 10).

### Technical requirements

- Insert step in registration: after account creation, before or as part of cycle-tracking page, show calendar picker for "First period (start and end)."
- On confirm: compute all dates in range start→end; call Epic 11 store to set marked days for those dates; then continue flow (e.g. set onboarding_completed_at and redirect to dashboard if that's the last step).
- Reuse or align with existing onboarding form if it still runs for first-time users; replace or extend "last period start" with calendar picker that writes to marked days.

### Testing requirements

- E2E or integration: sign up → pick first period → marked days in store; no "Set your cycle" on first calendar open.

---

## Dev Agent Record

### Implementation Plan

Replaced the legacy onboarding form (date input for last period start + period length number input) with a calendar-based range picker for new users at `/cycle-tracking`. Returning users continue to see the calendar mark/unmark flow unchanged. The range selection uses a two-tap UX: first tap sets period start, second tap sets period end, and all dates in between are visually highlighted on the MonthGrid. On submit, the selected date range is written to the Epic 11 marked-days store via `setMarkedDays()`, then `lastPeriodStart` and `periodLength` are derived from the range and saved to the API alongside `cycleLength` and `onboardingCompletedAt`. The `buildDateRange()` utility was extracted to `src/lib/cycle/date.ts` for testability and reuse.

### Completion Notes List

- Replaced "Last period start date" (date input) and "Usual period length" (number input) with calendar range picker for new users.
- Added `handleOnboardingDayClick` range selection handler: first tap = start, second tap (≥ start) = end, tap before start = restart. Future dates blocked.
- Derived `lastPeriodStart` and `periodLength` from calendar selection; `cycleLength` still entered manually.
- Marked days are now persisted only after successful API save via `submitFirstPeriodOnboarding`, preventing local/server divergence on API failure.
- Returning user view unchanged: calendar mark/unmark + "Cycle tracking" heading. No "Set your cycle" or separate period setup block.
- Extracted `buildDateRange(start, end)` utility to `src/lib/cycle/date.ts` with full unit tests.
- Updated `src/app/(app)/cycle-tracking/page.test.tsx` with 4 new Story 14.1 tests (calendar picker guidance, no old inputs, disabled submit, returning user exclusion).
- Added explicit SignUp redirect defaults to `/cycle-tracking` in Clerk SignUp page props and `.env.example`.
- Added `submitFirstPeriodOnboarding` helper + dedicated tests proving marked-days persistence happens only after API success.
- All 256 tests pass, zero regressions.

### File List

- `src/app/(app)/cycle-tracking/page.tsx` (modified)
- `src/app/(app)/cycle-tracking/page.test.tsx` (modified)
- `src/app/(auth)/sign-up/[[...sign-up]]/page.tsx` (modified)
- `src/lib/cycle/date.ts` (modified — added `buildDateRange`)
- `src/lib/cycle/date.test.ts` (modified — added `buildDateRange` tests)
- `src/lib/cycle/first-period-submit.ts` (added)
- `src/lib/cycle/first-period-submit.test.ts` (added)
- `.env.example` (modified)
- `_bmad-output/implementation-artifacts/14-1-sign-up-calendar-picker-first-period.md` (modified during dev + review)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` (modified during dev + review sync)

### Change Log

- 2026-02-16: Story 14.1 implemented — calendar picker for first period at sign-up, writes to marked-days store, no "Set your cycle" block for first-time users.
- 2026-02-16: Code review fixes applied — explicit sign-up redirect to `/cycle-tracking`, transactional ordering for API save before marked-days persist, and submit-flow tests added.

## Senior Developer Review (AI)

### Review Date

2026-02-16

### Outcome

Approve

### Summary

Adversarial review identified 4 issues (3 High, 1 Medium): missing explicit sign-up redirect guarantee, marked-days write-before-API-success consistency bug, insufficient submit-flow test coverage, and incomplete story file list. All were fixed in this pass.

### Findings Resolved

- [x] [HIGH] Enforced explicit post-sign-up redirect to `/cycle-tracking` in code (`SignUp` redirect props), with `.env.example` aligned.
- [x] [HIGH] Changed onboarding submit flow so marked days persist only after successful API save.
- [x] [HIGH] Added real submit-flow unit tests (`first-period-submit.test.ts`) asserting exact selected range is persisted only on API success.
- [x] [MEDIUM] Updated story file list to include all modified source and artifact files.
