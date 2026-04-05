# Code Review: Story 7.2 — Review and edit parsed data before adding to history

**Reviewer:** Senior Developer (adversarial)  
**Story:** 7-2-review-and-edit-parsed-data-before-adding-to-history  
**Story file:** `_bmad-output/implementation-artifacts/7-2-review-and-edit-parsed-data-before-adding-to-history.md`  
**Date:** 2026-02-12  

**Git vs story:** No git repository; review based on story File List and application source only.

---

## Summary

- **Issues found:** 3 Medium, 3 Low (6 total)
- **AC status:** All five ACs implemented (preview, edit, client-only history, success feedback, dedicated component).
- **Tasks:** All eight tasks marked [x] are substantiated; one task’s test coverage is partial (see M3).

---

## CRITICAL ISSUES

*None.*

---

## MEDIUM ISSUES

### M1. List items use array index as key (React anti-pattern)

**Where:** `ImportReviewEdit.tsx` line 75: `dates.map((date, index) => ( <li key={index} ...> ))`  
**What:** Using `key={index}` for a list that the user can add/remove/reorder causes React to reuse DOM nodes by position. When a row is removed or the list changes, focus and internal state can attach to the wrong item.

**Why it matters:** Editable lists should use a stable key (e.g. index + a per-row id, or the date value when it’s set) so that removal and reordering don’t cause subtle bugs.

**Fix:** Use a stable key per row, e.g. `key={\`${index}-${date || 'new'}\`}` or introduce a row id when adding a new entry.

---

### M2. mergeCycleHistory overwrites existing entry and drops `end` date

**Where:** `history.ts` lines 74–80: new entries are applied after existing, so `byStart.set(e.start, e)` overwrites.  
**What:** If existing history has `{ start: "2025-01-01", end: "2025-01-05" }` and the user imports and confirms with a row "2025-01-01" (no end), the merged result is `{ start: "2025-01-01" }` and the existing end date is lost.

**Why it matters:** Set your cycle (5.4) writes entries with optional end; import only writes start. Merging should preserve existing end when the new entry doesn’t have one.

**Fix:** When the same start exists in both, keep the entry that has an end, or merge: keep existing’s end if the new entry has no end.

---

### M3. No test that Confirm calls onConfirm with correct payload (task “confirm writes to history store”)

**Where:** Story task: “Add tests for review-edit component (e.g. display, edit, **confirm writes to history store**)”. `ImportReviewEdit.test.tsx` only uses `renderToStaticMarkup` and asserts static content (heading, buttons, dates). There is no test that simulates a click on “Add to my history” and asserts that `onConfirm` is called with the expected `CycleHistoryEntry[]`.

**Why it matters:** The critical behavior (confirm → correct entries → parent writes to history) is not covered by the component tests; only the history merge/replace logic is tested elsewhere.

**Fix:** Add a test (e.g. with React Testing Library or by rendering in jsdom and firing the confirm button’s onClick with a spy for `onConfirm`) that asserts the callback is invoked with the correct entries when the user has valid dates.

---

## LOW ISSUES

### L1. Duplicate date validation logic

**Where:** `ImportReviewEdit.tsx` (DATE_REGEX, isValidDateString) and `history.ts` (same).  
**What:** Same regex and validation logic in two places; future changes (e.g. supported format) must be updated in both.

**Fix:** Extract a shared helper (e.g. in `src/lib/validation/` or `src/lib/cycle/`) and use it in both the component and history.

---

### L2. Dashboard writes to both history and legacy “imported” storage

**Where:** `dashboard/page.tsx` `handleImportConfirm`: calls `replaceCycleHistory(merged)` and also `setImportedData` / `saveImportedToStorage`.  
**What:** Story says data is written to “client-only cycle history **only**”. The extra write to the legacy key is for existing analytics and is client-only, but the wording “only” could be read strictly.

**Fix:** Document in code or Dev Notes that the legacy key is kept for dashboard “Cycle insights” and is still client-only; or clarify in the story that “only” means “no server,” and the second store is intentional.

---

### L3. No test for empty initial list + Add another date

**Where:** `ImportReviewEdit.test.tsx` — test with `periodStartDates: []` only checks for “Add another date” text, not that adding a row and then confirming with one valid date calls onConfirm with one entry.

**Fix:** Optional: add a test that initialData has no dates, user “adds” one (or we simulate state), and confirm sends one entry. Improves coverage for the add-flow.

---

## Positive notes

- All ACs are met: preview, edit (add/remove/date inputs), client-only merge + replace, success message and return to dashboard, dedicated ImportReviewEdit component.
- mergeCycleHistory and replaceCycleHistory are used correctly; no API calls.
- Cancel clears review state; no write.
- Tests for mergeCycleHistory (dedupe, sort) and component structure (heading, buttons, dates) are in place.
- File List matches changed files.

---

## Next steps (workflow)

Choose one:

1. **Fix them automatically** — Apply fixes for MEDIUM (and optionally LOW) in code and tests, update story File List and Dev Agent Record.
2. **Create action items** — Add a “Review Follow-ups (AI)” subsection to the story Tasks/Subtasks with checkboxes for each finding.
3. **Show me details** — Deep dive into specific issues with code snippets and suggested patches.

**Resolution (user chose 1):** All MEDIUM and LOW fixed automatically. M1: stable row ids. M2: merge preserves existing end. M3: buildEntriesFromDateStrings + test. L1: date.ts. L2: comment. L3: payload test. Story → done.
