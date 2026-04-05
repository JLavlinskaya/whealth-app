# Story 17.6: History is the first item in the account drawer

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a user,
I want **History** to be the first item I see in the account drawer,
so that my most-used action is the easiest to reach.

## Acceptance Criteria

1. **Given** the user opens the account drawer
   **When** the drawer items render
   **Then** the order is: **History**, Backup & restore, Import from Apple Health, Delete all data, Delete account, Sign out
   **And** all items function identically to before (no behavior change, only position)

## Tasks / Subtasks

- [x] **Reorder drawer items in HeaderAccount** (AC: 1)
  - [x] Move the History `<li>` block (button + ref) to be the **first** child inside the `<ul>` in `src/components/layout/HeaderAccount.tsx`
  - [x] Keep Backup & restore, Import from Apple Health, Delete all data, Delete account, Sign out in that order after History
  - [x] No prop, styling, or behavior changes — only move the JSX block
- [x] **Update / add test for drawer item order** (AC: 1)
  - [x] In `src/components/layout/HeaderAccount.test.tsx`, add a test that renders the drawer open and asserts "History" appears before "Backup" / "Import" / "Delete" / "Sign out" in the markup
- [x] **Verification**
  - [x] Visually confirm drawer order matches AC
  - [x] Confirm every item still works (History opens modal, Backup & restore, Import, Delete all data, Delete account, Sign out)
  - [x] Run `npm run test:run`

## Dev Notes

### What exists today (so you don't reinvent anything)

- **Drawer items live in a single file:** `src/components/layout/HeaderAccount.tsx` (lines 58–91)
- **Current `<ul>` order:**
  1. `<DrawerBackupRestore />`
  2. `<DrawerAppleHealthImport />`
  3. History button (with `historyButtonRef`)
  4. `<DrawerDeleteAllData />`
  5. `<DrawerDeleteAccount />`
  6. Sign out button
- **AccountDrawer shell:** `src/components/layout/AccountDrawer.tsx` — renders `{children}` inside an `<aside>`. No ordering logic; order comes from the JSX in `HeaderAccount.tsx`.
- **CycleHistoryModal** is rendered separately at the bottom of `HeaderAccount` and is opened by setting `historyModalOpen` state — moving the History `<li>` does **not** affect the modal rendering.
- **Existing test file:** `src/components/layout/HeaderAccount.test.tsx` — uses `renderToStaticMarkup` with Clerk mocks. Drawer is closed by default in SSR, so to test drawer item order you need to either: (a) render with drawer open (pass state), or (b) import and test `HeaderAccount` with a wrapper that opens the drawer.

### Required change (small, local, safe)

Move the History `<li>` block (lines 66–73 of `HeaderAccount.tsx`) to be the **first** `<li>` inside the `<ul>`, before `<DrawerBackupRestore />`.

**Target JSX order inside `<ul>`:**

```tsx
<ul className="space-y-4">
  <li>
    <button ref={historyButtonRef} ...>History</button>
  </li>
  <li><DrawerBackupRestore /></li>
  <li><DrawerAppleHealthImport /></li>
  <li><DrawerDeleteAllData /></li>
  <li><DrawerDeleteAccount /></li>
  <li><button onClick={() => signOut(...)}>Sign out</button></li>
</ul>
```

No props, class names, refs, or callbacks change — only the position of the `<li>` in the list.

### Testing guidance (Vitest)

The existing tests use `renderToStaticMarkup` and the drawer is **closed** by default (returns `null`), so the item list is not in the initial HTML.

**Option A (recommended — simplest):** Directly test that the source order is correct by rendering the drawer items in isolation. Since `AccountDrawer` renders `{children}` directly, you could:
- Import `HeaderAccount` and mock the drawer to always render children (override `AccountDrawer` mock to just render `<div>{children}</div>`).
- Assert text content order: `History` index < `Backup` index < `Import` index < `Delete all data` index < `Delete account` index < `Sign out` index.

**Option B (lightweight):** Snapshot or string-index assertion on the full rendered HTML with drawer forced open. The current pattern already uses `renderToStaticMarkup`, so you can set initial state or mock `useState` to start with `drawerOpen = true`.

### Scope boundaries / guardrails

- **Do not** change any drawer item's behavior, props, styling, or component implementation.
- **Do not** modify `AccountDrawer.tsx`, `DrawerBackupRestore.tsx`, `DrawerAppleHealthImport.tsx`, `DrawerDeleteAllData.tsx`, `DrawerDeleteAccount.tsx`, or `CycleHistoryModal.tsx`.
- **Do not** change the Sign out button or its `onClick`.
- **No** API/DB changes; this is a UI-only ordering change.
- **Do not** rename any refs, callbacks, or state variables.

### Project Structure Notes

- Drawer parent: `src/components/layout/HeaderAccount.tsx`
- Drawer shell: `src/components/layout/AccountDrawer.tsx`
- Tests: `src/components/layout/HeaderAccount.test.tsx`
- All item components are already imported — no new imports needed.

### References

- [Source: `_bmad-output/planning-artifacts/epics.md` — Epic 17, Story 17.6]
- [Source: `_bmad-output/implementation-artifacts/sprint-status.yaml` — `17-6-history-first-item-in-account-drawer`]
- [Source: `src/components/layout/HeaderAccount.tsx` — current drawer item order in `<ul>` (lines 58–91)]
- [Source: `src/components/layout/AccountDrawer.tsx` — shell renders `{children}` directly]

## Git Intelligence Summary

- Repo has minimal commit history (`fe0f7f8` "Brainstorm 1"). Low signal for pattern inference.
- Previous story (17.5) established pattern: UI-only changes in layout components, test with `renderToStaticMarkup`, Clerk mocks.

## Latest Tech Notes (2026 snapshot)

- This change is **pure JSX reordering** — no dependency upgrades or new libraries needed.
- Current stack: Next.js `^15.1.0`, React `^19.0.0`, Vitest `^4.0.18`.

## Dev Agent Record

### Agent Model Used

Claude claude-4.6-opus (Cursor)

### Debug Log References

### Completion Notes List

- Moved History `<li>` block to first position in the `<ul>` inside `HeaderAccount.tsx` (AC #1).
- Added ordering regression test asserting full item order: History < Backup & restore < Import from Apple Health < Delete all data < Delete account < Sign out (AC #1).
- Restored the “drawer is closed by default” SSR behavior test, and used a per-test `AccountDrawer` mock only where needed for ordering assertions.
- Full suite: 325 tests pass across 40 files, zero regressions.

### Change Log

- 2026-02-17: Implemented Story 17.6 — History is now the first item in the account drawer; added ordering regression test.
- 2026-02-17: Senior code review — improved `HeaderAccount.test.tsx` to avoid misleading global mocks and make ordering assertions less brittle; approved.

### File List

- `src/components/layout/HeaderAccount.tsx` (modified — reordered drawer items, History now first)
- `src/components/layout/HeaderAccount.test.tsx` (modified — added drawer item order test; per-test drawer mock; restored default-closed behavior test)
- `_bmad-output/implementation-artifacts/17-6-history-first-item-in-account-drawer.md` (modified — status/tasks/notes)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` (modified — 17-6 → in-progress → review → done)

## Senior Developer Review (AI)

**Date:** 2026-02-17  
**Outcome:** Approve (after fixes)

### Findings (with resolution)

- [x] **[MEDIUM] Misleading global drawer mock in tests** (`src/components/layout/HeaderAccount.test.tsx`)  
  Global mocking of `AccountDrawer` made the “drawer is closed by default” test meaningless and reduced coverage.  
  **Fix:** Removed the global mock; restored the closed-by-default assertion; used a per-test `vi.doMock("./AccountDrawer", ...)` only for ordering checks.

- [x] **[MEDIUM] Brittle ordering assertions** (`src/components/layout/HeaderAccount.test.tsx`)  
  `indexOf("Backup")` and scanning the full HTML could produce false positives if strings appear outside the drawer list.  
  **Fix:** Narrowed assertions to the `<ul class="space-y-4">...</ul>` substring and matched more specific label fragments (e.g. `>Backup &amp; restore<`).

- [ ] **[LOW] Git-based auditing is currently low-signal**  
  With the repository largely untracked, `git diff` cannot reliably validate “changed vs unchanged” across stories.  
  **Suggestion:** Commit a baseline soon so future code reviews can use `git diff` for change verification.
