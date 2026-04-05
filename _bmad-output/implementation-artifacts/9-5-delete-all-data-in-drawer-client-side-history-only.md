# Story 9.5: Delete all data in drawer (client-side history only)

Status: done

## Story

As a user,
I want a **Delete all data** option in the account drawer that clears only my **client-side cycle history**,
so that I can reset my local history without affecting my account or server-synced cycle params.

## Acceptance Criteria

1. **Given** the account drawer exists and client-only history exists (Epic 8) **When** we add **"Delete all data"** per implementation brief **Then** a **"Delete all data"** item is added to the account drawer.
2. **And** before delete, a **confirmation** is shown (e.g. modal or inline) explaining that only local cycle history will be cleared.
3. **And** on confirm, **only client-side cycle history** is cleared (e.g. history-store); **no** API call to clear cycle params or other server data (C4).
4. **And** the user sees success feedback; cycle params (last period, cycle length, period length, etc.) remain unchanged on server and in app.
5. **And** after delete, the drawer can be closed and the user continues in the app.

## Tasks / Subtasks

- [x] Add "Delete all data" item to account drawer (AC: 1)
- [x] Show confirmation before delete (AC: 2)
  - [x] Explain only local cycle history will be cleared
- [x] On confirm clear only client-side history; no API call (AC: 3, 4)
- [x] Success feedback; user can close drawer and continue (AC: 4, 5)

## Dev Notes

- Clear history via replaceCycleHistory([]) from @/lib/cycle/history (writes to history-store). No API call.
- Confirmation modal or inline: explain "Only your local cycle history on this device will be cleared. Your account and synced settings (last period, cycle length, etc.) will not be changed."

## File List

- `src/components/layout/DrawerDeleteAllData.tsx` (new)
- `src/components/layout/DrawerDeleteAllData.test.tsx` (new)
- `src/components/layout/HeaderAccount.tsx` (modified: add DrawerDeleteAllData between History and Sign out)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` (9-5 set in-progress then review)

## Dev Agent Record

### Completion Notes List

- DrawerDeleteAllData: "Delete all data" button opens confirmation dialog; dialog explains only local cycle history will be cleared; Confirm "Clear history" calls replaceCycleHistory([]) only (no API); success message "Cycle history cleared."; Escape and overlay close dialog.
- Tests: DrawerDeleteAllData.test.tsx (renders button, no replaceCycleHistory on mount). history.test.ts covers replaceCycleHistory([]).
- **Code review (AI):** Return focus to trigger on dialog close; focus trap inside dialog (Tab/Shift+Tab); body scroll lock when confirmation open; test fixed to assert confirmation copy in component source and renamed "initial markup does not show confirmation dialog".

### Change Log
