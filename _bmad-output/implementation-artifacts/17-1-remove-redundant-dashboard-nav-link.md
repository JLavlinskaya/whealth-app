# Story 17.1: Remove redundant Dashboard nav link

Status: done

## Story

As a user,
I want the navigation to show only "Cycle tracking" and my avatar (no separate "Dashboard" link),
so that the nav is cleaner and I know the logo takes me home.

## Acceptance Criteria

1. There is no "Dashboard" text link in the nav bar
2. The logo ("whealth") still links to `/dashboard`
3. "Cycle tracking" link and avatar remain unchanged

## Tasks / Subtasks

- [x] Task 1: Remove the "Dashboard" `<Link>` from the nav (AC: #1, #2, #3)
  - [x] 1.1 Open `src/app/(app)/layout.tsx`
  - [x] 1.2 Delete the Dashboard `<Link>` block (lines 24-29)
  - [x] 1.3 Verify the logo link to `/dashboard` is untouched
  - [x] 1.4 Verify "Cycle tracking" link and `<HeaderAccount />` remain
- [x] Task 2: Add/update test for nav links (AC: #1, #2, #3)
  - [x] 2.1 Add a test that asserts no "Dashboard" text link exists in the nav
  - [x] 2.2 Assert "Cycle tracking" link exists
  - [x] 2.3 Assert logo links to `/dashboard`

## Dev Notes

### What to change

**Single file edit** in `src/app/(app)/layout.tsx`:

Remove this block from inside the `<nav>` element:

```tsx
<Link
  href="/dashboard"
  className="text-sm font-medium text-neutral-600 hover:text-neutral-900"
>
  Dashboard
</Link>
```

**Do NOT touch:**
- The logo `<Link href="/dashboard">whealth</Link>` (line 14) — it must remain as the home link
- The "Cycle tracking" `<Link>` (lines 18-22)
- The `<HeaderAccount />` component (line 30)

### Current layout.tsx structure (before change)

```
header
├── logo ("whealth") → /dashboard        ← KEEP
├── nav
│   ├── "Cycle tracking" → /cycle-tracking ← KEEP
│   ├── "Dashboard" → /dashboard           ← REMOVE
│   └── <HeaderAccount /> (avatar)         ← KEEP
```

### After change

```
header
├── logo ("whealth") → /dashboard        ← unchanged
├── nav
│   ├── "Cycle tracking" → /cycle-tracking ← unchanged
│   └── <HeaderAccount /> (avatar)         ← unchanged
```

### Architecture compliance

- No API or database changes required
- No cycle logic changes
- Pure frontend layout edit in `src/app/(app)/layout.tsx`
- Follows existing naming patterns (PascalCase components, Tailwind utility classes)

### Testing

- Framework: Vitest
- Test file: `src/app/(app)/layout.test.tsx` (create if not present)
- Render `AppLayout` and assert:
  - No link with text "Dashboard" in nav (the logo link text is "whealth", not "Dashboard", so it won't false-positive)
  - Link with text "Cycle tracking" exists and points to `/cycle-tracking`
  - Logo text "whealth" exists and links to `/dashboard`
- Mock `@clerk/nextjs` and `CycleParamsProvider` as needed for rendering

### Anti-patterns to avoid

- Do NOT remove the logo link to `/dashboard` — it is the way users get home
- Do NOT rename or reroute the logo
- Do NOT change any other nav items or header styling
- Do NOT add a new route or page

### Project Structure Notes

- Alignment: `src/app/(app)/layout.tsx` is the correct location for the app shell header and nav — matches the project structure from architecture
- No variances detected

### References

- [Source: _bmad-output/brainstorming/brainstorming-session-2026-02-17.md#1. Remove Dashboard button from navigation]
- [Source: _bmad-output/planning-artifacts/epics.md#Epic 17 Story 17.1]
- [Source: src/app/(app)/layout.tsx — current nav implementation]

## Dev Agent Record

### Agent Model Used

claude-4.6-opus-high-thinking (Cursor)

### Debug Log References

### Completion Notes List

- Removed the "Dashboard" `<Link>` from `<nav>` in `src/app/(app)/layout.tsx` (AC #1)
- Logo ("whealth") link to `/dashboard` preserved (AC #2)
- "Cycle tracking" link and `<HeaderAccount />` avatar unchanged (AC #3)
- Created `src/app/(app)/layout.test.tsx` with 6 tests: no Dashboard link, logo links to /dashboard, Cycle tracking link, avatar, nav has exactly 2 links, aria-label
- Red-green-refactor cycle followed: test written first (RED), code edited (GREEN)
- Full suite: 283 tests pass, 0 regressions
- **Code review fixes applied:** Removed React import (use vitest esbuild jsx: automatic + type-only ReactNode); added nav aria-label; strengthened tests (exact href list, logo regex, beforeEach, nav item count)
- Sprint status: 17-1 → done

### Change Log

- 2026-02-17: Implemented Story 17.1 — removed Dashboard nav link, added layout tests
- 2026-02-17: Code review fixes — vitest config, aria-label, test coverage improvements

### File List

- `src/app/(app)/layout.tsx` (modified — removed Dashboard Link, type-only ReactNode, aria-label on nav)
- `src/app/(app)/layout.test.tsx` (new — 6 tests for nav links)
- `vitest.config.ts` (modified — esbuild jsx: automatic)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` (modified — Epic 17 entries)
