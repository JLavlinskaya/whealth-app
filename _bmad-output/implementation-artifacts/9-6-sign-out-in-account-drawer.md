# Story 9.6: Sign out in account drawer

Status: done

## Story

As a user,
I want **Sign out** available in the account drawer,
so that I can sign out from the same place as other account actions.

## Acceptance Criteria

1. **Given** the account drawer exists and auth is Clerk **When** we add **"Sign out"** to the drawer per implementation brief **Then** a **"Sign out"** item is present in the account drawer.
2. **And** tapping it signs the user out (e.g. via Clerk sign-out) and redirects as per app design (e.g. to landing or sign-in).
3. **And** if sign-out was previously only on the avatar dropdown, it is now in the drawer (avatar opens drawer only).

## Tasks / Subtasks

- [x] Add "Sign out" item to account drawer (AC: 1)
- [x] Tapping it signs out via Clerk and redirects to / (AC: 2)
- [x] Avatar opens drawer only; sign-out in drawer (AC: 3)

## Dev Notes

- HeaderAccount already implements: custom avatar opens AccountDrawer; drawer contains "Sign out" button that calls useClerk().signOut({ redirectUrl: "/" }). No UserButton dropdown. Story satisfied by existing implementation.

## Change Log

- 2026-02-13: Story verified done; implementation already in HeaderAccount.tsx (Sign out button in drawer, Clerk signOut, redirectUrl: "/").

## Dev Agent Record

### Completion Notes List

- No code change required. HeaderAccount.tsx (lines 76–84) has "Sign out" in the account drawer; onClick calls signOut?.({ redirectUrl: "/" }). Avatar opens drawer only (no Clerk UserButton dropdown). Story 9.6 acceptance criteria met.

### File List

- _bmad-output/implementation-artifacts/9-6-sign-out-in-account-drawer.md (new)
- _bmad-output/implementation-artifacts/sprint-status.yaml (9-6 → done)
