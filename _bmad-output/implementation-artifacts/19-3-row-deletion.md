# Story 19.3: Row Deletion

Status: done

## Story

As a user,
I want to delete rows I don't trust from the review table,
so that only data I'm confident in gets imported.

## Acceptance Criteria

1. **Given** a review table with multiple parsed rows **When** the user taps the delete button on a row **Then** the row is removed from the table immediately **And** remaining rows retain their data and status
2. **Given** the user has deleted some rows **When** they continue reviewing **Then** they can delete additional rows before confirming import
3. **Given** the user has deleted all rows **When** they look at the confirm button **Then** it is disabled **And** the empty state message "No cycles to import." is shown

## Tasks / Subtasks

- [x] Task 1: Add delete button to each table row (AC: #1, #2)
  - [x] 1.1 Add a new column (no header text, or visually minimal) as the last column in the table for the delete action
  - [x] 1.2 Render a delete button per row — use a compact `"×"` or trash icon text, styled with `text-neutral-400 hover:text-red-500` for subtle-until-hovered pattern, with `min-h-[44px] min-w-[44px]` touch target
  - [x] 1.3 Add `aria-label="Delete row"` to each delete button for accessibility
- [x] Task 2: Implement row deletion in component state (AC: #1, #2, #3)
  - [x] 2.1 Add a `handleDelete(index: number)` function that filters the row out of the `cycles` state array: `setCycles(prev => prev.filter((_, i) => i !== index))`
  - [x] 2.2 Wire the delete button's `onClick` to `handleDelete(i)` for each row
  - [x] 2.3 Verify existing behavior: confirm button already shows `cycles.length` count and is `disabled={cycles.length === 0}`, and the empty state "No cycles to import." already renders when `cycles.length === 0` — no changes needed for AC #3
- [x] Task 3: Ensure state consistency after deletion (AC: #1)
  - [x] 3.1 After deletion, remaining rows must retain their data, status indicators, and any edits from Story 19.2 — deletion is a simple filter, no reindexing of data needed
  - [x] 3.2 Update the `key` prop if needed — current key is `${cycle.cycleStart}-${i}` which uses index; after deletion, React will re-render correctly since the array is filtered and re-mapped
- [x] Task 4: Write tests for row deletion (AC: #1, #2, #3)
  - [x] 4.1 Test that each row renders a delete button (check for `aria-label="Delete row"` or button text)
  - [x] 4.2 Test that the delete column/button renders in the table structure
  - [x] 4.3 Test that the existing empty state still works (cycles.length === 0 shows "No cycles to import.")
  - [x] 4.4 Run full test suite to confirm zero regressions

## Dev Notes

### Architecture Requirements

- **Component:** `src/components/cycle/ImportReviewEdit.tsx` — modify the table from Stories 19.1/19.2
- **State management:** The `setCycles` function is already available from Story 19.2's editing implementation. Use the same state setter for deletion with `filter()`.
- **No storage writes** — deletion only modifies local component state. Writing happens on confirm (Epic 20).
- **Client-only:** No server calls, no events dispatched on deletion.

### Delete Button Pattern

```tsx
<td className="py-2 pl-1">
  <button
    type="button"
    aria-label="Delete row"
    onClick={() => handleDelete(i)}
    className="min-h-[44px] min-w-[44px] text-neutral-400 hover:text-red-500 text-lg leading-none"
  >
    &times;
  </button>
</td>
```

### State Update Pattern

```typescript
function handleDelete(index: number) {
  setCycles(prev => prev.filter((_, i) => i !== index));
}
```

### Existing Code to Reuse (DO NOT reinvent)

| What | File | Notes |
|---|---|---|
| `ImportedCycle` type | `src/lib/cycle/types.ts` | Component state type |
| Table structure | `src/components/cycle/ImportReviewEdit.tsx` | Add column to existing table |
| `setCycles` state setter | `src/components/cycle/ImportReviewEdit.tsx` | Already exists from Story 19.2 editing |
| Empty state rendering | `src/components/cycle/ImportReviewEdit.tsx` | Already handles `cycles.length === 0` with "No cycles to import." |
| Confirm button disable | `src/components/cycle/ImportReviewEdit.tsx` | Already `disabled={cycles.length === 0}` |
| Confirm button count | `src/components/cycle/ImportReviewEdit.tsx` | Already shows `cycles.length` in button text |

### What Already Works (DO NOT reimplement)

The following behaviors are already implemented and will work automatically after deletion because they depend on `cycles.length`:
- Empty state message "No cycles to import." when `cycles.length === 0`
- Confirm button disabled when `cycles.length === 0`
- Confirm button text updates count: `Confirm import (N cycle/cycles)`

### What NOT to Do

- Do NOT add undo/restore for deleted rows — out of scope
- Do NOT add a "delete all" button — individual deletion only
- Do NOT add a confirmation dialog before deleting a row — the entire review is pre-confirm, so deletion is reversible by re-uploading
- Do NOT add conflict detection — that is Epic 20
- Do NOT write to localStorage on deletion — component state only
- Do NOT change the table's existing columns (Start, Period, Cycle, End, Status) — only add the delete action column

### Mobile Layout Consideration

The table currently has 5 columns (Start, Period, Cycle, End, Status) fitting in 375px. Adding a narrow delete column (44px for the button) should still fit. The `overflow-x-auto` wrapper is already in place as fallback. Keep the delete column as narrow as possible — no header text, minimal padding.

### Testing Standards

- **Framework:** Vitest 4.0.18 — explicit imports `import { describe, it, expect } from "vitest"`
- **Component tests:** Use `renderToStaticMarkup` from `react-dom/server` (existing pattern)
- **Co-located tests:** Update `src/components/cycle/ImportReviewEdit.test.tsx`
- **JSDoc story reference:** Add `/** Story 19.3 */` comment at top of new test block
- **Run tests:** `npm run test:run`
- **Note:** `renderToStaticMarkup` tests can verify the delete button renders in the HTML output but cannot test click interactions. The existing test pattern is sufficient for this story — we verify structural output (button present, aria-label, etc.)

### Project Structure Notes

- Next.js 15 App Router + TypeScript 5 + Tailwind CSS 3.4 + React 19
- Styling: Tailwind only, neutral-* palette, no UI library
- Mobile-first: 375px viewport minimum
- Touch targets: 44px minimum

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Epic 19, Story 19.3]
- [Source: _bmad-output/planning-artifacts/prd.md#FR12]
- [Source: _bmad-output/brainstorming/brainstorming-session-2026-03-26_apple-health-import.md#Design D3]
- [Source: _bmad-output/implementation-artifacts/19-1-review-table-display-with-status-indicators.md]
- [Source: _bmad-output/implementation-artifacts/19-2-inline-editing-with-live-recalculation.md]

### Previous Story Intelligence (Story 19.1 & 19.2)

- **Story 19.1** created the table with 5 columns, status indicators, empty state, and confirm/cancel buttons
- **Story 19.1** established `const [cycles] = useState<ImportedCycle[]>(initialData)` — Story 19.2 changes this to `const [cycles, setCycles] = useState(...)` for editing
- **Story 19.2** adds `setCycles` and `handlePeriodLengthChange`/`handleCycleEndChange` — Story 19.3 adds `handleDelete` using the same `setCycles`
- **Table pattern:** `text-sm`, `border-b border-neutral-100`, `py-2 pr-2` cell padding
- **Touch targets:** Confirm/Cancel buttons already use `min-h-[44px]` — delete button must match
- **Empty state:** Already renders "No cycles to import." when `cycles.length === 0`
- **Confirm disable:** Already `disabled={cycles.length === 0}`
- **377 tests currently passing** — must maintain zero regressions

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6

### Debug Log References

None — clean implementation with no blockers.

### Completion Notes List

- Added `handleDelete(index)` callback using `filter()` on cycles state array
- Added a 6th column to table header (screen-reader-only "Delete" label with `sr-only` class)
- Each row renders a `×` delete button with `aria-label="Delete row"`, `min-h-[44px] min-w-[44px]` touch target, and `text-neutral-400 hover:text-red-500` styling
- Existing behaviors (empty state, disabled confirm, count update) work automatically via `cycles.length` dependency — no changes needed
- State consistency verified: `filter()` produces a new array, remaining rows retain all data and edits
- 4 new tests added; all 385 tests pass (zero regressions)
- Code review fixes: stabilised `key` prop to use `cycleStart` only (M1); added cross-cycle overlap guard to `handleCycleEndChange` (M2); added `min-h-[44px]` to number and date inputs (M3); 2 additional structural tests added — 398 tests passing
- M4 (interactive deletion test) accepted as design limitation: `renderToStaticMarkup` cannot simulate click events; structural button presence tests are sufficient per story testing standards

### File List

- `src/components/cycle/ImportReviewEdit.tsx` — modified (delete column + button + handler; review fixes: stable key, overlap guard, touch targets)
- `src/components/cycle/ImportReviewEdit.test.tsx` — modified (4 new Story 19.3 tests + 2 review fix tests)

### Change Log

- 2026-03-27: Story 19.3 implemented — row deletion with × button per row
