# Story 17.2: Remove "Your cycle" heading and show Day + Phase only

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a user,
I want to see just my cycle day number and phase name on the dashboard (no "Your cycle" heading),
so that the dashboard is more direct and less cluttered.

## Acceptance Criteria

1. The `<h2>Your cycle</h2>` heading is removed
2. The "Day {N} · {Phase}" text remains visible
3. The CycleTimeline component remains (replaced by phase wheel in Story 17.3)

## Tasks / Subtasks

- [x] Task 1: Remove "Your cycle" heading from dashboard (AC: #1, #2, #3)
  - [x] 1.1 Open `src/app/(app)/dashboard/page.tsx`
  - [x] 1.2 Delete the `<h2 className="text-sm font-medium text-neutral-500">Your cycle</h2>` line (line 74)
  - [x] 1.3 Verify "Day {N} · {Phase}" paragraph remains
  - [x] 1.4 Verify CycleTimeline component remains unchanged
- [x] Task 2: Update dashboard tests (AC: #1, #2)
  - [x] 2.1 In `src/app/(app)/dashboard/page.test.tsx`, remove assertion `expect(html).toContain("Your cycle")`
  - [x] 2.2 Add assertion that "Day" and phase name (e.g. "Menstruation") are present in the rendered output
  - [x] 2.3 Keep existing CycleTimeline assertions (Cycle phases, Menstruation)

## Dev Notes

### What to change

**Single file edit** in `src/app/(app)/dashboard/page.tsx`:

Remove this line from the cycle section (around line 74):

```tsx
<h2 className="text-sm font-medium text-neutral-500">Your cycle</h2>
```

**Do NOT touch:**
- The "Day {state.cycleDay} · {formatPhaseName(state.phase)}" paragraph
- The CycleTimeline component
- The "Past typical cycle end" conditional block
- Any other sections (This week, Cycle insights)

### Current structure (before change)

```
<section> (cycle card)
├── <h2>Your cycle</h2>           ← REMOVE
├── <p>Day {N} · {Phase}</p>     ← KEEP
├── <div><CycleTimeline /></div> ← KEEP
└── {state.isPastTypicalEnd && ...} ← KEEP
```

### After change

```
<section> (cycle card)
├── <p>Day {N} · {Phase}</p>     ← first content, no heading above
├── <div><CycleTimeline /></div> ← KEEP
└── {state.isPastTypicalEnd && ...} ← KEEP
```

### Architecture compliance

- No API or database changes
- No cycle logic changes
- Pure frontend UI edit in `src/app/(app)/dashboard/page.tsx`
- Uses existing `formatPhaseName` from `src/lib/cycle/format.ts`
- CycleTimeline from `src/components/cycle/CycleTimeline.tsx` unchanged

### Testing

- Framework: Vitest
- Test file: `src/app/(app)/dashboard/page.test.tsx`
- Update assertions:
  - Remove: `expect(html).toContain("Your cycle")`
  - Add: Assert "Day" appears (e.g. `expect(html).toMatch(/Day \d+/)` or similar)
  - Keep: CycleTimeline content (Cycle phases, Menstruation)
- Mock `useCycleParams` with `mockParams` (lastPeriodStart, cycleLength, periodLength) as in existing test

### Previous story intelligence (17.1)

- Story 17.1 removed Dashboard nav link from `src/app/(app)/layout.tsx`
- Tests live next to source: `*.test.tsx` alongside component
- Vitest with esbuild jsx: automatic; mock `@clerk/nextjs` and providers as needed
- Red-green-refactor: write test first, then implement

### Anti-patterns to avoid

- Do NOT remove the "Day {N} · {Phase}" text — it is the primary cycle info
- Do NOT remove or modify CycleTimeline — Story 17.3 will replace it with phase wheel
- Do NOT change the section structure (card, border, padding)
- Do NOT add a new heading or label — the goal is less clutter

### Project Structure Notes

- Dashboard: `src/app/(app)/dashboard/page.tsx`
- Cycle components: `src/components/cycle/`
- Format helpers: `src/lib/cycle/format.ts`
- Matches architecture: cycle view + timeline in dashboard

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Epic 17 Story 17.2]
- [Source: _bmad-output/brainstorming/brainstorming-session-2026-02-17.md]
- [Source: src/app/(app)/dashboard/page.tsx — current implementation]

## Dev Agent Record

### Agent Model Used

claude-4.6-opus-high-thinking (Cursor)

### Debug Log References

### Completion Notes List

- Removed `<h2>Your cycle</h2>` from dashboard cycle section (AC #1)
- "Day {N} · {Phase}" paragraph retained as first content in section (AC #2)
- CycleTimeline component unchanged (AC #3)
- Updated dashboard test: removed "Your cycle" assertion, added Day/phase assertions, added `expect(html).not.toContain("Your cycle")`
- Full suite: 322 tests pass, 0 regressions
- **Code review fixes applied:** Added `aria-label="Current cycle"` to cycle section for accessibility; refactored tests (static import, aria-label assertion, phase assertion comment)

### Senior Developer Review (AI)

**Date:** 2026-02-17  
**Outcome:** Approve (after fixes)

**Findings addressed:**
- [x] [MEDIUM] Cycle section lacked aria-label — added `aria-label="Current cycle"`
- [x] [MEDIUM] Document outline — aria-label provides screen reader landmark
- [x] [LOW] Completion Notes test count — updated to 322
- [x] [LOW] Test: dynamic import — refactored to static import
- [x] [LOW] Phase assertion comment — added clarifying comment

### Change Log

- 2026-02-17: Implemented Story 17.2 — removed "Your cycle" heading, updated dashboard tests
- 2026-02-17: Code review fixes — aria-label, test refactor, completion notes

### File List

- `src/app/(app)/dashboard/page.tsx` (modified — removed h2 heading, added aria-label)
- `src/app/(app)/dashboard/page.test.tsx` (modified — updated assertions, static import, aria-label test)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` (modified — 17-2 → done)
