# Code Review: 9-3-move-import-from-apple-health-into-account-drawer

**Story:** 9-3-move-import-from-apple-health-into-account-drawer  
**Review date:** 2026-02-12  
**Reviewer:** BMad code-review workflow (adversarial)

---

## Git vs Story

- **Scope:** Story File List (no git diff). All listed files exist and match implementation.

---

## Acceptance Criteria Verification

| AC | Requirement | Status | Evidence |
|----|-------------|--------|----------|
| 1 | Import from Apple Health section removed from dashboard | ✅ | Dashboard has no Import section; only Cycle insights, Your cycle, This week. |
| 2 | "Import from Apple Health" item in account drawer | ✅ | DrawerAppleHealthImport in HeaderAccount with heading "Import from Apple Health". |
| 3 | Behavior unchanged: upload, review-and-edit, confirm → client-only history | ✅ | Same flow: parseAppleHealthFile, ImportReviewEdit, mergeCycleHistory, replaceCycleHistory. |
| 4 | Same parsing and ImportReviewEdit flow from drawer | ✅ | DrawerAppleHealthImport uses same components and history APIs. |
| 5 | No raw file or full history sent to server | ✅ | All logic client-side; no API calls for import. |

---

## Task Audit

All tasks marked [x] are implemented. Dashboard section removed; drawer item added with full flow.

---

## Findings

### CRITICAL

- None.

### MEDIUM (addressed during review)

1. **No unit tests for imported-storage**  
   New lib module had no tests. Project rule: add tests for new/changed code.  
   **Fix applied:** Added `src/lib/cycle/imported-storage.test.ts` (empty storage, invalid shape, roundtrip, clear).  
   **Location:** `src/lib/cycle/imported-storage.ts`

### LOW

2. **Dashboard does not refresh when drawer changes imported data**  
   Dashboard loads `importedData` only on mount (`useEffect(..., [])`). If the user imports or clears from the drawer while the dashboard is open, the dashboard still shows old Cycle insights until refresh/navigation. Acceptable for this story; optional improvement: storage event listener or shared context.  
   **Location:** `src/app/(app)/dashboard/page.tsx`

3. **DrawerAppleHealthImport tests do not cover review-and-edit flow**  
   Tests only assert static content (heading, Choose file, PDF/device). No test that when `reviewData` is set, ImportReviewEdit is rendered. Acceptable; integration covered by existing ImportReviewEdit tests.  
   **Location:** `DrawerAppleHealthImport.test.tsx`

4. **mergeCycleHistory mock in drawer test**  
   Mock `(a, b) => [...a, ...b]` does not match real merge (dedupe by start). Only affects tests that trigger confirm; current tests do not. LOW.  
   **Location:** `DrawerAppleHealthImport.test.tsx`

---

## Summary

- **Critical:** 0  
- **Medium:** 1 (fixed: added imported-storage tests)  
- **Low:** 3 (documented; no code change required)

**Verdict:** Implementation meets all ACs. Test coverage gap for imported-storage addressed in review.

---

## Fixes Applied

- Added `src/lib/cycle/imported-storage.test.ts` with 4 tests (empty, invalid shape, roundtrip, clear).
