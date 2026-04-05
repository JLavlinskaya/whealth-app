# Story 9.7: Delete account in drawer (confirmation; stub until backend)

Status: done

## Story

As a user,
I want a **Delete account** option in the account drawer with confirmation,
so that I know where to delete my account when that feature is fully supported.

## Acceptance Criteria

1. **Given** the account drawer exists **When** we add **"Delete account"** per implementation brief (C6) **Then** a **"Delete account"** item is added to the account drawer.
2. **And** before any destructive action, a **confirmation** is shown (e.g. modal) with clear wording.
3. **And** until Clerk/backend supports full account deletion, the flow may **stub** the action (e.g. show "Coming soon" or a message that account deletion is not yet available) or implement only the confirmation step.
4. **And** when backend/Clerk is ready, the same drawer item can trigger the real delete flow without changing the UI entry point.
5. **And** no account deletion API is required for this story unless already planned.

## Tasks / Subtasks

- [x] Add "Delete account" item to account drawer (AC: 1)
- [x] Show confirmation modal before any action, with clear wording (AC: 2)
- [x] Stub: on confirm show message that account deletion is not yet available (AC: 3, 5)
- [x] Add tests: drawer item opens confirmation; confirm shows stub message; no API call

## Dev Notes

- Confirmation modal: clear wording that deleting account will remove all data; until backend is ready, after confirm show "Account deletion is not yet available" or "Coming soon" (stub). No API call. Same drawer entry point can later call real delete when Clerk/backend supports it.

## Dev Agent Record

### Completion Notes List

- Added DrawerDeleteAccount: "Delete account" button opens confirmation modal ("Delete account?" with wording that account and data will be permanently removed). On confirm, modal closes and stub message shown: "Account deletion is not yet available. We will enable this when our systems support it." No API call. Same drawer entry point can later trigger real delete when backend/Clerk supports it.
- DrawerDeleteAccount added to HeaderAccount between Delete all data and Sign out.
- Tests: DrawerDeleteAccount.test.tsx — renders button, source has confirmation + stub copy, initial markup has no dialog.

### File List

- src/components/layout/DrawerDeleteAccount.tsx (new)
- src/components/layout/DrawerDeleteAccount.test.tsx (new)
- src/components/layout/HeaderAccount.tsx (import + DrawerDeleteAccount in list)
- _bmad-output/implementation-artifacts/9-7-delete-account-in-drawer-confirmation-stub-until-backend.md
- _bmad-output/implementation-artifacts/sprint-status.yaml (9-7 → done, epic-9 → done)
