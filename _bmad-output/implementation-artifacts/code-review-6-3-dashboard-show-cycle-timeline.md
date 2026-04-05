# Code Review: Story 6.3 — Dashboard show cycle timeline

**Reviewer:** Senior Developer (AI) — Adversarial review  
**Story file:** 6-3-dashboard-show-cycle-timeline.md  
**Story key:** 6-3-dashboard-show-cycle-timeline  
**Date:** 2026-02-12

---

## Git vs Story Discrepancies

**No git repository detected.** File List could not be cross-checked against version control. Review based on story File List and direct inspection of application source only (_bmad/ and _bmad-output/ excluded per workflow).

**Story File List (app source):**
- src/app/(app)/dashboard/page.tsx

---

## Acceptance Criteria Validation

| AC | Requirement | Status | Evidence |
|----|-------------|--------|----------|
| AC1 | Dashboard includes CycleTimeline (Story 6.2) | IMPLEMENTED | Import line 14; render lines 125–127 with state.phase, state.cycleDay |
| AC2 | Cycle view and phase use updated phase logic (Story 6.1) | IMPLEMENTED | getCycleState(effectiveParams); effectiveParams includes params (periodLength) |
| AC3 | Existing cycle view and one action remain; layout clear and minimal | IMPLEMENTED | "Your cycle" and "This week" sections unchanged; timeline inserted in same section |

---

## Task Completion Audit

All five tasks marked [x] are implemented. CycleTimeline is imported, rendered with correct props, placed in "Your cycle" section, and no duplicate phase logic. Task "Add or extend tests if needed" was closed with "no new tests added"; see finding below.

---

## Code Review Findings (5 specific issues)

### MEDIUM — Redundant aria-label on timeline wrapper

**File:** src/app/(app)/dashboard/page.tsx (lines 125–127)

**Issue:** The dashboard wraps CycleTimeline in a `<div className="mt-3" aria-label="Cycle phases">`. The CycleTimeline component’s root `<ul>` already has `aria-label="Cycle phases"`. So the same content is labeled twice (div and ul), which is redundant and can be confusing for assistive tech.

**Recommendation:** Remove `aria-label="Cycle phases"` from the wrapper div; the ul inside CycleTimeline already provides the landmark/label.

---

### MEDIUM — No test that dashboard renders CycleTimeline

**File:** Story 6.3 tasks; test suite

**Issue:** The task "Add or extend tests if needed (e.g. dashboard renders CycleTimeline when params loaded)" was marked done with "No new tests added; existing suite passes". There is no test that asserts the dashboard page renders CycleTimeline or that it renders without throwing when params are present. A small smoke or integration test would guard against future regressions (e.g. someone removing the import or the component).

**Recommendation:** Add a minimal test (e.g. render dashboard with mock params and assert output contains "Cycle phases" or the timeline list, or that the page renders without error). If the project has no dashboard tests today, document as a follow-up or add one in a test file for the dashboard page.

---

### LOW — Wrapper div only adds margin and duplicate label

**File:** src/app/(app)/dashboard/page.tsx (line 125)

**Issue:** The wrapper `<div className="mt-3" aria-label="Cycle phases">` exists only for spacing and the redundant aria-label. If we remove the aria-label (per MEDIUM fix), the div only adds `mt-3`. That’s fine; alternatively, CycleTimeline could accept an optional `className` and be used without a wrapper. Not blocking.

**Recommendation:** After removing the duplicate aria-label, keeping the div for `mt-3` is acceptable. Optional: allow CycleTimeline to accept `className` and render with `className="mt-3"` to avoid an extra wrapper.

---

### LOW — Story File List could note wrapper change

**File:** 6-3-dashboard-show-cycle-timeline.md (File List)

**Issue:** File List says "render with state.phase, state.cycleDay" but doesn’t mention the wrapper div. Minor documentation gap.

**Recommendation:** Optional: add "(wrapped in div with mt-3)" or, after removing aria-label, "(wrapped in div for spacing)" to the File List description.

---

### LOW — Early return when !params: timeline not shown

**File:** src/app/(app)/dashboard/page.tsx (lines 94–99)

**Issue:** When `params` is null, the dashboard returns early with "Taking you to onboarding…" and CycleTimeline is never rendered. This matches AC1 ("user has cycle params loaded"). No bug; worth noting for consistency.

**Recommendation:** None. Document in Dev Notes or leave as-is.

---

## Summary

| Severity | Count |
|----------|--------|
| HIGH     | 0     |
| MEDIUM   | 2     |
| LOW      | 3     |

**Total issues:** 5

---

## Outcome

**Approve (after fixes).** Both MEDIUM issues were fixed: redundant aria-label removed from wrapper div; dashboard page test added (mocks useCycleParams, asserts "Cycle phases" and "Menstruation" in output). Story status set to **done**; sprint-status synced.
