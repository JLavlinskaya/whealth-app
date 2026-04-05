# Code Review: Story 6.1 — Phase logic use period length (menstrual = 1–periodLength)

**Reviewer:** Senior Developer (AI) — Adversarial review  
**Story file:** 6-1-phase-logic-use-period-length-menstrual-1-period-length.md  
**Story key:** 6-1-phase-logic-use-period-length-menstrual-1-period-length  
**Date:** 2026-02-12

---

## Git vs Story Discrepancies

**No git repository detected.** File List could not be cross-checked against version control. Review is based on story File List and direct inspection of application source only (_bmad/ and _bmad-output/ excluded per workflow).

**Story File List (app source):**
- src/lib/cycle/phase.ts
- src/lib/cycle/phase.test.ts

---

## Acceptance Criteria Validation

| AC | Requirement | Status | Evidence |
|----|-------------|--------|----------|
| AC1 | Function in phase.ts accepts periodLength (e.g. getPhase(cycleDay, cycleLength, periodLength)) | IMPLEMENTED | getPhaseFromCycleDay(cycleDay, cycleLength, periodLength = 5); getCycleState passes params.periodLength ?? 5 |
| AC2 | Menstrual = 1–periodLength; follicular, ovulatory, luteal per architecture | IMPLEMENTED | phase.ts:29 `if (cycleDay <= periodLength) return "menstrual"`; boundaries 13, 16, luteal rest |
| AC3 | Logic client-only and pure; no server calls | IMPLEMENTED | No fetch/import of API; pure functions only |
| AC4 | Existing call sites pass periodLength (default ok) | IMPLEMENTED | Dashboard uses getCycleState(effectiveParams); params from API include periodLength |

---

## Task Completion Audit

All five tasks marked [x] are implemented and evidenced in code (see AC validation and file review).

---

## Code Review Findings (3–10 specific issues)

### MEDIUM — Invalid `periodLength` not defended in phase layer

**File:** src/lib/cycle/phase.ts

**Issue:** `getPhaseFromCycleDay` and `getCycleState` accept any number for `periodLength`. The API/validation layer (e.g. `src/lib/validation/cycle.ts`) constrains periodLength to 1–10, but the phase module does not. If callers ever pass 0 or negative (e.g. bug, test, or future code path), behavior is wrong: e.g. `getPhaseFromCycleDay(1, 28, 0)` → day 1 is follicular (1 <= 0 is false), which contradicts “day 1 = menstrual”.

**Recommendation:** Defensively clamp or validate `periodLength` in the phase layer (e.g. ensure `periodLength >= 1` and optionally `<= cycleLength` or a max like 14) so the library is robust regardless of caller.

---

### MEDIUM — JSDoc incorrectly states “UTC date”

**File:** src/lib/cycle/phase.ts (around line 40)

**Issue:** The JSDoc for `getCycleState` says the reference date is “UTC date used for ‘today’”, but the implementation uses `referenceDate.getFullYear()`, `getMonth()`, and `getDate()` — which are **local** time getters. So “today” is local date, not UTC. This can mislead maintainers or cause subtle bugs if someone assumes UTC.

**Recommendation:** Change the JSDoc to state that the reference is interpreted as **local** date (start of day in local timezone), or document that “today” is the local calendar day.

---

### MEDIUM — Test date construction is timezone-dependent

**File:** src/lib/cycle/phase.test.ts (e.g. lines 68, 72, 83, 85)

**Issue:** Tests use `new Date("2026-01-08T12:00:00")`. In JavaScript this is parsed as **local** time. In CI or on machines in different timezones, the resulting calendar day can differ (e.g. UTC+13 could make it Jan 9), causing flaky tests.

**Recommendation:** Use explicit local-date construction, e.g. `new Date(2026, 0, 8)` (month 0 = January), so the intended calendar day is unambiguous across environments.

---

### LOW — No tests for invalid or edge `periodLength`

**File:** src/lib/cycle/phase.test.ts

**Issue:** Tests cover periodLength 3, 5 (default), and 7 but not 0, negative, or values &gt; cycleLength. That leaves lib behavior for invalid inputs unspecified and unguarded by tests if you later add validation/clamping.

**Recommendation:** Add tests for periodLength 0 (and optionally negative) to document expected behavior or assert clamping; optionally test periodLength &gt; 13 (e.g. follicular phase empty).

---

### LOW — Fallback return when `parseDate` fails doesn’t mention `periodLength`

**File:** src/lib/cycle/phase.ts (lines 49–55, 64–65)

**Issue:** When `lastPeriodStart` is invalid or `daysSinceStart < 0`, the function returns a fixed `phase: "menstrual"` and `cycleDay: 1` without using `params.periodLength`. Behavior is consistent (always “day 1 menstrual”) and acceptable; the only gap is that JSDoc doesn’t state that fallbacks ignore periodLength.

**Recommendation:** In the JSDoc for `getCycleState`, add a short note that when the last period start is invalid or in the future, the result is a default state (day 1, menstrual) and periodLength is not used.

---

## Summary

| Severity | Count |
|----------|--------|
| HIGH     | 0     |
| MEDIUM   | 3     |
| LOW      | 2     |

**Total issues:** 5

---

## Outcome

**Approve (after fixes).** All MEDIUM and LOW issues were fixed automatically: periodLength clamping, JSDoc corrections, timezone-safe tests, invalid periodLength tests. Story status set to **done**; sprint-status synced.
