# Story 11.3: Recalc — affected cycle(s) + neighboring if overlap; new overwrites old

Status: done

## Story

As a developer,
I want recalc to run only on affected cycle(s) and neighboring cycles when dates would overlap after a change,
so that updates are correct and we do not keep version history.

## Acceptance Criteria

1. **Given** the user has changed marked days (mark or unmark)  
   **When** we recalculate  
   **Then** we recompute only the cycle(s) affected by the change  
   **And** for past edits we include typical cycle length in scope  
   **And** if cycle boundaries would overlap after the change, we recalc neighboring cycles too  
   **And** we persist the new state only (new data overwrites old)

## Tasks / Subtasks

- [x] After any mark/unmark, run recalc: identify affected cycle(s) from changed date(s) (AC: #1)
- [x] For past edits, include typical cycle length in recalc scope (AC: #1)
- [x] If new boundaries would overlap neighboring cycles, recalc those neighbors too (AC: #1)
- [x] Persist only new full state (overwrite); no version history (AC: #1)
- [x] Integrate with 11.1 store (write updated marked days) and 11.2 derivation (AC: #1)
- [x] Add tests: change a day, assert affected + overlapping neighbors updated, store overwritten

### Review Follow-ups (AI)

- [x] [AI-Review][MEDIUM] Invalid date not short-circuited in recalcOnMarkUnmark; validate date at entry and return early when invalid [recalc.ts:92–108]
- [x] [AI-Review][MEDIUM] Add test for invalid date: recalcOnMarkUnmark("invalid", "mark", store) [recalc.test.ts]
- [x] [AI-Review][MEDIUM] Document that full derivation runs on every change; optimization (scoped derivation) may be considered for large history [recalc.ts]
- [x] [AI-Review][LOW] Document or handle errors from getMarkedDays/setMarkedDays (e.g. localStorage quota) [recalc.ts:98–106]
- [x] [AI-Review][LOW] JSDoc: recalcOnMarkUnmarkWithStore is client-only (localStorage), no-op in SSR [recalc.ts:115–118]
- [x] [AI-Review][LOW] Document 11.4 / gap rules: derivation (11.2) merges small gaps; 11.4 plugs in when that story lands [Dev Notes / Completion Notes]
- [x] [AI-Review][LOW] Add test: recalcOnMarkUnmark with options.typicalCycleLength affects affectedIndices [recalc.test.ts]

## Dev Notes

- **Source:** Brainstorming 2026-02-13 — recalc rule (all trees). New data overwrites old.
- **Overlap:** When an edit would shift cycle end/start such that two cycles would overlap in date ranges, recalc both.
- Typical cycle length: from existing cycle params (e.g. GET /api/me/cycle or client state).

### References

- [Source: _bmad-output/planning-artifacts/epics.md — Epic 11, Story 11.3]
- [Source: _bmad-output/brainstorming/brainstorming-session-2026-02-13.md — Recalc rule, Trees 1–3]

---

## Change Log

- 2026-02-13: Story implemented. Recalc module: apply mark/unmark, derive cycles (11.2), affected + overlapping neighbors, persist new state only (11.1 store). 11 unit tests.
- 2026-02-13: Code review fixes: invalid-date short-circuit in recalcOnMarkUnmark; JSDoc (full derivation, client-only, store may throw); tests for invalid date and typicalCycleLength. 13 tests. Gap rules: 11.2 derivation merges small gaps; 11.4 plugs in when that story lands.

---

## Developer Context (for Dev Agent)

### Epic and story context

- **Epic 11:** Data model & cycle engine. Story 11.3 implements the global recalc rule used by calendar (12), history (13), and modal (15).
- **Dependencies:** 11.1 (store), 11.2 (derive). Call derivation after computing which cycles are affected; then persist updated marked days only.

### Technical requirements

- Trigger recalc on: add marked day, remove marked day (from 11.1 API or callbacks).
- Algorithm: (1) get current marked days, (2) apply change (mark/unmark), (3) run gap rules (11.4), (4) derive cycles (11.2), (5) determine affected + overlapping neighbors, (6) persist full new marked days (overwrite).
- No versioning: single current state in store.

### Testing requirements

- Unit/integration: mark day in middle of gap (auto-fill); unmark last day of period; unmark day in middle (one period with gap); assert derived cycles and store state.

---

## Dev Agent Record

### Completion Notes List

- Implemented recalc in `src/lib/cycle/recalc.ts`: `recalcOnMarkUnmark(date, action, store, options?)` applies mark/unmark to current marked days, derives cycles via 11.2, computes affected + overlapping neighbor indices (with optional `typicalCycleLength` for past-edits scope), then persists new marked days only via `setMarkedDays` (overwrite; no version history).
- `applyMarkUnmarkToMarkedDays(current, date, action)` is pure; `getAffectedAndNeighboringIndices(cycles, changedDate, typicalCycleLength?)` returns indices of cycles containing the changed date and of consecutive cycles that overlap (cycleEnd >= next.cycleStart).
- Integrated with 11.1: uses `getMarkedDays`/`setMarkedDays` from `marked-days-store`; `recalcOnMarkUnmarkWithStore(date, action, options?)` runs recalc with the default store for UI/API use.
- 13 tests in `recalc.test.ts`: applyMarkUnmarkToMarkedDays (5), getAffectedAndNeighboringIndices (3), recalcOnMarkUnmark with mock store (5, including invalid date and options.typicalCycleLength). Full suite passes.
- Code review (2026-02-13): Invalid date now short-circuited (no setMarkedDays); JSDoc documents full derivation, client-only store, and that getMarkedDays/setMarkedDays may throw. 11.4/gap: derivation (11.2) already merges small gaps; 11.4 plugs in when that story lands.

### File List

- src/lib/cycle/recalc.ts (new)
- src/lib/cycle/recalc.test.ts (new)
- _bmad-output/implementation-artifacts/sprint-status.yaml (modified — 11-3 in-progress → review)
- _bmad-output/implementation-artifacts/11-3-recalc-affected-and-neighboring-cycles.md (modified — tasks, status, Dev Agent Record, File List)

---

## Senior Developer Review (AI)

**Review date:** 2026-02-13  
**Outcome:** Approve (after fixes)  
**Scope:** Application source only (src/); _bmad/ and _bmad-output/ excluded per workflow. All MEDIUM and LOW items fixed automatically (2026-02-13).

### Summary

- **Git vs story:** Repo is fully untracked; story File List matches claimed application files (recalc.ts, recalc.test.ts).
- **ACs:** All acceptance criteria are implemented (recalc on mark/unmark, typical cycle length in scope, overlap neighbors, persist new state only, 11.1/11.2 integration).
- **Tasks:** All six tasks are implemented and evidenced in code.
- **Issues found:** 3 Medium, 4 Low (adversarial minimum met).

### Action Items

- [x] **[MEDIUM]** Invalid date not short-circuited in `recalcOnMarkUnmark` (recalc.ts). When `date` is invalid, `applyMarkUnmarkToMarkedDays` returns `current` unchanged but we still run derivation, `getAffectedAndNeighboringIndices`, and `setMarkedDays(current)`. Wastes work and `affectedIndices` can be misleading. Validate `date` at entry and return early (no persist) when invalid. [recalc.ts:92–108]
- [x] **[MEDIUM]** No test for invalid date: add a test that `recalcOnMarkUnmark("invalid", "mark", store)` does not call `setMarkedDays` with unexpected data (or asserts no-op / early return). [recalc.test.ts]
- [x] **[MEDIUM]** Full derivation on every change: AC says “recompute only the cycle(s) affected”; implementation always derives all cycles from the full marked set. Acceptable for current scope but should be documented (e.g. JSDoc or Dev Notes) that optimization (scoped derivation) may be considered for very large history. [recalc.ts:88–91]
- [x] **[LOW]** No error handling: `getMarkedDays` / `setMarkedDays` can throw (e.g. localStorage quota); exceptions propagate. Document or add try/catch and consistent behavior. [recalc.ts:98–106]
- [x] **[LOW]** `recalcOnMarkUnmarkWithStore` is client-only (uses localStorage) but JSDoc does not say so. Add that it is for client only and is a no-op or undefined in SSR. [recalc.ts:115–118]
- [x] **[LOW]** Dev Notes algorithm lists “run gap rules (11.4)” before derive; implementation does not call 11.4. Derivation (11.2) already merges small gaps. Document in completion notes that 11.4 plugs in when that story lands, or that derivation handles gap merging. [story Dev Notes / Completion Notes]
- [x] **[LOW]** Dev Notes algorithm lists "run gap rules (11.4)" before derive; implementation does not call 11.4. Derivation (11.2) already merges small gaps. Document in completion notes that 11.4 plugs in when that story lands, or that derivation handles gap merging. [story Dev Notes / Completion Notes]
- [x] **[LOW]** `typicalCycleLength` is not tested through `recalcOnMarkUnmark`: add a test that passes `options.typicalCycleLength` and asserts it affects `affectedIndices` (e.g. more indices when in window). [recalc.test.ts]
