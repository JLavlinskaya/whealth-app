# Story 17.5: History displays most recent period first

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a user,  
I want my cycle history to show the **most recent period at the top** and older ones below,  
so that I see my latest data first without scrolling.

## Acceptance Criteria

1. **Given** the user has multiple derived cycles in history  
   **When** they open the History modal  
   **Then** cycles are displayed in **reverse chronological order** (most recent cycle start date first)  
   **And** the table headers and formatting remain unchanged  
   **And** date filtering (depth setting) still works correctly

## Tasks / Subtasks

- [x] **Reverse display order (UI only)** (AC: 1)
  - [x] Update `src/components/layout/CycleHistoryModal.tsx` to display derived cycles in reverse chronological order (by `cycleStart`)
  - [x] Do **not** change `deriveCyclesFromMarkedDays` ordering/logic
- [x] **Regression test** (AC: 1)
  - [x] Update/add test in `src/components/layout/CycleHistoryModal.test.tsx` asserting the first rendered row is the most recent cycle
- [x] **Verification**
  - [x] Confirm table headers remain exactly: Cycle start / Cycle end / Period start / Period end
  - [x] Confirm History depth select (All / 6 months / 12 months) still filters correctly, and ordering is still “most recent first”
  - [x] Run `npm run test:run`

## Dev Notes

### What exists today (so you don’t reinvent anything)

- **History UI is a modal already**: `src/components/layout/CycleHistoryModal.tsx`
- **Source of truth is marked days** (not stored cycles): `getMarkedDays()` from `src/lib/cycle/marked-days-store`
- **Cycles are derived on the fly**: `deriveCyclesFromMarkedDays(markedDays)` in `src/lib/cycle/derive-cycles.ts`
  - It normalizes and sorts marked days ascending, then builds `DerivedCycle[]` in chronological order (oldest → newest).
- **Depth setting already works** (All / 6 / 12 months): `getHistoryDepth()` / `setHistoryDepth()` in `marked-days-store`, and `getMarkedDays()` already applies the depth filter.
- **There is already a Vitest test file** for the modal: `src/components/layout/CycleHistoryModal.test.tsx`

### Required change (small, local, safe)

Implement reverse chronological **display order only** inside the modal render:

- Keep `deriveCyclesFromMarkedDays` unchanged (other consumers may rely on chronological order).
- After deriving, compute a display list:
  - **Preferred**: sort by `cycleStart` descending (ISO date strings compare lexicographically).
  - **Also acceptable** (given current derivation order): reverse a copy of the array.

Example approaches (choose one):

- Sort (robust to future changes in derivation order):

```ts
const cyclesForDisplay = [...derivedCycles].sort((a, b) => b.cycleStart.localeCompare(a.cycleStart));
```

- Reverse (minimal change, relies on existing order):

```ts
const cyclesForDisplay = [...derivedCycles].reverse();
```

Then render `cyclesForDisplay.map(...)` instead of `derivedCycles.map(...)`.

### Testing guidance (Vitest)

Update `src/components/layout/CycleHistoryModal.test.tsx` to assert ordering, not just presence.

Suggested pattern:

- Mock `deriveCyclesFromMarkedDays` to return two cycles with `cycleStart` `"2026-01-01"` and `"2026-02-01"`.
- Render modal (server render used in this test file).
- Assert that the first occurrence of `"01.02"` appears **before** `"01.01"` in the markup (or parse `<tbody>` rows and compare).

### Scope boundaries / guardrails

- **Do not** change any data model or derivation rules in `src/lib/cycle/derive-cycles.ts`.
- **Do not** change how depth filtering works in `src/lib/cycle/marked-days-store`.
- **No** API/DB changes; this is a UI-only ordering change.

### Project Structure Notes

- Modal: `src/components/layout/CycleHistoryModal.tsx`
- Tests: `src/components/layout/CycleHistoryModal.test.tsx`
- Entry point: History button in `src/components/layout/HeaderAccount.tsx` opens `CycleHistoryModal`

### References

- [Source: `_bmad-output/planning-artifacts/epics.md` — Epic 17, Story 17.5]
- [Source: `_bmad-output/implementation-artifacts/sprint-status.yaml` — `17-5-history-displays-most-recent-period-first`]
- [Source: `src/components/layout/CycleHistoryModal.tsx` — current rendering uses `derivedCycles.map(...)`]
- [Source: `src/lib/cycle/derive-cycles.ts` — `normalizeMarkedDays(...).sort()` and push order]

## Git Intelligence Summary

- Repo has **very limited commit history** right now (only one commit visible: `fe0f7f8` “Brainstorm 1”), so treat git-based pattern inference as low-signal for this story.

## Latest Tech Notes (2026 snapshot)

- This change is **pure UI ordering** and does not require dependency upgrades.
- Current stack versions (from `package.json`): Next.js `^15.1.0`, React `^19.0.0`, Vitest `^4.0.18`.
  - Next.js has newer major versions available by 2026, but upgrading is **out of scope** for this story; keep changes minimal to avoid regressions.

## Dev Agent Record

### Agent Model Used

GPT-5.2 (Cursor)

### Debug Log References

### Completion Notes List

- ✅ Display cycles most-recent-first in `CycleHistoryModal` by sorting derived cycles on `cycleStart` descending (AC #1).
- ✅ Added regression test `renders cycles in reverse chronological order (Story 17.5)` ensuring the first rendered row is the most recent cycle (AC #1).
- ✅ Full suite: 324 tests pass.

### File List

- `src/components/layout/CycleHistoryModal.tsx` (modified — display cycles most-recent-first)
- `src/components/layout/CycleHistoryModal.test.tsx` (modified — add ordering regression test)
- `_bmad-output/implementation-artifacts/17-5-history-displays-most-recent-period-first.md` (modified — status/tasks/notes)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` (modified — 17-5 → in-progress → review)

### Change Log

- 2026-02-17: Implemented Story 17.5 — history modal now shows most recent cycle first; added regression test.

## Senior Developer Review (AI)

**Date:** 2026-02-17  
**Outcome:** Approve (after fixes)

### Findings (with resolution)

- [x] **[MEDIUM] Avoid unnecessary sorting work when history is empty/1 row**  
  Sorting was performed even when the modal rendered the empty state.  
  **Fix:** Only sort when `derivedCycles.length > 1`.  
  **Evidence:** `src/components/layout/CycleHistoryModal.tsx`

- [x] **[MEDIUM] Deterministic ordering: add tie-breaker for sort**  
  Comparator only used `cycleStart`; ties could produce unstable ordering.  
  **Fix:** Added a `cycleEnd` tie-breaker.  
  **Evidence:** `src/components/layout/CycleHistoryModal.tsx`

- [ ] **[LOW] Test brittleness: ordering test depends on exact `className` string**  
  Current test parses HTML using regex matching exact `<tr class="border-b border-neutral-100">...`.  
  **Suggestion:** Make the test less sensitive to class ordering/extra classes (e.g., parse `<tbody>` rows more structurally or use a DOM test renderer).

### Review notes

- Acceptance Criteria for Story 17.5 are met: history modal shows most recent cycle first, headers unchanged, depth filtering unchanged.
- Full suite is green after fixes: `324` tests passing.

