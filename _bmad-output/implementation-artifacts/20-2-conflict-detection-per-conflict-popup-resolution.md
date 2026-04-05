# Story 20.2: Conflict Detection & Per-Conflict Popup Resolution

Status: done

## Story

As a user,
I want to be asked about each conflicting day individually,
so that I control exactly what gets added without any silent overwrites.

## Acceptance Criteria

1. **Given** the user confirms an import where some period days are not currently marked in `whealth-marked-days` **When** the merge encounters a day that exists in the import but not in existing marks **Then** a popup appears showing the specific date: "[Date] is not currently marked as a period day. Add it?" **And** the popup offers two buttons: "Add" and "Skip"
2. **Given** the user taps "Add" on a conflict popup **When** the merge continues **Then** that day is added to the approved list **And** the next conflict (if any) is presented
3. **Given** the user taps "Skip" on a conflict popup **When** the merge continues **Then** that day is skipped **And** the next conflict (if any) is presented
4. **Given** days that already exist in `whealth-marked-days` **When** the merge processes those days **Then** they are silently included with no popup (no conflict — already marked)
5. **Given** all conflicts have been resolved **When** the merge completes **Then** only approved + already-existing days are written to `whealth-marked-days` **And** `MARKED_DAYS_CHANGED_EVENT` is dispatched once **And** no partial writes occur — the write happens atomically after all conflicts are resolved

## Tasks / Subtasks

- [x] Task 1: Create `findConflictDays` pure function (AC: #1, #4)
  - [x] 1.1 Add exported function `findConflictDays(newDays: string[], existingDays: string[]): string[]` in `src/lib/cycle/import-merge.ts`
  - [x] 1.2 Returns the subset of `newDays` that are NOT in `existingDays` — these are the "conflicts" requiring user confirmation
  - [x] 1.3 Days already in `existingDays` are not conflicts — they are silently kept
- [x] Task 2: Create `ConflictPopup` component (AC: #1, #2, #3)
  - [x] 2.1 Create inline component (not a new file) within `DrawerAppleHealthImport.tsx` or as a small helper — follow the existing modal pattern from `CycleHistoryModal`/`PeriodEndedModal`
  - [x] 2.2 Props: `date: string`, `onAdd: () => void`, `onSkip: () => void`
  - [x] 2.3 Display: "DD.MM is not currently marked as a period day. Add it?" using `formatDDMM(date)` for display
  - [x] 2.4 Two buttons: "Add" (primary, `bg-neutral-800 text-white`) and "Skip" (secondary, `border border-neutral-300`)
  - [x] 2.5 Modal styling following existing pattern: backdrop `fixed inset-0 z-[60] bg-black/40`, dialog `fixed left-1/2 top-1/2 z-[70] w-full max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white p-5 shadow-xl`
  - [x] 2.6 Add `role="dialog"` and `aria-label="Resolve import conflict"`
  - [x] 2.7 Touch targets: both buttons min-h-[44px]
- [x] Task 3: Implement conflict resolution flow in DrawerAppleHealthImport (AC: #1, #2, #3, #4, #5)
  - [x] 3.1 Add state: `conflictQueue: string[]` (remaining conflict dates), `approvedDays: string[]` (user-approved new days), `nonConflictDays: string[]` (days already in existing marks)
  - [x] 3.2 On confirm: compute period days via `computePeriodDays(cycles)`, read existing via `getMarkedDays()`, split into conflicts (`findConflictDays`) and non-conflicts
  - [x] 3.3 If no conflicts → write immediately via `mergeImportedDays(days)` (same as Story 20.1 happy path)
  - [x] 3.4 If conflicts exist → store queue in state, show first conflict popup
  - [x] 3.5 On "Add" → move current date from queue to approved, show next conflict (or finish if queue empty)
  - [x] 3.6 On "Skip" → remove current date from queue, show next conflict (or finish if queue empty)
  - [x] 3.7 When queue is empty → write `[...nonConflictDays, ...approvedDays]` via `setMarkedDays` (single atomic write) → dispatch happens automatically
  - [x] 3.8 Show success message with count: "Imported N days (M conflicts resolved)."
- [x] Task 4: Write tests (AC: #1, #2, #3, #4, #5)
  - [x] 4.1 Test `findConflictDays` returns only days not in existing
  - [x] 4.2 Test `findConflictDays` returns empty when all days already exist (no conflicts)
  - [x] 4.3 Test `findConflictDays` returns all when none exist (all conflicts)
  - [x] 4.4 Test `ConflictPopup` renders date, message, Add and Skip buttons (renderToStaticMarkup)
  - [x] 4.5 Run full test suite to confirm zero regressions

## Dev Notes

### Architecture Requirements

- **Modify:** `src/lib/cycle/import-merge.ts` — add `findConflictDays` function
- **Modify:** `src/components/layout/DrawerAppleHealthImport.tsx` — add conflict resolution flow and inline popup
- **Add tests:** `src/lib/cycle/import-merge.test.ts` — add `findConflictDays` tests
- **Client-only:** No server calls. Conflict resolution happens entirely in component state before final write.

### Conflict Definition

A "conflict" is NOT about overwriting — it's about adding a NEW day that doesn't currently exist in `whealth-marked-days`. The merge is add-only (never removes existing marks). The popup gives the user control over which new days get added.

- **Not a conflict:** Day exists in both import and existing → silently included, no popup
- **Conflict:** Day exists in import but NOT in existing → popup asks "Add it?"

### `findConflictDays` Function

```typescript
// In src/lib/cycle/import-merge.ts

/**
 * Returns imported days that are NOT in existing marked days (= conflicts needing user confirmation).
 */
export function findConflictDays(newDays: string[], existingDays: string[]): string[] {
  const existingSet = new Set(existingDays);
  return newDays.filter(d => !existingSet.has(d));
}
```

### Conflict Resolution Flow

```
User taps "Confirm Import"
  → computePeriodDays(cycles) → allDays[]
  → getMarkedDays() → existing[]
  → findConflictDays(allDays, existing) → conflicts[]
  → nonConflicts = allDays.filter(d => existing includes d)

  IF conflicts.length === 0:
    → mergeImportedDays(allDays) → done (happy path, same as 20.1)

  IF conflicts.length > 0:
    → Set state: conflictQueue = conflicts, approvedDays = [], nonConflictDays = nonConflicts
    → Show popup for conflicts[0]

    User taps "Add":
      → approvedDays.push(current), advance queue
    User taps "Skip":
      → advance queue (skip current)

    When queue empty:
      → finalDays = [...existing, ...approvedDays]  (existing already in storage, approved are new)
      → setMarkedDays(finalDays)  → single atomic write, event dispatched
      → Show success, clear review data
```

### Existing Modal Pattern to Follow

From `CycleHistoryModal.tsx` and `PeriodEndedModal.tsx`:

```tsx
{/* Backdrop */}
<button
  type="button"
  className="fixed inset-0 z-[60] bg-black/40"
  aria-label="Close"
  onClick={onSkip}
/>
{/* Dialog */}
<div
  role="dialog"
  aria-label="Resolve import conflict"
  className="fixed left-1/2 top-1/2 z-[70] w-full max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white p-5 shadow-xl"
>
  <p className="text-sm text-neutral-700">
    <span className="font-medium">{formatDDMM(date)}</span> is not currently
    marked as a period day. Add it?
  </p>
  <div className="mt-4 flex gap-3">
    <button
      type="button"
      onClick={onAdd}
      className="min-h-[44px] flex-1 rounded-md bg-neutral-800 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700"
    >
      Add
    </button>
    <button
      type="button"
      onClick={onSkip}
      className="min-h-[44px] flex-1 rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
    >
      Skip
    </button>
  </div>
</div>
```

### State Shape in DrawerAppleHealthImport

```typescript
// Add to existing state:
const [conflictState, setConflictState] = useState<{
  queue: string[];        // remaining conflict dates to resolve
  approved: string[];     // user-approved new days
  existing: string[];     // days already in storage (non-conflicts)
  cycles: ImportedCycle[]; // original cycles for success message
} | null>(null);

// Current conflict date (first in queue):
const currentConflict = conflictState?.queue[0] ?? null;
```

### Existing Code to Reuse (DO NOT reinvent)

| What | File | Notes |
|---|---|---|
| `computePeriodDays(cycles)` | `src/lib/cycle/import-merge.ts` | From Story 20.1 |
| `mergeImportedDays(days)` | `src/lib/cycle/import-merge.ts` | From Story 20.1 — used for no-conflict happy path |
| `getMarkedDays()` | `src/lib/cycle/marked-days-store.ts` | Read existing days for conflict detection |
| `setMarkedDays(dates)` | `src/lib/cycle/marked-days-store.ts` | Final atomic write — dispatches event |
| `formatDDMM(iso)` | `src/lib/cycle/date.ts` | Display conflict date in popup |
| Modal pattern | `src/components/layout/CycleHistoryModal.tsx` | Backdrop + dialog structure, z-index, accessibility |
| Focus trap pattern | `src/components/cycle/PeriodEndedModal.tsx` | Optional: tab trapping with `FOCUSABLE_SELECTOR` |

### What NOT to Do

- Do NOT create a separate component file for the popup — keep it inline in `DrawerAppleHealthImport.tsx` or as a small function component in the same file
- Do NOT add "Cancel all" or "Add all" batch buttons — individual resolution only per PRD
- Do NOT remove existing marks — merge is add-only
- Do NOT write partial results during resolution — all approved days written in one atomic `setMarkedDays` call at the end
- Do NOT add Escape key handling for the conflict popup — the buttons are the only actions (user must choose Add or Skip for each conflict)
- Do NOT modify `ImportReviewEdit` — conflict resolution happens after confirm, in the drawer
- Do NOT add conflict status indicators to the review table — that was mentioned as "future" in Story 19.1

### Atomic Write Guarantee (NFR7)

No partial writes: the final `setMarkedDays` call writes ALL approved days at once. During the conflict resolution loop, nothing is written to storage. Only when the queue is empty does the single write happen.

### Testing Standards

- **Framework:** Vitest 4.0.18 — explicit imports `import { describe, it, expect, vi } from "vitest"`
- **Pure function tests:** `findConflictDays` is pure — test directly, no mocks
- **Component tests:** `ConflictPopup` via `renderToStaticMarkup` — verify date display, button labels
- **Co-located tests:** Add to `src/lib/cycle/import-merge.test.ts` for `findConflictDays`
- **JSDoc story reference:** Add `/** Story 20.2 */` comment
- **Run tests:** `npm run test:run`

### Project Structure Notes

- Next.js 15 App Router + TypeScript 5 + Tailwind CSS 3.4 + React 19
- Styling: Tailwind only, neutral-* palette, no UI library
- Mobile-first: 375px viewport minimum, max-w-sm for popup
- z-index: backdrop z-[60], dialog z-[70] (consistent with existing modals)

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Epic 20, Story 20.2]
- [Source: _bmad-output/planning-artifacts/prd.md#FR17, FR18, FR19, NFR5, NFR7]
- [Source: src/components/layout/CycleHistoryModal.tsx — modal pattern]
- [Source: src/components/cycle/PeriodEndedModal.tsx — focus trap pattern]
- [Source: _bmad-output/implementation-artifacts/20-1-compute-period-days-write-to-storage.md]

### Previous Story Intelligence (Story 20.1)

- **Story 20.1** creates `src/lib/cycle/import-merge.ts` with `computePeriodDays` and `mergeImportedDays`
- **Story 20.1** refactors `DrawerAppleHealthImport.handleConfirm` to use the extracted functions
- **`mergeImportedDays`** does simple add-all — Story 20.2 adds the conflict detection layer on top
- **`setMarkedDays`** dispatches `MARKED_DAYS_CHANGED_EVENT` automatically — no manual dispatch needed
- **377+ tests currently passing** — must maintain zero regressions

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6

### Debug Log References

None — clean implementation with no blockers.

### Completion Notes List

- Added `findConflictDays(newDays, existingDays)` pure function to `import-merge.ts` — returns days not in existing set
- Created `ConflictPopup` inline component in `DrawerAppleHealthImport.tsx` with backdrop, dialog, Add/Skip buttons, `role="dialog"`, `aria-label`, `formatDDMM` date display, min-h-[44px] touch targets
- Implemented conflict resolution flow with `conflictState` (queue/approved/existing/cycles), `handleConflictAdd`, `handleConflictSkip`, and `finishImport` for atomic write
- No-conflict happy path preserved (mergeImportedDays direct call)
- Conflict path: queue-based, one popup at a time, single atomic `setMarkedDays` write at end
- Success message includes conflict count when applicable
- 4 new tests (3 findConflictDays + 1 ConflictPopup rendering); all tests pass (zero regressions)
- Code review fixes: extracted `buildFinalDays` pure function to import-merge.ts (H1 — testable AC5 merge math, 4 new tests); added `total` field to ConflictState for accurate conflict count in success message regardless of Add/Skip sequence (M1); added try/catch to `finishImport` for localStorage failure handling (M2)

### File List

- `src/lib/cycle/import-merge.ts` — modified (added `findConflictDays` + `buildFinalDays`)
- `src/lib/cycle/import-merge.test.ts` — modified (3 findConflictDays tests + 4 buildFinalDays tests)
- `src/components/layout/DrawerAppleHealthImport.tsx` — modified (ConflictPopup, conflict state, resolution flow; review fixes: total field, try/catch in finishImport, buildFinalDays usage)
- `src/components/layout/DrawerAppleHealthImport.test.tsx` — modified (1 new ConflictPopup test)

### Change Log

- 2026-03-28: Story 20.2 implemented — conflict detection with per-conflict popup resolution
