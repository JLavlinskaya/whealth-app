# Story 2.2: Onboarding — collect last period and cycle length

Status: done

## Story

As a new user,
I want to enter my last period date and usual cycle length on onboarding,
so that the app can show my phase and weekly action.

## Acceptance Criteria

1. **Given** the user is signed in and has not yet set cycle params (or is on onboarding by choice) **When** the user opens the onboarding flow **Then** they can enter last period start date (date picker or input) and usual cycle length (number, e.g. 21–45).
2. **And** client-side validation prevents invalid values.
3. **And** on submit, cycle params are sent to the API (PUT) and saved.
4. **And** on success, the user is redirected to the dashboard (or cycle view).
5. **And** errors from the API are shown (e.g. inline or toast) without exposing sensitive data.

## Tasks / Subtasks

- [x] Onboarding page: form with last period start (date input) and cycle length (number 21–45) (AC: 1)
- [x] Client-side validation using existing Zod schema in src/lib/validation/cycle.ts (AC: 2)
- [x] On submit: PUT /api/me/cycle with validated body (AC: 3)
- [x] On success: redirect to /dashboard and router.refresh() (AC: 4)
- [x] On API error: show generic inline message from error.message (AC: 5)

## Dev Notes

- **Architecture:** Onboarding under `src/app/(app)/onboarding/`; form is client component; uses same validation as API (Zod); no sensitive data in error messages.
- **Optional:** Luteal length can be added later; Story 2.2 focuses on last period + cycle length.

### References

- Epics: _bmad-output/planning-artifacts/epics.md (Story 2.2)
- API: GET/PUT /api/me/cycle (Story 2.1)

## Dev Agent Record

### Completion Notes List

- Onboarding page implemented as client component with date input for last period start and number input for cycle length (21–45). Validation via putCycleParamsSchema before submit. PUT /api/me/cycle on submit; redirect to /dashboard on success; inline error message from API error.message on failure. No sensitive data in error display.

### File List

- src/app/(app)/onboarding/page.tsx
