# Story 23.1: PhaseContextRow Component

Status: done

## Story

As a user,
I want to see my current phase and day at a glance when I open the app,
so that I immediately know where I am in my cycle without any interaction.

## Acceptance Criteria

1. **Given** the user is authenticated with cycle data **When** the dashboard loads **Then** `PhaseContextRow` renders a 52px `PhaseWheel` with `desaturated`, `showNumber={false}`, and the current phase as active segment
2. **And** the phase name (e.g. "Luteal") is displayed in `text-base font-semibold text-gray-800` beside the wheel
3. **And** the current day number (e.g. "Day 18") is displayed in `text-xs text-neutral-400` below the phase name
4. **And** a `?` button renders to the right of the phase name — wired up but popover content deferred to Epic 24
5. **And** `PhaseContextRow` has `aria-label="Current phase: [name], day [N]"`
6. **And** the component is placed at the top of the dashboard page below the app header

## Tasks / Subtasks

- [x] Task 1: Create `PhaseContextRow` component (AC: #1, #2, #3, #4, #5)
  - [x] 1.1 Create `src/components/cycle/PhaseContextRow.tsx`
  - [x] 1.2 Accept props: `phase: CyclePhase`, `cycleDay: number`
  - [x] 1.3 Render 52px `PhaseWheel` with `desaturated showNumber={false}` and current phase
  - [x] 1.4 Display phase name in `text-base font-semibold text-gray-800` beside wheel
  - [x] 1.5 Display "Day N" in `text-xs text-neutral-400` below phase name
  - [x] 1.6 Add `?` button to the right with `aria-label="What is [phase] phase?"` — no popover yet (Epic 24)
  - [x] 1.7 Set `aria-label="Current phase: [name], day [N]"` on the container
- [x] Task 2: Write PhaseContextRow tests (AC: #1–#5)
  - [x] 2.1 Create `src/components/cycle/PhaseContextRow.test.tsx`
  - [x] 2.2 Test renders PhaseWheel with size=52, desaturated, showNumber=false
  - [x] 2.3 Test renders phase name formatted correctly
  - [x] 2.4 Test renders "Day N" label
  - [x] 2.5 Test renders `?` button with correct aria-label
  - [x] 2.6 Test container has `aria-label="Current phase: [name], day [N]"`
- [x] Task 3: Integrate into dashboard (AC: #6)
  - [x] 3.1 Import `PhaseContextRow` in `src/app/(app)/dashboard/page.tsx`
  - [x] 3.2 Replace existing "Current cycle" section with `PhaseContextRow` at top
  - [x] 3.3 Keep existing "This week" and "Cycle insights" sections unchanged
- [x] Task 4: Update dashboard tests (AC: #6)
  - [x] 4.1 Update `src/app/(app)/dashboard/page.test.tsx` for new structure
  - [x] 4.2 Test PhaseContextRow aria-label appears on dashboard
  - [x] 4.3 Run full test suite to confirm zero regressions

## Dev Notes

### Architecture Requirements

- **New file:** `src/components/cycle/PhaseContextRow.tsx` — the component
- **New test file:** `src/components/cycle/PhaseContextRow.test.tsx`
- **Modify:** `src/app/(app)/dashboard/page.tsx` — replace "Current cycle" section with PhaseContextRow
- **Modify:** `src/app/(app)/dashboard/page.test.tsx` — update for new structure

### Component Design

```tsx
// src/components/cycle/PhaseContextRow.tsx
interface PhaseContextRowProps {
  phase: CyclePhase;
  cycleDay: number;
}
```

Layout: horizontal flex row
- Left: 52px PhaseWheel (desaturated, no center number)
- Center: phase name (formatted) + "Day N" stacked vertically
- Right: `?` button (no-op click handler for now, wired in Epic 24)

### Existing Code to Reuse

| What | File | Notes |
|---|---|---|
| `PhaseWheel` | `src/components/cycle/PhaseWheel.tsx` | size=52, desaturated, showNumber=false |
| `formatPhaseName` | `src/lib/cycle/format.ts` | "menstrual" → "Menstruation" |
| `CyclePhase` type | `src/lib/cycle/types.ts` | Type for phase prop |

### Testing Standards

- **Framework:** Vitest — explicit imports
- **Render method:** `renderToStaticMarkup` from `react-dom/server`
- **Run tests:** `npm run test:run`

### What NOT to Do

- Do NOT implement popover content — deferred to Epic 24
- Do NOT change "This week" or "Cycle insights" sections
- Do NOT add `ActionCard` or `PeriodCTAButton` — those are Stories 23.2 and 23.3

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6

### Debug Log References

None — clean implementation, no blockers.

### Completion Notes List

- Created `src/components/cycle/PhaseContextRow.tsx`:
  - Accepts `phase: CyclePhase` and `cycleDay: number` props
  - Renders 52px `PhaseWheel` with `desaturated`, `showNumber={false}`
  - Phase name in `text-base font-semibold text-gray-800` beside wheel
  - "Day N" in `text-xs text-neutral-400` below phase name
  - `?` button with `aria-label="What is [phase] phase?"` (no popover — deferred to Epic 24)
  - Container `aria-label="Current phase: [name], day [N]"`
- Created `src/components/cycle/PhaseContextRow.test.tsx` with 9 tests covering: wheel props, phase name formatting, day label, ? button aria-label, container aria-label, all-phase rendering
- Updated `src/app/(app)/dashboard/page.tsx`: replaced old "Current cycle" section with `PhaseContextRow`; removed unused `formatPhaseName` and `PhaseWheel` imports
- Updated `src/app/(app)/dashboard/page.test.tsx`: tests adapted for PhaseContextRow structure; mock lastPeriodStart updated to produce stable menstrual phase for deterministic assertions
- All 432 tests pass across 44 test files (zero regressions)

### File List

- `src/components/cycle/PhaseContextRow.tsx` — new (PhaseContextRow component)
- `src/components/cycle/PhaseContextRow.test.tsx` — new (9 tests)
- `src/app/(app)/dashboard/page.tsx` — modified (replaced "Current cycle" section with PhaseContextRow)
- `src/app/(app)/dashboard/page.test.tsx` — modified (updated for new dashboard structure)

### Change Log

- 2026-04-05: Story 23.1 implemented — created PhaseContextRow, integrated into dashboard, updated tests
