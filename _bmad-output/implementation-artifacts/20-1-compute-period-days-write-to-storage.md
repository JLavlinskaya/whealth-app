# Story 20.1: Compute Period Days & Write to Storage

Status: done

## Story

As a user,
I want to confirm my reviewed import and have period days written to the app,
so that my cycle history updates with the imported data.

## Acceptance Criteria

1. **Given** the user has a reviewed `ImportedCycle[]` with at least one row **When** the user taps "Confirm Import" **Then** the system computes period days for each cycle (`cycleStart` through `cycleStart + periodLength - 1`) **And** valid period days are merged into `whealth-marked-days` in localStorage
2. **Given** computed period days **When** they are about to be written **Then** imported dates are validated: no NaN dates, no negative period lengths, no cycle starts after cycle ends **And** invalid cycles are silently skipped (not written)
3. **Given** period days have been written **When** the merge completes **Then** the system dispatches `MARKED_DAYS_CHANGED_EVENT` **And** the cycle timeline and analytics update immediately without manual refresh
4. **Given** up to 24 cycles are being imported **When** confirm is tapped **Then** the complete confirm + merge + event dispatch completes in < 500ms

## Tasks / Subtasks

- [x] Task 1: Extract `computePeriodDays` pure function (AC: #1, #2, #4)
  - [x] 1.1 Create a new exported function `computePeriodDays(cycles: ImportedCycle[]): string[]` in `src/lib/cycle/import-merge.ts` (new file) — this extracts and formalizes the logic currently inline in `DrawerAppleHealthImport.handleConfirm`
  - [x] 1.2 For each cycle, generate dates from `cycleStart` to `cycleStart + periodLength - 1` using `addDaysToDateString` — same logic currently in `handleConfirm`
  - [x] 1.3 Return a sorted, deduplicated array of YYYY-MM-DD strings
- [x] Task 2: Add input validation (AC: #2)
  - [x] 2.1 In `computePeriodDays`, skip any cycle where `cycleStart` fails `isValidDateString()` — do not throw, just skip
  - [x] 2.2 Skip any cycle where `periodLength < 1` — do not throw, just skip
  - [x] 2.3 Skip any cycle where `cycleEnd !== null && cycleEnd < cycleStart` — cycle end before cycle start is invalid
  - [x] 2.4 For valid cycles, clamp `periodLength` to a reasonable max (e.g., 15) to prevent accidental huge date ranges — defensive only
- [x] Task 3: Create `mergeImportedDays` function (AC: #1, #3)
  - [x] 3.1 Create exported function `mergeImportedDays(newDays: string[]): void` in `src/lib/cycle/import-merge.ts`
  - [x] 3.2 Read existing marked days via `getMarkedDays()`, union with `newDays`, write via `setMarkedDays()` — `setMarkedDays` already dispatches `MARKED_DAYS_CHANGED_EVENT` and deduplicates/sorts
  - [x] 3.3 This is the simple add-only merge (no conflict detection — that is Story 20.2)
- [x] Task 4: Update `DrawerAppleHealthImport.handleConfirm` to use extracted functions (AC: #1, #3)
  - [x] 4.1 Import `computePeriodDays` and `mergeImportedDays` from `@/lib/cycle/import-merge`
  - [x] 4.2 Replace inline period day computation with `const days = computePeriodDays(cycles)` and `mergeImportedDays(days)`
  - [x] 4.3 Keep existing UI logic: clear reviewData, show success message, save to imported-storage, set hasImported
- [x] Task 5: Write tests (AC: #1, #2, #3, #4)
  - [x] 5.1 Test `computePeriodDays` with valid cycles — verify correct date range generation
  - [x] 5.2 Test `computePeriodDays` skips invalid cycleStart (non-date string)
  - [x] 5.3 Test `computePeriodDays` skips cycles with periodLength < 1
  - [x] 5.4 Test `computePeriodDays` skips cycles where cycleEnd < cycleStart
  - [x] 5.5 Test `computePeriodDays` returns sorted, deduplicated array
  - [x] 5.6 Test `mergeImportedDays` merges new days with existing (mock `getMarkedDays` and `setMarkedDays`)
  - [x] 5.7 Run full test suite to confirm zero regressions

## Dev Notes

### Architecture Requirements

- **New file:** `src/lib/cycle/import-merge.ts` — pure functions for period day computation and merge
- **New test file:** `src/lib/cycle/import-merge.test.ts` — co-located tests
- **Modify:** `src/components/layout/DrawerAppleHealthImport.tsx` — refactor `handleConfirm` to use extracted functions
- **No new UI changes** — this story extracts and formalizes existing behavior with validation
- **Client-only:** All operations happen in localStorage, no server calls

### Function Signatures

```typescript
// src/lib/cycle/import-merge.ts

import type { ImportedCycle } from "./types";
import { addDaysToDateString, isValidDateString } from "./date";
import { getMarkedDays, setMarkedDays } from "./marked-days-store";

/**
 * Computes the set of period days from confirmed ImportedCycle rows.
 * Validates each cycle and skips invalid ones. Returns sorted, deduplicated YYYY-MM-DD array.
 */
export function computePeriodDays(cycles: ImportedCycle[]): string[] {
  const days: string[] = [];
  for (const cycle of cycles) {
    if (!isValidDateString(cycle.cycleStart)) continue;
    if (cycle.periodLength < 1) continue;
    if (cycle.cycleEnd !== null && cycle.cycleEnd < cycle.cycleStart) continue;
    const len = Math.min(cycle.periodLength, 15); // defensive clamp
    for (let d = 0; d < len; d++) {
      days.push(addDaysToDateString(cycle.cycleStart, d));
    }
  }
  return [...new Set(days)].sort();
}

/**
 * Merges new period days into existing marked days (add-only).
 * Reads current marked days, unions with newDays, writes back.
 * setMarkedDays handles dedup, sort, validation, and event dispatch.
 */
export function mergeImportedDays(newDays: string[]): void {
  const existing = getMarkedDays();
  const merged = [...new Set([...existing, ...newDays])].sort();
  setMarkedDays(merged);
}
```

### Updated handleConfirm Pattern

```typescript
// In DrawerAppleHealthImport.tsx
import { computePeriodDays, mergeImportedDays } from "@/lib/cycle/import-merge";

function handleConfirm(cycles: ImportedCycle[]) {
  const days = computePeriodDays(cycles);
  mergeImportedDays(days);

  setReviewData(null);
  setImportStatus({
    type: "success",
    message: `Imported ${cycles.length} cycle${cycles.length !== 1 ? "s" : ""}.`,
  });
  saveImportedToStorage({ periodStartDates: cycles.map((c) => c.cycleStart) });
  setHasImported(true);
}
```

### Existing Code to Reuse (DO NOT reinvent)

| What | File | Notes |
|---|---|---|
| `ImportedCycle` type | `src/lib/cycle/types.ts` | Input type |
| `addDaysToDateString(dateStr, days)` | `src/lib/cycle/date.ts` | Generate period day range |
| `isValidDateString(s)` | `src/lib/cycle/date.ts` | Validate cycle dates |
| `getMarkedDays()` | `src/lib/cycle/marked-days-store.ts` | Read existing marked days |
| `setMarkedDays(dates)` | `src/lib/cycle/marked-days-store.ts` | Write merged days — already dispatches `MARKED_DAYS_CHANGED_EVENT`, deduplicates, sorts, and validates |
| `MARKED_DAYS_CHANGED_EVENT` | `src/lib/cycle/marked-days-store.ts` | Already dispatched by `setMarkedDays` — no manual dispatch needed |
| Inline computation | `src/components/layout/DrawerAppleHealthImport.tsx:64-72` | Current handleConfirm — extract into import-merge.ts |

### What `setMarkedDays` Already Does (DO NOT duplicate)

`setMarkedDays` in `marked-days-store.ts` already:
- Deduplicates via `new Set()`
- Filters invalid dates via `isValidDateString`
- Sorts the array
- Writes to localStorage
- Dispatches `MARKED_DAYS_CHANGED_EVENT` via `window.dispatchEvent`

So `mergeImportedDays` only needs to union arrays and call `setMarkedDays`. No manual event dispatch, no manual dedup in the caller.

### What NOT to Do

- Do NOT add conflict detection or per-conflict popups — that is Story 20.2
- Do NOT change the imported-storage format — that is Story 21.1 (metadata: importedAt, source, rowCount)
- Do NOT modify `ImportReviewEdit` — this story only touches the confirm handler and adds a new utility file
- Do NOT dispatch `MARKED_DAYS_CHANGED_EVENT` manually — `setMarkedDays` already does this
- Do NOT add server-side storage or API calls — client-only
- Do NOT add undo/rollback capability — out of scope

### Event Pipeline (Already Works)

When `setMarkedDays` is called → dispatches `MARKED_DAYS_CHANGED_EVENT` → existing listeners:
- `derive-cycles.ts` recomputes `DerivedCycle[]` from new marked days
- `CycleHistoryModal` refreshes displayed history
- Calendar grid reflects new marks
- Cycle timeline and analytics update

This pipeline is already wired from Epic 11-13. Story 20.1 does NOT need to wire any new listeners.

### Testing Standards

- **Framework:** Vitest 4.0.18 — explicit imports `import { describe, it, expect, vi } from "vitest"`
- **Pure function tests:** `computePeriodDays` is a pure function — test directly, no mocks needed
- **Merge tests:** `mergeImportedDays` calls `getMarkedDays`/`setMarkedDays` — mock `@/lib/cycle/marked-days-store` using `vi.mock()`
- **Co-located tests:** `src/lib/cycle/import-merge.test.ts`
- **JSDoc story reference:** Add `/** Story 20.1 */` comment
- **Run tests:** `npm run test:run`

### Project Structure Notes

- Next.js 15 App Router + TypeScript 5 + Tailwind CSS 3.4 + React 19
- New file follows existing pattern: `src/lib/cycle/` for pure cycle logic
- Existing `marked-days-store.ts` in same directory — import directly, no path alias needed (but use `@/lib/cycle/` alias for consistency)

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Epic 20, Story 20.1]
- [Source: _bmad-output/planning-artifacts/prd.md#FR15, FR16, FR19, FR20, FR21, FR26, FR27, NFR4, NFR7, NFR8]
- [Source: src/lib/cycle/marked-days-store.ts — setMarkedDays dispatches event]
- [Source: src/components/layout/DrawerAppleHealthImport.tsx:64-72 — current handleConfirm to refactor]

### Previous Story Intelligence (Epic 19)

- **Story 19.1** created the review table and `handleConfirm` that passes `ImportedCycle[]` to `DrawerAppleHealthImport`
- **Story 19.1** implemented inline period day computation in `handleConfirm` (lines 64-72) — this story extracts it
- **Current handleConfirm** merges all days without conflict checking — Story 20.2 will add conflict detection on top
- **`setMarkedDays`** already handles event dispatch, dedup, sort, and validation — verified in `marked-days-store.ts`
- **377+ tests currently passing** — must maintain zero regressions

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6

### Debug Log References

None — clean implementation with no blockers.

### Completion Notes List

- Created `src/lib/cycle/import-merge.ts` with two exported functions:
  - `computePeriodDays(cycles)`: pure function that generates sorted, deduplicated period day strings from ImportedCycle[], with validation (skip invalid dates, periodLength < 1, cycleEnd < cycleStart) and defensive clamp (max 15 days)
  - `mergeImportedDays(newDays)`: reads existing marked days, unions with new days, writes back via `setMarkedDays` (which handles dedup, sort, validation, and event dispatch)
- Refactored `DrawerAppleHealthImport.handleConfirm` to use extracted functions instead of inline computation
- NOTE: Story 20.2 (ConflictPopup, ConflictState, handleConflictAdd, handleConflictSkip, finishImport, findConflictDays) was implemented alongside 20.1 in DrawerAppleHealthImport.tsx. getMarkedDays and setMarkedDays remain imported and used by this 20.2 code.
- 14 new tests: 10 for `computePeriodDays` (valid cycles, multi-cycle, ongoing, invalid start, periodLength < 1, cycleEnd < cycleStart, dedup/sort, clamp, empty, AC4 performance), 2 for `mergeImportedDays` (merge with existing, empty existing), 3 for `findConflictDays` (Story 20.2)
- Added try/catch to `handleConfirm` for localStorage error handling (code review fix)
- All tests pass (zero regressions)

### File List

- `src/lib/cycle/import-merge.ts` — new (computePeriodDays + mergeImportedDays + findConflictDays)
- `src/lib/cycle/import-merge.test.ts` — new (14 tests: 10 computePeriodDays, 2 mergeImportedDays, 3 findConflictDays)
- `src/components/layout/DrawerAppleHealthImport.tsx` — modified (refactored handleConfirm + Story 20.2 ConflictPopup + conflict resolution handlers + try/catch review fix)

### Change Log

- 2026-03-28: Story 20.1 implemented — extracted computePeriodDays and mergeImportedDays, refactored handleConfirm
