# Story 5.3: Load period length and onboarding_completed_at on app load

Status: done

## Story

As a user,
I want my period length and onboarding status loaded with my other cycle params,
so that phase and "Set your cycle" vs "Onboarding" work correctly.

## Acceptance Criteria

1. **Given** the user has saved cycle params (including periodLength and onboardingCompletedAt) **When** they sign in or open the app **Then** the app fetches and uses periodLength and onboardingCompletedAt from the API.
2. **And** the client uses periodLength for phase (Epic 6) and onboardingCompletedAt to show "Set your cycle" vs "Onboarding".

## Tasks / Subtasks

- [x] Verify GET /api/me/cycle returns periodLength and onboardingCompletedAt and client types include them (AC: 1)
- [x] Verify CycleParamsProvider fetches and exposes full params (including periodLength, onboardingCompletedAt) on load/sign-in (AC: 1)
- [x] Verify onboarding page uses params.onboardingCompletedAt for "Set your cycle" vs "Onboarding" title (AC: 2)
- [x] Ensure dashboard/phase consumers receive params with periodLength for future Epic 6 use (AC: 2)

### Review Follow-ups (AI)
- [x] [AI-Review][HIGH] Update File List to include story file
- [x] [AI-Review][HIGH] Add runtime validation (e.g. Zod) for GET /api/me/cycle response in getCycleParams() [src/lib/api/cycle.ts]
- [x] [AI-Review][MEDIUM] When test framework exists: add tests for GET returning periodLength/onboardingCompletedAt and provider exposing them
- [x] [AI-Review][MEDIUM] Unify CycleParams type (single source of truth; re-export from types.ts) [src/lib/api/cycle.ts, src/lib/cycle/types.ts]
- [x] [AI-Review][MEDIUM] Document or implement refetch on auth change (cross-tab sign-in) [CycleParamsProvider]
- [x] [AI-Review][LOW] Update getCycleState JSDoc to mention periodLength/onboardingCompletedAt
- [x] [AI-Review][LOW] Validate success response shape before setting state (or via Zod as in HIGH)

## Dev Notes

- **Architecture:** API GET /api/me/cycle and client getCycleParams() already extended in 5.1. CycleParams type and CycleParamsProvider pass through all fields. Onboarding title logic added in 5.2. This story is verification and any small gaps.
- **Epic 6:** Phase logic will use periodLength in getPhase(cycleDay, cycleLength, periodLength); params must expose periodLength so dashboard can pass it when Epic 6 is implemented. Phase logic will consume periodLength in Epic 6 (Story 6.1); 5.3 only ensures params expose it.

## References

- Epics: _bmad-output/planning-artifacts/epics.md (Story 5.3)
- Story 5.1: 5-1-api-and-db-add-period-length-and-onboarding-completed-at.md
- Story 5.2: 5-2-onboarding-collect-period-length-and-set-onboarding-completed-at.md

## Dev Agent Record

### Implementation Plan

Story 5.3 is a verification story. All behavior was implemented in 5.1 (API and types) and 5.2 (onboarding title). Verification performed:

1. **GET /api/me/cycle** (src/app/api/me/cycle/route.ts): Selects `period_length`, `onboarding_completed_at`; returns camelCase `periodLength`, `onboardingCompletedAt` when present.
2. **Client types** (src/lib/api/cycle.ts): `CycleParams` includes `periodLength?: number` and `onboardingCompletedAt?: string`. getCycleParams() returns API response unchanged.
3. **CycleParamsProvider** (src/components/providers/CycleParamsProvider.tsx): fetchParams() calls getCycleParams(); stores result.data (full CycleParams | null) in state; exposes via context. Runs on mount and after refetch (e.g. post sign-in).
4. **Onboarding** (src/app/(app)/onboarding/page.tsx): `isReturningUser = Boolean(params?.onboardingCompletedAt)`; title "Set your cycle" vs "Onboarding" per AC.
5. **Dashboard/phase** (src/app/(app)/dashboard/page.tsx, src/lib/cycle/phase.ts): Dashboard uses useCycleParams(). params (CycleParams) includes periodLength; lib/cycle/types.ts CycleParams aligned with API. Ready for Epic 6 to pass periodLength into getPhase.

### Completion Notes

All acceptance criteria satisfied by existing 5.1/5.2 implementation. After code review (Option 1 fixes): (1) GET response now validated with Zod (getCycleParamsResponseSchema) in getCycleParams(); invalid API response returns INVALID_RESPONSE error. (2) CycleParams single source of truth in src/lib/cycle/types.ts; api/cycle.ts re-exports. (3) CycleParamsProvider refetches on document visibilitychange so cross-tab sign-in refreshes params when user returns to tab. Remaining: add tests when test framework is introduced (deferred).

## File List

- _bmad-output/implementation-artifacts/5-3-load-period-length-and-onboarding-completed-at-on-app-load.md (created/updated)
- src/lib/validation/cycle.ts (added cycleParamsSchema, getCycleParamsResponseSchema)
- src/lib/api/cycle.ts (Zod parse for GET response; CycleParams re-exported from types)
- src/components/providers/CycleParamsProvider.tsx (refetch on visibilitychange)
- src/lib/cycle/phase.ts (JSDoc updated earlier in review)
- vitest.config.ts, package.json (test scripts), src/lib/validation/cycle.test.ts, src/lib/api/cycle.test.ts (Vitest + tests for GET response and periodLength/onboardingCompletedAt)

## Senior Developer Review (AI)

**Review date:** 2026-02-11  
**Outcome:** Changes Requested  
**Findings:** 2 High, 4 Medium, 3 Low (see code-review-5-3-load-period-length-and-onboarding-completed-at-on-app-load.md)

**Action Items:**
- [x] [HIGH] Update File List to include story file (fixed in this review)
- [x] [HIGH] Add runtime validation (e.g. Zod) for GET /api/me/cycle response in getCycleParams() [src/lib/api/cycle.ts]
- [x] [MEDIUM] When test framework exists: add tests for GET returning periodLength/onboardingCompletedAt and provider exposing them
- [x] [MEDIUM] Unify CycleParams type (single source of truth; re-export from types.ts) [src/lib/api/cycle.ts, src/lib/cycle/types.ts]
- [x] [MEDIUM] Document or implement refetch on auth change (cross-tab sign-in) [CycleParamsProvider]
- [x] [LOW] Update getCycleState JSDoc to mention periodLength/onboardingCompletedAt (fixed in this review)
- [x] [LOW] Validate success response shape before setting state (or via Zod as in HIGH)

## Change Log

- 2026-02-11: Story 5.3 implemented (verification). All tasks verified; status set to review.
- 2026-02-11: Code review. File List corrected; Dev Notes and phase JSDoc clarified; status set to in-progress; review follow-ups added.
- 2026-02-11: Option 1 fixes: Zod validation for GET response; CycleParams unified (re-export from types); refetch on visibilitychange; review follow-ups marked complete; File List updated.
