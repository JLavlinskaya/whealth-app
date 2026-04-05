# Story 2.3: Load cycle params on app load and after login (cross-device)

Status: done

## Story

As a user on a new device,
I want my saved cycle parameters loaded after I sign in,
so that I see the same cycle view and action without re-entering data.

## Acceptance Criteria

1. **Given** the user has previously saved cycle params **When** they sign in (or open the app while already signed in) **Then** the app fetches cycle params from the API (GET).
2. **And** the client uses these params for cycle day, phase, and action (no full history stored on server).
3. **And** if no params exist, the user is guided to onboarding.
4. **And** loading and error states are handled (e.g. retry for network, clear message for 4xx).

## Tasks / Subtasks

- [x] API client GET /api/me/cycle in src/lib/api/cycle.ts with CycleParams type (AC: 1)
- [x] CycleParamsProvider: fetch on mount, provide params via context (AC: 1, 2)
- [x] Redirect to /onboarding when params are null (when not already on onboarding) (AC: 3)
- [x] Loading state: "Loading your cycle settings…" (AC: 4)
- [x] Error state: message + "Try again" button to refetch (AC: 4)
- [x] Onboarding calls refetch() after successful save so dashboard has params (AC: 2)

## Dev Notes

- **Architecture:** Context for "current user + cycle params" after load (per architecture). Provider in (app) layout so all protected routes get one fetch. Cycle/phase logic will consume params in Epic 3.
- **Cross-device:** Same GET runs when user opens app on any device after sign-in; no full history on server.

### References

- Epics: _bmad-output/planning-artifacts/epics.md (Story 2.3)
- API: GET /api/me/cycle (Story 2.1)

## Dev Agent Record

### Completion Notes List

- Added getCycleParams() and CycleParams type in src/lib/api/cycle.ts. CycleParamsProvider fetches on mount, provides params/loading/error/refetch via context; redirects to /onboarding when params are null (except when already on onboarding); shows loading and error-with-retry UI. Provider wraps (app) layout main content. Onboarding refetches after successful PUT so dashboard receives updated params. useCycleParams() hook for consumers (e.g. dashboard in Story 3.3).

### File List

- src/lib/api/cycle.ts, src/components/providers/CycleParamsProvider.tsx, src/app/(app)/layout.tsx, src/app/(app)/onboarding/page.tsx
