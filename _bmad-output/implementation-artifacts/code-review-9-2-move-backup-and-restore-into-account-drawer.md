# Code Review: 9-2-move-backup-and-restore-into-account-drawer

**Story:** 9-2-move-backup-and-restore-into-account-drawer  
**Review date:** 2026-02-12  
**Reviewer:** BMad code-review workflow (adversarial)

---

## Git vs Story

- **Git:** Not used for diff; review scope = story File List.
- **Story File List:** All 4 files verified. Dashboard correctly no longer contains Backup & restore UI; drawer contains DrawerBackupRestore.

---

## Acceptance Criteria Verification

| AC | Requirement | Status | Evidence |
|----|-------------|--------|----------|
| 1 | Backup & restore section removed from dashboard | ✅ | Dashboard page has no Backup & restore section; imports no longer included restore-only APIs for that block. |
| 2 | "Backup & restore" item added to account drawer | ✅ | HeaderAccount renders DrawerBackupRestore in drawer with heading "Backup & restore". |
| 3 | Behavior unchanged: export and import from file in drawer | ✅ | DrawerBackupRestore: Import from file, Export my data, same history APIs. |
| 4 | Success/error feedback (e.g. "Imported N cycles") | ✅ | restoreStatus state; success shows "Imported N cycles.", error shows result.error. |
| 5 | No backup/restore data sent to server | ✅ | Only getCycleHistory, downloadCycleHistoryExport, importCycleHistoryFromFile (client-only). |

---

## Task Audit

All tasks marked [x] are implemented. Removal from dashboard and addition to drawer verified.

---

## Findings

### CRITICAL (fixed during review)

1. **Dashboard regression: getCycleHistory removed from imports but still used**  
   In `handleImportConfirm`, the dashboard calls `getCycleHistory()` to merge Apple Health import with existing history. The 9.2 change removed `getCycleHistory` (and `downloadCycleHistoryExport`, `importCycleHistoryFromFile`) from dashboard imports but left `getCycleHistory()` in use. This caused a build/runtime failure.  
   **Location:** `src/app/(app)/dashboard/page.tsx`  
   **Fix applied:** Re-added `getCycleHistory` to the dashboard import from `@/lib/cycle/history`. Dashboard still needs it for the Apple Health import confirm flow (merge with existing history).

### MEDIUM

2. **No test for import success/error feedback**  
   Story AC4 requires success/error feedback. Tests only assert static content (heading, buttons, "No history" / "Export my data"). No test verifies that after a successful import the success message appears or that importCycleHistoryFromFile is invoked.  
   **Location:** `DrawerBackupRestore.test.tsx`  
   **Recommendation:** Acceptable for this story; optional follow-up: add test that mocks importCycleHistoryFromFile and asserts success/error message in DOM.

### LOW

3. **Drawer list structure**  
   Drawer uses `<ul><li>DrawerBackupRestore</li><li>Sign out</li></ul>`. Backup & restore is a section (heading + content), not a single action. Semantically a list of actions is slightly off; could use a `<nav>` or separate sections. Not blocking.  
   **Location:** `HeaderAccount.tsx`

4. **File input reset**  
   `handleImportFile` correctly resets `e.target.value = ""` so the same file can be selected again. No issue.

---

## Summary

- **Critical:** 1 (fixed: dashboard getCycleHistory import).
- **Medium:** 1 (test coverage for import feedback; acceptable).
- **Low:** 1 (drawer list semantics).

**Verdict:** Implementation meets all ACs. Critical regression from 9.2 removal of dashboard Backup & restore (missing getCycleHistory import) fixed during review.

---

## Fixes Applied

- Restored `getCycleHistory` to dashboard imports; dashboard Apple Health confirm flow works again.
