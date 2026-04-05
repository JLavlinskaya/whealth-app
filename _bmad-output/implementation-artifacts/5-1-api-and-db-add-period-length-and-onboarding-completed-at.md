# Story 5.1: API and DB — add period_length and onboarding_completed_at

Status: done

## Story

As a signed-in user,
I want my usual period length and onboarding completion status saved and loaded from the server,
so that the app can compute phase with my period length and show "Set your cycle" for returning users.

## Acceptance Criteria

1. **Given** Epic 2 API and DB exist **When** we extend them per architecture 2026-02-11 **Then** the API accepts and returns **periodLength** (number, e.g. 1–10) and **onboardingCompletedAt** (timestamp/date) in addition to existing fields.
2. **And** the database stores **period_length** and **onboarding_completed_at** per user (e.g. in user_cycle_settings).
3. **And** API validates periodLength (e.g. 1–10); returns 400 with `{ error: { code, message } }` on validation failure.
4. **And** no cycle history endpoints are added.

## Tasks / Subtasks

- [x] Add DB migration: period_length, onboarding_completed_at on user_cycle_settings (AC: 2)
- [x] Extend Zod schema: periodLength 1–10, optional onboardingCompletedAt (AC: 1, 3)
- [x] GET /api/me/cycle: select and return periodLength, onboardingCompletedAt (AC: 1)
- [x] PUT /api/me/cycle: accept and persist periodLength, onboardingCompletedAt; validate periodLength (AC: 1, 3)
- [x] Update CycleParams type and client (AC: 1)

## References

- Epics: _bmad-output/planning-artifacts/epics.md (Story 5.1)
- Architecture: _bmad-output/planning-artifacts/architecture-whealth-app.md
