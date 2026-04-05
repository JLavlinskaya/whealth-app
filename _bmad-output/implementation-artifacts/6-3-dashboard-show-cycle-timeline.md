# Story 6.3: Dashboard — show cycle timeline

Status: done

## Story

As a signed-in user who has set her cycle,
I want the dashboard to show the cycle timeline in addition to the existing cycle view and one action,
so that I see where I am in my cycle at a glance.

## Acceptance Criteria

1. **Given** the user has cycle params loaded (including periodLength from Epic 5) **When** they open the dashboard **Then** the dashboard includes the **CycleTimeline** component (Story 6.2).
2. **And** the cycle view and phase use the updated phase logic with period length (Story 6.1).
3. **And** existing cycle view and one action remain; layout stays clear and minimal.

## Tasks / Subtasks

- [x] Import CycleTimeline from `@/components/cycle/CycleTimeline` on the dashboard page (AC: 1)
- [x] Render CycleTimeline with `phase={state.phase}` and `cycleDay={state.cycleDay}` (state from getCycleState(effectiveParams)) (AC: 1, 2)
- [x] Place the timeline so layout stays clear and minimal (e.g. above or below "Your cycle"; same section or adjacent section) (AC: 3)
- [x] Ensure no duplicate phase logic or API calls; dashboard already uses getCycleState (AC: 2)
- [x] Add or extend tests if needed (e.g. dashboard renders CycleTimeline when params loaded)

## Dependencies

- **Story 6.1** (Phase logic with period length): getCycleState already used on dashboard; phase is correct.
- **Story 6.2** (CycleTimeline component): Component exists; dashboard only needs to import and render it.

## Dev Notes

- Dashboard page: `src/app/(app)/dashboard/page.tsx`. It already has `state = getCycleState(effectiveParams)` and `effectiveParams` includes periodLength. Pass `state.phase` and `state.cycleDay` to CycleTimeline.
- Layout: Add a small section or a line for the timeline (e.g. "Cycle phases" with CycleTimeline below "Your cycle" text). Keep sections in current order or insert timeline after "Your cycle" block.
- No new API or phase logic; just wire the existing component.

## Dev Agent Record

### Implementation Plan

- Imported CycleTimeline on dashboard; rendered it inside the "Your cycle" section after the Day · phase line, with `phase={state.phase}` and `cycleDay={state.cycleDay}`. Wrapped in a div with aria-label for clarity. No new API or phase logic; getCycleState(effectiveParams) already provides correct phase (Story 6.1). No new tests added; existing suite passes and integration is straightforward.

### Completion Notes

Dashboard now shows CycleTimeline in the "Your cycle" section. Timeline displays four phases with current highlighted; state comes from existing getCycleState(effectiveParams). Layout unchanged except for the timeline block; cycle view and one action remain. Code review fixes: removed redundant aria-label on wrapper div; added dashboard page test (renders CycleTimeline when params loaded); React import for test env. All 55 tests pass.

## Senior Developer Review (AI)

**Outcome:** Approve (after fixes).  
**Findings addressed:** 2 MEDIUM. Fixed automatically.

- **MEDIUM** Redundant aria-label: Removed `aria-label="Cycle phases"` from wrapper div; CycleTimeline’s ul already has it.
- **MEDIUM** No dashboard test: Added `src/app/(app)/dashboard/page.test.tsx` that mocks useCycleParams and asserts rendered HTML contains "Cycle phases", "Menstruation", "Your cycle".

### File List

- src/app/(app)/dashboard/page.tsx (import CycleTimeline; render with state.phase, state.cycleDay; wrapper div for spacing only; React import)
- src/app/(app)/dashboard/page.test.tsx (new: renders CycleTimeline when params loaded)
- _bmad-output/implementation-artifacts/6-3-dashboard-show-cycle-timeline.md
- _bmad-output/implementation-artifacts/sprint-status.yaml

## Change Log

- 2026-02-12: Story 6.3 implemented. Dashboard shows CycleTimeline in Your cycle section; all AC satisfied.
- 2026-02-12: Code review fixes. Removed redundant aria-label; added dashboard page test; React import. Status → done.
