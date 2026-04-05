# Code Review: 5-4 Set your cycle — start period / end period (returning users)

**Story:** 5-4-set-your-cycle-start-period-end-period-returning-users  
**Reviewer:** Senior Developer (Adversarial)  
**Date:** 2026-02-11  

**Git vs Story:** No git repository; cannot cross-reference with version control.

---

## Summary

**Issues Found:** 0 Critical, 2 High, 2 Medium, 3 Low (7 total)

**Verdict:** ACs and tasks are implemented. Timezone, consistency, and test-coverage gaps.

---

## CRITICAL ISSUES

*(None.)*

---

## HIGH ISSUES

### H1. "Today" uses UTC, not local date
- **Where:** `src/app/(app)/onboarding/page.tsx` — `todayISO()` uses `new Date().toISOString().slice(0, 10)`.
- **Finding:** `toISOString()` is in UTC. For users in timezones behind UTC, "today" can be the previous calendar day (e.g. 8pm PST Feb 11 → UTC Feb 12 → we'd record "2025-02-12" when locally it's still Feb 11). Start/End period should use the user's **local calendar date**.
- **Fix:** Use local date: `getFullYear()`, `getMonth()+1`, `getDate()` and format as YYYY-MM-DD.

### H2. If append fails after API success, state is inconsistent
- **Where:** `src/app/(app)/onboarding/page.tsx` — `handleStartPeriod()`: after `res.ok` we call `appendCycleEntryStart(today)` with no try/catch.
- **Finding:** If localStorage is full or append throws, the server has the new lastPeriodStart but client history has no entry. User would see "Start period" again; next Start would create a duplicate server update and a new history entry. No user-visible error.
- **Fix:** Wrap append in try/catch; on failure set error state (e.g. "Cycle updated but local history couldn't be saved. You can continue.") and still redirect, or retry append once.

---

## MEDIUM ISSUES

### M1. "Or chosen date" not implemented
- **Where:** AC: "set last period start to today **(or chosen date)**"; task: "today (or chosen date)".
- **Finding:** Only "today" is supported; there is no date picker for Start or End. Users cannot backdate or pick a date.
- **Fix:** Document as MVP scope (today only) in Dev Notes, or add optional date picker for Start/End.

### M2. openPeriodStart not updated when history changes outside the component
- **Where:** `useEffect` depends on `[isReturningUser, params]`; calls `getCycleHistory()`.
- **Finding:** If the user has two tabs and taps "Start period" in tab A, tab B still shows "Start period" until they navigate or params change. History is in localStorage but the effect doesn't re-run on storage events.
- **Fix:** Optional: listen to `storage` event and re-run history read, or document as known limitation.

---

## LOW ISSUES

### L1. todayISO() duplicated and untested
- **Where:** Defined inline in `onboarding/page.tsx`; not shared, not tested.
- **Finding:** If we fix H1 with local date, the logic should live in one place (e.g. `set-your-cycle.ts`) and have a unit test so timezone behavior is explicit.
- **Fix:** Export `todayISO()` (local date) from set-your-cycle or a small date util; add test; use in page.

### L2. No client-side validation of date in getStartPeriodRequestBody
- **Where:** `src/lib/cycle/set-your-cycle.ts` — `lastPeriodStart` is passed through.
- **Finding:** API validates; if a bug passed a bad string we'd get 400. Could validate YYYY-MM-DD in the helper for earlier feedback.
- **Fix:** Optional: add YYYY-MM-DD check and return error or throw; or keep as-is.

### L3. No component/integration test for Set your cycle flow
- **Where:** Only `set-your-cycle.test.ts` (body builder) and history tests.
- **Finding:** No test that the page calls API with correct body and appends to history when Start is clicked (would require mocking fetch and history).
- **Fix:** Optional: add integration test with mocks when test setup allows.

---

## AC & Task Verification

| AC / Task | Status | Evidence |
|-----------|--------|----------|
| AC1: Tap Start period → API + history | IMPLEMENTED | handleStartPeriod: PUT body from getStartPeriodRequestBody, appendCycleEntryStart |
| AC2: Tap End period; ongoing until End/10d/usual length | IMPLEMENTED | handleEndPeriod: appendCycleEntryEnd; copy explains 10 days / usual length |
| AC3: Start/end append to client history | IMPLEMENTED | appendCycleEntryStart/End used |
| AC4: No cycle/period length inputs for returning user | IMPLEMENTED | isReturningUser branch shows only Start/End buttons |
| AC5: After update, return to dashboard | IMPLEMENTED | router.push("/dashboard") after both handlers |
| All tasks [x] | DONE | History store used; Start/End UI; ongoing copy; tests for body |

---

## Recommendation

- Fix H1 (local date for today) and H2 (try/catch around append, user feedback).
- Address or document M1 (chosen date), M2 (cross-tab).
- L1–L3 optional.

---

## Applied fixes (2026-02-11)

- **H1:** `todayISO()` now uses local date (`getFullYear` / `getMonth` / `getDate`) and is implemented in `src/lib/cycle/set-your-cycle.ts`.
- **H2:** In `handleStartPeriod`, `appendCycleEntryStart(today)` is wrapped in try/catch; on failure we set error "Cycle updated but local history couldn't be saved. You can continue." and still refetch + redirect.
- **L1:** `todayISO()` is exported from `set-your-cycle.ts` and covered by tests in `set-your-cycle.test.ts` (format + local time behavior).
- M1, M2, L2, L3 left as documented action items.
