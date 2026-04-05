# Story 11.2: Derive cycles from marked days

Status: done

## Story

As a developer,
I want cycle boundaries derived from marked days (last menstrual day = end of cycle; next day = first of new cycle),
so that we never store cycle ranges as source of truth and can recalc on any change.

## Acceptance Criteria

1. **Given** a set of marked days  
   **When** we compute cycles  
   **Then** last day of a menstruation streak = last day of that cycle; the day after = first day of new cycle  
   **And** cycles are derived on read / after each change, not stored as primary data  
   **And** typical cycle length is used where needed for recalc scope (past edits)

## Tasks / Subtasks

- [x] Implement derivation: from marked days → list of cycles with start/end and menstruation start/end (AC: #1)
- [x] Rule: last menstrual day of a streak = end of that cycle; next calendar day = start of new cycle (AC: #1)
- [x] Derive on read or after each change; do not persist derived cycles as source of truth (AC: #1)
- [x] Use typical cycle length (from existing params) where recalc scope needs it for past edits (AC: #1)
- [x] Add unit tests: given marked days, assert derived cycle boundaries

## Dev Notes

- **Source:** Brainstorming 2026-02-13 — cycle = last menstrual day → next day new cycle.
- **Input:** Marked days from Story 11.1. **Output:** Derived cycles (e.g. `{ cycleStart, cycleEnd, periodStart, periodEnd }[]`).
- Typical cycle length: existing user_cycle_settings / cycle params (cycle length); use for recalc scope in 11.3.

### References

- [Source: _bmad-output/planning-artifacts/epics.md — Epic 11, Story 11.2]
- [Source: _bmad-output/brainstorming/brainstorming-session-2026-02-13.md — Phase 3 recalc rule]

---

## Change Log

- 2026-02-13: Story implemented. Pure derivation from marked days; DerivedCycle type; addDaysToDateString helper; 8 unit tests.
- 2026-02-13: Code review fixes. One period with a gap (Tree 2); addDaysToDateString validation and tests; daysBetween; integration test; recalc.test updated.

---

## Developer Context (for Dev Agent)

### Epic and story context

- **Epic 11:** Data model & cycle engine. Story 11.2 provides the derivation logic; 11.3 uses it for recalc; 11.4 adds gap rules; 11.5 adds calendar bounds.
- **Dependencies:** Story 11.1 (marked days store). Existing cycle length/params may be needed for "typical cycle length" in recalc.

### Technical requirements

- Pure function or module: `deriveCyclesFromMarkedDays(markedDays: Set<string> | string[]): DerivedCycle[]`.
- Each derived cycle: at least cycle start, cycle end, menstruation start, menstruation end (dates).
- Handle edge cases: no marked days → empty list; single streak → one cycle; gaps in period (one period with a gap per Tree 2).

### Testing requirements

- Unit tests: several marked-day sets; assert correct cycle boundaries (last menstrual day = end of cycle; next day = start of new).

---

## Dev Agent Record

### Completion Notes List

- Implemented `deriveCyclesFromMarkedDays(markedDays)` in `derive-cycles.ts`: pure function, no persistence. Input: string[] or Set<string> (YYYY-MM-DD); output: DerivedCycle[] with cycleStart, cycleEnd, periodStart, periodEnd.
- Rule: consecutive marked days = one period streak; last menstrual day of streak = cycle end; day after previous period end = next cycle start. First cycle starts on first period start.
- Added `DerivedCycle` type in `types.ts`; added `addDaysToDateString` in `date.ts` for boundary math.
- Typical cycle length: not used in derivation (Story 11.3 will use it for recalc scope). Task 4 satisfied by design: 11.3 consumes derivation + params.
- Unit tests: 11 tests in `derive-cycles.test.ts` (including one period with gap, gap >= 7 no merge, integration with getMarkedDays); date.test.ts: addDaysToDateString (invalid, negative/zero), daysBetween.
- **Code review fixes (2026-02-13):** One period with a gap (Tree 2): merge streaks when gap < 7 days; addDaysToDateString validation + tests; daysBetween; integration test store + derive; recalc.test.ts updated for merged cycle expectation.

### File List

- src/lib/cycle/types.ts (modified — added DerivedCycle type)
- src/lib/cycle/date.ts (modified — addDaysToDateString validation, daysBetween)
- src/lib/cycle/date.test.ts (modified — addDaysToDateString invalid/negative/zero, daysBetween)
- src/lib/cycle/derive-cycles.ts (new; mergeStreaksWithSmallGaps for Tree 2)
- src/lib/cycle/derive-cycles.test.ts (new; one period with gap, integration with store)
- src/lib/cycle/recalc.test.ts (modified — expect 1 cycle when gap < 7 after mark)
- _bmad-output/implementation-artifacts/sprint-status.yaml (modified — 11-2-derive-cycles-from-marked-days)

---

## Senior Developer Review (AI)

**Review date:** 2026-02-13  
**Reviewer:** Adversarial code review (BMM code-review workflow)  
**Outcome:** Approve (all findings fixed)

### Summary

- **Git vs story:** Repo has only untracked files; story File List matches claimed source files (src/lib/cycle). No discrepancy.
- **ACs:** Derivation rule and no-persist are implemented; typical cycle length deferred to 11.3 per completion notes.
- **Tasks:** All five tasks have implementation evidence.
- **Issues found:** 1 Medium, 5 Low — all fixed (see Completion Notes).

### Action Items

- [x] [AI-Review][MEDIUM] **Derivation does not support "one period with a gap" (Tree 2)** — Fixed: mergeStreaksWithSmallGaps merges adjacent streaks when gap < 7 days; daysBetween added in date.ts; tests added.
- [x] [AI-Review][LOW] **addDaysToDateString has no input validation** — Fixed: validates with isValidDateString, throws on invalid.
- [x] [AI-Review][LOW] **No test for addDaysToDateString with invalid input** — Fixed: test added in date.test.ts.
- [x] [AI-Review][LOW] **Task 4 "Use typical cycle length"** — Noted in Completion Notes: satisfied by design (11.3 consumes derivation + params).
- [x] [AI-Review][LOW] **No integration test with 11.1 store** — Fixed: integration test deriveCyclesFromMarkedDays(getMarkedDays()) in derive-cycles.test.ts.
- [x] [AI-Review][LOW] **addDaysToDateString negative or zero days** — Fixed: tests and JSDoc added.
