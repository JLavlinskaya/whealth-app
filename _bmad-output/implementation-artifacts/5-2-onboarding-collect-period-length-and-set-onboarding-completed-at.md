# Story 5.2: Onboarding — collect period length and set onboarding_completed_at

Status: done

## Story

As a new user,
I want to enter my usual period length on onboarding, and have the app remember that I completed onboarding,
so that my phase uses my real period length and returning flows show "Set your cycle."

## Acceptance Criteria

1. **Given** the user is in the onboarding flow (first time) **When** they enter last period, cycle length, and **usual period length** (e.g. 1–10 days) **Then** on first successful submit, **onboardingCompletedAt** is set (client sends it, API persists it).
2. **And** cycle params including periodLength are saved; user is redirected to dashboard.
3. **And** when they later open the same flow, the app shows "Set your cycle" (title/label) because onboarding_completed_at is set.

## Tasks / Subtasks

- [x] Add period length field (1–10 days) to onboarding form with validation (AC: 1)
- [x] On first successful submit send onboardingCompletedAt (e.g. new Date().toISOString()) in PUT body (AC: 1)
- [x] Include periodLength in PUT body; redirect to dashboard on success (AC: 2)
- [x] Page title: "Set your cycle" when params.onboardingCompletedAt is set, "Onboarding" when not (AC: 3)

## References

- Epics: _bmad-output/planning-artifacts/epics.md (Story 5.2)
- Story 5.1: 5-1-api-and-db-add-period-length-and-onboarding-completed-at.md
