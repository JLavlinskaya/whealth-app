# Story 11.4: Gap rules — on mark auto-fill < 7 days; on unmark one period with a gap

Status: done

## Story

As a developer,
I want gap rules applied when the user marks or unmarks a day: on mark auto-fill gaps < 7 days; on unmark keep one period with a gap (no split into two cycles),
so that data matches the product rules from brainstorming.

## Acceptance Criteria

1. **Given** the user marks a day and that creates a gap < 7 days between two marked stretches  
   **When** we persist the change  
   **Then** we silently add all days in the gap to marked days (auto-fill)  
2. **Given** the user unmarks a day in the middle of a period  
   **When** we persist the change  
   **Then** we keep it as one period with a gap (do not split into two cycles); cycle boundaries stay with first/last marked day of the stretch

## Tasks / Subtasks

- [x] On mark: detect if new mark creates a gap < 7 days between two marked stretches; if so, add all days in gap to marked days (AC: #1)
- [x] Auto-fill is silent (no UI message) per Solution Matrix (AC: #1)
- [x] On unmark: remove only that day; do not split into two cycles — same cycle has one period with a gap (AC: #2)
- [x] Derivation (11.2) and recalc (11.3) must represent one period with gap (e.g. one row in history with period start/end spanning or listing segments) (AC: #2)
- [x] Add tests: mark day creating 3-day gap → 3 days auto-filled; unmark middle day → one period with gap, cycle boundaries unchanged

### Review Follow-ups (AI)

- [x] [AI-Review][MEDIUM] Duplicate groupIntoStreaks in gap-rules and derive-cycles; share or export from one module [gap-rules.ts, derive-cycles.ts]
- [x] [AI-Review][MEDIUM] Add test: applyGapAutoFillOnMark with multiple gaps (e.g. two gaps both filled) [gap-rules.test.ts]
- [x] [AI-Review][LOW] File List: sprint-status 11-4 review not in-progress [story File List]
- [x] [AI-Review][LOW] Document or share MAX_GAP constant (gap-rules vs derive-cycles both 6) [gap-rules.ts, derive-cycles.ts]
- [x] [AI-Review][LOW] JSDoc: applyGapAutoFillOnMark filters invalid dates from input [gap-rules.ts]
- [x] [AI-Review][LOW] Add test: applyGapAutoFillOnMark filters invalid date strings [gap-rules.test.ts]

## Dev Notes

- **Source:** Brainstorming 2026-02-13 — Tree 1 (mark + gap auto-fill), Tree 2 (unmark = one period with a gap).
- **Gap < 7 days:** Strictly less than 7 (e.g. 1–6 days between stretches). Exactly 7 days = no auto-fill (product rule).
- **One period with a gap:** History (Epic 13) shows one row per cycle; period may have gap in calendar; display format TBD in 13.1.

### References

- [Source: _bmad-output/planning-artifacts/epics.md — Epic 11, Story 11.4]
- [Source: _bmad-output/brainstorming/brainstorming-session-2026-02-13.md — Tree 1, Tree 2, constraint gap rules]

---

## Change Log

- 2026-02-13: Story implemented. gap-rules.ts: applyGapAutoFillOnMark (gap < 7 days); integrated into recalc on mark path. Unmark path unchanged; 11.2 derivation already merges small gaps. 7 gap-rules tests, 2 recalc integration tests; existing recalc test updated for auto-fill.
- 2026-02-13: Code review fixes: export groupIntoStreaks and MAX_GAP_DAYS_ONE_PERIOD from derive-cycles; gap-rules reuses them (DRY). JSDoc for invalid-date filtering; tests for multiple gaps and invalid input. 9 gap-rules tests; 182 tests total.

---

## Developer Context (for Dev Agent)

### Epic and story context

- **Epic 11:** Data model & cycle engine. Story 11.4 implements gap behavior; 11.3 recalc runs after 11.4 rules; 11.2 derivation must support "one period with gap" (single cycle, one menstruation range possibly with gap).
- **Dependencies:** 11.1 (store), 11.2 (derive), 11.3 (recalc). Apply gap rules inside the change path before recalc.

### Technical requirements

- Mark path: after adding one day, find consecutive marked stretches; if two stretches are now separated by 1–6 days, add those days to marked days.
- Unmark path: remove only the one day; derivation in 11.2 should still produce one cycle with one period (period may have gap: first marked day to last marked day, with unmarked days in between).
- History display of "period with gap" (e.g. "3–5 and 8–10" or "3–10") can be defined in Epic 13; this story ensures data model supports it.

### Testing requirements

- Unit tests: mark creating gap 1, 3, 6 days → all filled; mark creating gap 7 days → no fill; unmark middle → one cycle one period in derived output.

---

## Dev Agent Record

### Completion Notes List

- Implemented gap rules in `src/lib/cycle/gap-rules.ts`: `applyGapAutoFillOnMark(markedDays)` finds consecutive stretches, and for any two stretches separated by 1–6 days adds all days in the gap (gap < 7; exactly 7 days = no fill). Auto-fill is silent (no UI).
- Integrated into recalc: in `recalcOnMarkUnmark`, after `applyMarkUnmarkToMarkedDays`, when `action === "mark"` we call `applyGapAutoFillOnMark(newMarkedDays)` before derivation and persist. Unmark path unchanged; 11.2 derivation already merges streaks with gap < 7 into one period with a gap.
- Tests: 9 unit tests in gap-rules.test.ts (1-, 3-, 6-day gap filled; 7-day not filled; no gap/single/empty); 2 integration tests in recalc.test.ts (mark creating 3-day gap → 3 days auto-filled; unmark middle → one cycle one period). Updated existing recalc “mark” test to expect auto-filled result. Full suite 182 tests pass. Code review: gap-rules imports groupIntoStreaks and MAX_GAP_DAYS_ONE_PERIOD from derive-cycles (DRY); 9 gap-rules tests (multiple gaps, invalid-date).

### File List

- src/lib/cycle/gap-rules.ts (new; post-review: imports groupIntoStreaks, MAX_GAP_DAYS_ONE_PERIOD from derive-cycles)
- src/lib/cycle/gap-rules.test.ts (new; + multiple gaps, invalid-date tests)
- src/lib/cycle/derive-cycles.ts (modified — export groupIntoStreaks, MAX_GAP_DAYS_ONE_PERIOD)
- src/lib/cycle/recalc.ts (modified — gap auto-fill on mark)
- src/lib/cycle/recalc.test.ts (modified — gap tests + updated mark test)
- _bmad-output/implementation-artifacts/sprint-status.yaml (modified — 11-4)
- _bmad-output/implementation-artifacts/11-4-gap-rules-mark-auto-fill-unmark-one-period-with-gap.md (modified — tasks, status, Dev Agent Record, File List, Change Log, review follow-ups)

---

## Senior Developer Review (AI)

**Review date:** 2026-02-13  
**Outcome:** Approve (after fixes)  
**Scope:** Application source only (src/); _bmad/ and _bmad-output/ excluded per workflow. All MEDIUM and LOW items fixed automatically (2026-02-13).

### Summary

- **Git vs story:** Repo fully untracked; story File List matches claimed application files (gap-rules.ts, gap-rules.test.ts, recalc.ts, recalc.test.ts).
- **ACs:** Both acceptance criteria implemented (mark → auto-fill gap < 7; unmark → one period with gap via 11.2).
- **Tasks:** All five tasks evidenced in code.
- **Issues found:** 2 Medium, 4 Low (adversarial minimum met).

### Action Items

- [x] **[MEDIUM]** Duplicate streak logic: `groupIntoStreaks` is duplicated in `gap-rules.ts` and `derive-cycles.ts`. Same consecutive-day grouping; DRY violation. Consider exporting from a shared module (e.g. `date.ts` or `streaks.ts`) or from derive-cycles and reusing in gap-rules. [gap-rules.ts:13–30, derive-cycles.ts:24–41]
- [x] **[MEDIUM]** No test for multiple gaps: `applyGapAutoFillOnMark` fills all gaps < 7 in one call (loop over adjacent streaks). No test asserts that two or more gaps are both filled (e.g. marked days [Jan 1–2, Jan 5, Jan 10–11] → Jan 3–4 and Jan 6–9 filled). [gap-rules.test.ts]
- [x] **[LOW]** File List said "11-4 in-progress" for sprint-status; actual status is review. Minor doc fix. [story File List]
- [x] **[LOW]** Two magic constants: `MAX_GAP_DAYS_AUTO_FILL` (gap-rules) and `MAX_GAP_DAYS_ONE_PERIOD` (derive-cycles) both equal 6 and encode the same product rule. Document that they must stay in sync, or share a single constant. [gap-rules.ts:11, derive-cycles.ts:11]
- [x] **[LOW]** JSDoc for `applyGapAutoFillOnMark` does not state that invalid date strings in `markedDays` are filtered out (not thrown). [gap-rules.ts:32–39]
- [x] **[LOW]** No test that `applyGapAutoFillOnMark` filters invalid dates from input (e.g. one invalid string in array). [gap-rules.test.ts]
