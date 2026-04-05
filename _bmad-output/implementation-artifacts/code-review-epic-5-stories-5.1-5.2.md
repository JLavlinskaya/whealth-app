# Code review: Epic 5 — Stories 5.1 & 5.2

**Scope:** API/DB period_length & onboarding_completed_at (5.1), Onboarding collect period length & set onboarding_completed_at (5.2).  
**Reviewed:** API route, validation, migration, onboarding page, types.

---

## What’s good

- **API (5.1):** GET/PUT consistently return and accept `periodLength` and `onboardingCompletedAt`; optional fields use conditional spread so they’re omitted when null. Auth and validation (400/401) are unchanged and correct.
- **Validation:** `periodLength` 1–10 and `onboardingCompletedAt` (date/datetime string) are validated; Zod schema stays the single source of truth for the PUT body.
- **Migration:** Additive only (`add column if not exists`), with check constraint and comments; safe to run on existing DBs.
- **Onboarding (5.2):** Period length field is required, validated, and sent in the PUT body. First-time completion is detected via `!params?.onboardingCompletedAt` and `onboardingCompletedAt` is set once. Title correctly switches to “Set your cycle” when `params?.onboardingCompletedAt` is set.
- **Error handling:** Onboarding shows the first relevant field error; API returns a single validation message with a clear priority order.

---

## Fix applied

- **Type consistency:** `src/lib/cycle/types.ts` had a `CycleParams` type that did not include `periodLength` or `onboardingCompletedAt`. It was updated to match the API shape so that phase/analytics and future Story 6.1 (phase using periodLength) use a single, consistent type.

---

## Suggestions (non-blocking)

1. **Validation error message (API):** The long ternary chain in the PUT handler could be replaced with a small helper, e.g. `function firstError(fieldErrors: Record<string, string[] | undefined>, keys: string[]): string`, to make the priority order explicit and easier to extend.
2. **Onboarding pre-fill:** When `params` is already loaded (returning user), consider initializing `lastPeriodStart`, `cycleLength`, and `periodLength` from `params` so the form is pre-filled. Not required for 5.2; can be a follow-up.
3. **Phase logic:** `src/lib/cycle/phase.ts` still uses a fixed menstrual phase (days 1–5). Story 6.1 will switch to `periodLength` (menstrual = 1–periodLength). No change needed in this review.

---

## Security & privacy

- No new server-side storage of sensitive data; only additional sync fields.  
- `onboardingCompletedAt` is a timestamp only; no PII.  
- Auth and error responses unchanged; no new information leakage.

---

## Summary

Implementation matches the acceptance criteria for 5.1 and 5.2. One change was made: align `CycleParams` in `src/lib/cycle/types.ts` with the API. Remaining suggestions are optional improvements.
