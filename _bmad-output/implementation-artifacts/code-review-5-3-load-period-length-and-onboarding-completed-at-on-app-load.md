# Code Review: 5-3 Load period length and onboarding_completed_at on app load

**Story:** 5-3-load-period-length-and-onboarding-completed-at-on-app-load  
**Reviewer:** Senior Developer (Adversarial)  
**Date:** 2026-02-11  

**Git vs Story:** No git repository in workspace; cannot cross-reference with version control.

---

## Summary

**Issues Found:** 2 High, 4 Medium, 3 Low (9 total)

**Verdict:** ACs are satisfied by existing 5.1/5.2 implementation. Verification claims are accurate. Several documentation, type-safety, and test-coverage gaps should be addressed.

---

## CRITICAL ISSUES

*(None. All tasks marked [x] are actually done; ACs are implemented.)*

---

## HIGH ISSUES

### H1. File List is inaccurate
- **Where:** Story Dev Agent Record → File List  
- **Finding:** File List says "No new or modified files" but the story file itself `_bmad-output/implementation-artifacts/5-3-load-period-length-and-onboarding-completed-at-on-app-load.md` was **created and modified** as part of this story. Implementation artifacts that are deliverables must be listed.
- **Fix:** Add the story file to File List as "Created/Modified".

### H2. No runtime validation of GET response
- **Where:** `src/lib/api/cycle.ts` line 24  
- **Finding:** `getCycleParams()` casts the JSON response as `GetCycleParamsResponse` with no runtime validation. If the API returns malformed data, omits `periodLength`/`onboardingCompletedAt`, or returns wrong types, the client silently gets `undefined` and downstream code may break. TypeScript only checks at compile time.
- **Fix:** Add Zod (or similar) parse of the success response so the API contract is enforced at runtime and fails fast on contract break.

---

## MEDIUM ISSUES

### M1. No automated tests for new fields
- **Where:** Project has no test framework; story did not add tests  
- **Finding:** Definition of Done expects unit/integration tests for core functionality. There are no tests that assert (1) GET /api/me/cycle returns `periodLength` and `onboardingCompletedAt`, or (2) CycleParamsProvider exposes them. Regression risk if someone changes the API or types.
- **Fix:** When a test framework is introduced, add API contract test and/or provider unit test for these fields.

### M2. Duplicate CycleParams type (drift risk)
- **Where:** `src/lib/api/cycle.ts` and `src/lib/cycle/types.ts`  
- **Finding:** `CycleParams` is defined in both files and manually kept in sync. Future edits could cause drift (e.g. add field in one place only) and subtle bugs. No single source of truth.
- **Fix:** Use a single definition (e.g. in `types.ts`) and re-export from `api/cycle.ts`, or generate from a shared schema.

### M3. AC 2 wording vs current behavior
- **Where:** Story AC 2  
- **Finding:** AC says "the client uses periodLength for phase (Epic 6)". Today `getCycleState()` in `phase.ts` does **not** use `periodLength` (it only destructures `lastPeriodStart`, `cycleLength`). So "uses" is true only in the sense "data is available for Epic 6". A strict read could imply phase logic uses it now.
- **Fix:** Add one sentence in Dev Notes: "Phase logic will consume periodLength in Epic 6 (Story 6.1); 5.3 only ensures params expose it."

### M4. Provider does not refetch on auth change
- **Where:** `src/components/providers/CycleParamsProvider.tsx`  
- **Finding:** Fetch runs only on mount (and on explicit refetch). If the user signs in in **another tab**, this tab will not refetch params until reload or navigation. "When they sign in or open the app" could be read as including cross-tab sign-in.
- **Fix:** Document as known limitation, or add auth-state listener to refetch when session changes (e.g. Clerk's useAuth or equivalent).

---

## LOW ISSUES

### L1. phase.ts JSDoc outdated
- **Where:** `src/lib/cycle/phase.ts` getCycleState @param  
- **Finding:** JSDoc says "optional lutealLength" but does not mention `periodLength` or `onboardingCompletedAt`. The type includes them; the function does not use them yet.
- **Fix:** Update JSDoc to: "params may include periodLength (used in Epic 6), onboardingCompletedAt; getCycleState currently uses only lastPeriodStart, cycleLength."

### L2. Success response shape not validated
- **Where:** `src/lib/api/cycle.ts`  
- **Finding:** When `res.ok`, we do not validate that `result.data` has required fields (`lastPeriodStart`, `cycleLength`). If API returned `{ data: {} }`, downstream code would receive undefined and could throw or misbehave.
- **Fix:** Same as H2 (Zod parse); or at minimum check required fields before setting state.

### L3. Story File List format
- **Where:** Story File List section  
- **Finding:** "No new or modified files" is a sentence, not a list of paths. Other stories list paths relative to repo root. Inconsistent.
- **Fix:** List the story file path when it is created/modified; use "No application source files modified" if that's the intent.

---

## AC & Task Verification

| AC / Task | Status | Evidence |
|-----------|--------|----------|
| AC1: App fetches and uses periodLength and onboardingCompletedAt | IMPLEMENTED | GET selects and returns them; getCycleParams returns response; provider stores result.data |
| AC2: Client uses periodLength for phase (Epic 6) and onboardingCompletedAt for title | IMPLEMENTED (title); FORWARD-LOOKING (phase) | Onboarding: isReturningUser = Boolean(params?.onboardingCompletedAt). Phase: params include periodLength for Epic 6 |
| Task 1: Verify GET and types | DONE | route.ts:19, 38–45; cycle.ts:5–7 |
| Task 2: Verify provider exposes on load | DONE | CycleParamsProvider.tsx:43–53, 71 |
| Task 3: Verify onboarding title | DONE | onboarding/page.tsx:21, 82–84 |
| Task 4: Dashboard/phase receive params with periodLength | DONE | types.ts:24–29; dashboard uses useCycleParams() |

---

## Recommendation

- **Status:** Set to **in-progress** until HIGH and MEDIUM are addressed (or explicitly accepted as technical debt).
- **Suggested next steps:** (1) Update File List (H1). (2) Add Zod parse for GET response (H2) or create action item. (3) Add Dev Notes clarification (M3). (4) Add "Review Follow-ups (AI)" with unchecked items for M1, M2, M4, L1, L2, L3 if not fixing now.
