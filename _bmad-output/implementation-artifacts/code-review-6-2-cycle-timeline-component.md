# Code Review: Story 6.2 — Cycle timeline component (phases with current highlighted)

**Reviewer:** Senior Developer (AI) — Adversarial review  
**Story file:** 6-2-cycle-timeline-component-phases-with-current-highlighted.md  
**Story key:** 6-2-cycle-timeline-component-phases-with-current-highlighted  
**Date:** 2026-02-12

---

## Git vs Story Discrepancies

**No git repository detected.** File List could not be cross-checked against version control. Review based on story File List and direct inspection of application source only (_bmad/ and _bmad-output/ excluded per workflow).

**Story File List (app source):**
- src/lib/cycle/format.ts
- src/lib/cycle/format.test.ts
- src/components/cycle/CycleTimeline.tsx
- src/components/cycle/CycleTimeline.test.tsx
- src/app/(app)/dashboard/page.tsx

---

## Acceptance Criteria Validation

| AC | Requirement | Status | Evidence |
|----|-------------|--------|----------|
| AC1 | Four phases in order: Menstruation → Follicular → Ovulatory → Luteal | **PARTIAL** | Order and list correct; first phase displays **"Menstrual"** not **"Menstruation"** per epics/AC |
| AC2 | Current phase visually highlighted | IMPLEMENTED | border/background + aria-current, aria-label |
| AC3 | Client-side only; no API | IMPLEMENTED | Props only; no fetch |
| AC4 | Readable and minimal | IMPLEMENTED | Tailwind, neutral palette, simple list |

---

## Task Completion Audit

All six tasks marked [x] are implemented. Evidence: CycleTimeline.tsx (props, PHASE_ORDER, labels, highlight, a11y, Tailwind); format.ts; tests for order and formatPhaseName.

---

## Code Review Findings (5 specific issues)

### HIGH — First phase label is "Menstrual" not "Menstruation"

**File:** src/lib/cycle/format.ts (and thus CycleTimeline + dashboard)

**Issue:** AC1 and epics explicitly require the timeline to display **"Menstruation → Follicular → Ovulatory → Luteal"**. The code uses `formatPhaseName("menstrual")` which returns **"Menstrual"**. So the first phase is shown as "Menstrual", which does not match the product wording.

**Recommendation:** Map the first phase to the display name "Menstruation" (e.g. in format.ts: if phase === "menstrual" return "Menstruation"; else return capitalize; or a small phase-to-label map). Then update tests to expect "Menstruation".

---

### MEDIUM — format.ts JSDoc is misleading

**File:** src/lib/cycle/format.ts

**Issue:** The JSDoc says "Menstrual → Menstruation handled by caller if needed". No caller does this; the timeline and dashboard both show "Menstrual". So the comment suggests behavior that does not exist and can confuse future changes.

**Recommendation:** Remove or correct the JSDoc once the first-phase label is fixed (e.g. "Returns human-readable phase label; 'menstrual' → 'Menstruation', others capitalized.").

---

### MEDIUM — No component render test

**File:** src/components/cycle/CycleTimeline.test.tsx

**Issue:** Tests cover PHASE_ORDER and formatPhaseName only. No test actually renders CycleTimeline or asserts that the current phase gets the highlighted styling or aria-current. So regressions in the component (e.g. wrong class or missing aria) would not be caught. Story constrained to Vitest-only (no RTL), but a minimal render (e.g. renderToStaticMarkup or Vitest + jsdom if React is available) could assert that output includes the current phase label and an aria-current attribute.

**Recommendation:** If feasible without adding RTL, add a small test that renders CycleTimeline with a given phase and asserts the output contains the expected label and aria-current; otherwise document the limitation and consider adding RTL in a later story.

---

### LOW — formatPhaseName("") returns ""

**File:** src/lib/cycle/format.ts

**Issue:** For an empty string, `formatPhaseName("")` returns `""`. CycleTimeline only passes values from PHASE_ORDER (never empty), so this is not a runtime bug today, but the function is public and could be called with empty string elsewhere, yielding an unhelpful label.

**Recommendation:** Optionally add a guard: if (!phase) return ""; or return a fallback like "Unknown" to keep the API defensive.

---

### LOW — Redundant aria-label vs visible text for current item

**File:** src/components/cycle/CycleTimeline.tsx

**Issue:** The current phase item has both visible text `{formatPhaseName(p)}` and `aria-label={formatPhaseName(p)} (current)`. Screen readers may announce both. Not wrong, but slightly redundant.

**Recommendation:** Optional: use `aria-current="true"` only and let the visible text be the label, or keep aria-label for "(current)" and use a shorter visible label. Low priority.

---

## Summary

| Severity | Count |
|----------|--------|
| HIGH     | 1     |
| MEDIUM   | 2     |
| LOW      | 2     |

**Total issues:** 5

---

## Outcome

**Approve (after fixes).** All HIGH and MEDIUM issues were fixed: formatPhaseName now returns "Menstruation" for "menstrual"; JSDoc updated; empty-string guard added; component render test added (renderToStaticMarkup). Story status set to **done**; sprint-status synced.
