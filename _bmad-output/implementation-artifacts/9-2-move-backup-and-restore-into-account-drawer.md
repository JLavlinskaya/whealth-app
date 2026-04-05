# Story 9.2: Move Backup & restore into account drawer

Status: done

## Story

As a user,
I want to access **Backup & restore** from the account drawer instead of the dashboard,
so that the dashboard is simpler and data actions live in one place.

## Acceptance Criteria

1. **Given** the account drawer exists (Story 9.1) and Backup & restore currently lives on the dashboard **When** we move this feature per implementation brief **Then** the **Backup & restore** section is **removed from the dashboard**.
2. **And** a **"Backup & restore"** item is added to the account drawer.
3. **And** behavior is unchanged: user can export (backup) and import from file (restore) from the drawer.
4. **And** success/error feedback (e.g. "Imported N cycles") is shown as today.
5. **And** no backup/restore data is sent to the server.

## Tasks / Subtasks

- [x] Remove Backup & restore section from dashboard (AC: 1)
- [x] Add Backup & restore to account drawer (AC: 2)
  - [x] Export (download) and Import from file with same behavior as current dashboard
  - [x] Success/error feedback in drawer (AC: 4)
- [x] Ensure no backup/restore data sent to server (AC: 5) — client-only; already true

## Dev Notes

- Dashboard Backup & restore: `src/app/(app)/dashboard/page.tsx` (section with restoreInputRef, restoreStatus, Export my data, Import from file). Use `getCycleHistory`, `downloadCycleHistoryExport`, `importCycleHistoryFromFile` from `@/lib/cycle/history`.
- Drawer content is in `HeaderAccount.tsx`; add a Backup & restore block (can be a small component or inline) with same UX.
- Implementation brief: Backup & restore lives only in the account drawer; remove from dashboard.

## File List

- `src/components/layout/DrawerBackupRestore.tsx` (new)
- `src/components/layout/DrawerBackupRestore.test.tsx` (new)
- `src/components/layout/HeaderAccount.tsx` (Backup & restore added to drawer)
- `src/app/(app)/dashboard/page.tsx` (Backup & restore section removed; getCycleHistory kept for Apple Health confirm)

## Dev Agent Record

### Completion Notes List

- Removed Backup & restore section from dashboard (restoreInputRef, restoreStatus, Export/Import UI).
- Added DrawerBackupRestore component: Export my data, Import from file, success/error feedback; uses getCycleHistory, downloadCycleHistoryExport, importCycleHistoryFromFile from @/lib/cycle/history.
- Wired DrawerBackupRestore into HeaderAccount drawer. No backup/restore data sent to server (client-only).
- **Code review (2026-02-12):** Fixed dashboard regression: re-added getCycleHistory to dashboard imports (still required for Apple Health import confirm merge).

### Change Log

- 2026-02-12: Implemented move of Backup & restore from dashboard to account drawer; tests added.
- 2026-02-12: Code review: restored getCycleHistory in dashboard for handleImportConfirm.

## Code Review (AI) — 2026-02-12

**Outcome:** Approve (critical fix applied).

**Finding fixed:** Dashboard called getCycleHistory() in handleImportConfirm but it had been removed from imports when Backup & restore was moved to the drawer. Re-added getCycleHistory to dashboard imports so Apple Health import confirm still merges with existing history.

**Artifact:** `_bmad-output/implementation-artifacts/code-review-9-2-move-backup-and-restore-into-account-drawer.md`
