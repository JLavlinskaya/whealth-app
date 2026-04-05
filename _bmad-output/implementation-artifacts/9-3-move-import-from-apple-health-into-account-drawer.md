# Story 9.3: Move Import from Apple Health into account drawer

Status: done

## Story

As a user,
I want to access **Import from Apple Health** from the account drawer instead of the dashboard,
so that the dashboard is simpler and import lives with other account/data actions.

## Acceptance Criteria

1. **Given** the account drawer exists (Story 9.1) and Import from Apple Health currently lives on the dashboard **When** we move this feature per implementation brief **Then** the **Import from Apple Health** section is **removed from the dashboard**.
2. **And** an **"Import from Apple Health"** item is added to the account drawer.
3. **And** behavior is unchanged: user can upload PDF/ZIP/XML, review-and-edit (Epic 7), then confirm; data is added to client-only history only.
4. **And** the same parsing and ImportReviewEdit flow run from the drawer context.
5. **And** no raw file or full history is sent to the server.

## Tasks / Subtasks

- [x] Remove Import from Apple Health section from dashboard (AC: 1)
- [x] Add Import from Apple Health to account drawer (AC: 2, 3, 4)
  - [x] File input (PDF/ZIP/XML), parse, review-and-edit, confirm → client-only history
  - [x] Success/error feedback; optional Clear imported data when present
- [x] No raw file or history sent to server (AC: 5) — client-only

## Dev Notes

- Dashboard currently: file input, parseAppleHealthFile, ImportReviewEdit, handleImportConfirm (merge, replaceCycleHistory, saveImportedToStorage). Cycle insights section uses importedData from localStorage.
- Extract shared imported storage (loadImportedFromStorage, saveImportedToStorage) so dashboard can still read for Cycle insights and drawer can write on confirm.
- Drawer component: same flow as current dashboard; add to HeaderAccount drawer.

## File List

- `src/lib/cycle/imported-storage.ts` (new; shared load/save for Cycle insights + drawer)
- `src/lib/cycle/imported-storage.test.ts` (new; added in code review)
- `src/components/layout/DrawerAppleHealthImport.tsx` (new)
- `src/components/layout/DrawerAppleHealthImport.test.tsx` (new)
- `src/components/layout/HeaderAccount.tsx` (DrawerAppleHealthImport added to drawer)
- `src/app/(app)/dashboard/page.tsx` (Import from Apple Health section removed; uses loadImportedFromStorage from lib)

## Dev Agent Record

### Completion Notes List

- Extracted IMPORTED_STORAGE_KEY, loadImportedFromStorage, saveImportedToStorage to src/lib/cycle/imported-storage.ts so dashboard (Cycle insights) and drawer share the same storage.
- Removed entire Import from Apple Health section from dashboard (file input, review, status, clear); dashboard still loads importedData from storage for Cycle insights.
- Added DrawerAppleHealthImport: Choose file, parseAppleHealthFile, ImportReviewEdit, confirm → mergeCycleHistory + replaceCycleHistory + saveImportedToStorage; success/error feedback; Clear imported data when present. No data sent to server.
- **Code review (2026-02-12):** Added unit tests for imported-storage (load/save roundtrip, invalid data, clear).

### Change Log

- 2026-02-12: Implemented move of Import from Apple Health from dashboard to account drawer; extracted imported-storage lib; tests added.
- 2026-02-12: Code review: added imported-storage.test.ts.

## Code Review (AI) — 2026-02-12

**Outcome:** Approve (test coverage fix applied).

**Finding fixed:** New lib module `imported-storage` had no tests. Added `src/lib/cycle/imported-storage.test.ts` (4 tests: empty, no periodStartDates, roundtrip, clear).

**Artifact:** `_bmad-output/implementation-artifacts/code-review-9-3-move-import-from-apple-health-into-account-drawer.md`
