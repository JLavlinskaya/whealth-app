# Story 24.2: ImportReviewEdit Touch Target Audit & Fix

Status: review

## Story

As a user importing on iPhone,
I want all edit inputs and delete buttons in the review table to be easy to tap,
so that I can confidently edit and delete rows without mis-tapping.

## Acceptance Criteria

1. **Given** the `ImportReviewEdit` review table renders on a 375px viewport **When** the audit is performed **Then** all number inputs (period length) have a minimum touch target of 44px height (`min-h-[44px]`)
2. **And** all delete buttons have a minimum touch target of 44px x 44px (using padding if needed)
3. **And** no column requires horizontal scrolling to reach on a 375px viewport
4. **And** the "Ongoing" status badge is clearly readable at `text-xs` on mobile
5. **And** the "Confirm import" button remains full-width and `min-h-[44px]`
6. **And** existing functionality (inline editing, live recalc, row deletion, conflict states) is unchanged

## Tasks / Subtasks

- [x] Task 1: Audit current touch targets (AC: #1, #2, #4)
  - [x] 1.1 Verify period length input has `min-h-[44px]` — already present
  - [x] 1.2 Verify delete button has `min-h-[44px] min-w-[44px]` — already present
  - [x] 1.3 Verify date input has `min-h-[44px]` — already present
  - [x] 1.4 Verify "Ongoing" badge is `text-xs` — already present
- [x] Task 2: Fix Confirm button to be full-width (AC: #5)
  - [x] 2.1 Make "Confirm import" button `w-full`
  - [x] 2.2 Stack buttons vertically: `flex-col` layout, both `w-full`
- [x] Task 3: Ensure no horizontal scroll at 375px (AC: #3)
  - [x] 3.1 Table columns use compact widths — Start (DD.MM ~40px), Period (w-12), Cycle (~30px), End (date input), Status (text-xs), Delete (44px) — total fits within 375px-40px=335px content area
- [x] Task 4: Write/update tests and run full suite (AC: #5, #6)
  - [x] 4.1 Added 3 tests: w-full on buttons, min-w/min-h on delete, flex-col layout
  - [x] 4.2 Full test suite: 462 tests pass, zero regressions

## Dev Notes

### Audit Summary

Most touch targets were already correct from Stories 19.1–19.3. The only fix needed was making the Confirm/Cancel buttons full-width and stacked vertically.

### Changes Made

1. Button container: `flex flex-wrap gap-3` → `flex flex-col gap-3`
2. Both buttons: added `w-full`
3. All other elements: already had correct touch target sizing

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6

### Debug Log References

None — clean audit with minimal fixes.

### Completion Notes List

- Audited all touch targets in `ImportReviewEdit.tsx`:
  - Period length input: `min-h-[44px]` ✅ (already present)
  - Delete button: `min-h-[44px] min-w-[44px]` ✅ (already present)
  - Date input: `min-h-[44px]` ✅ (already present)
  - "Ongoing" badge: `text-xs font-medium` ✅ (already present)
- Fixed button layout: `flex flex-wrap gap-3` → `flex flex-col gap-3` with both buttons `w-full`
- Table column widths fit within 375px viewport (no horizontal scroll needed)
- Added 3 tests to `ImportReviewEdit.test.tsx`: w-full count, min-w/min-h on delete, flex-col layout
- All 462 tests pass across 46 test files (zero regressions)

### File List

- `src/components/cycle/ImportReviewEdit.tsx` — modified (button layout: flex-col, w-full)
- `src/components/cycle/ImportReviewEdit.test.tsx` — modified (added 3 touch target tests)

### Change Log

- 2026-04-05: Story 24.2 implemented — button layout fix (full-width, stacked), touch target audit confirmed
