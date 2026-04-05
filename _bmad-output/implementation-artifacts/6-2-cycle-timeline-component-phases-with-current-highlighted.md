# Story 6.2: Cycle timeline component (phases with current highlighted)

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a user,
I want to see a visual timeline of my cycle phases with the current phase clearly highlighted,
so that I understand where I am in my cycle at a glance.

## Acceptance Criteria

1. **Given** the current phase is known (from Story 6.1) **When** the dashboard (or cycle view) is rendered **Then** a **CycleTimeline** component (e.g. `src/components/cycle/CycleTimeline.tsx`) displays the four phases in order: Menstruation → Follicular → Ovulatory → Luteal.
2. **And** the **current phase** is visually highlighted (e.g. different color, label, or indicator).
3. **And** the component uses only client-side phase logic (no API call for phase).
4. **And** the timeline is readable and minimal per product brief.

## Tasks / Subtasks

- [x] Create `src/components/cycle/CycleTimeline.tsx` with props `{ phase: CyclePhase; cycleDay?: number }`; no API/fetch (AC: 1, 2, 3)
- [x] Define display order via a constant array (e.g. `PHASE_ORDER: CyclePhase[] = ['menstrual','follicular','ovulatory','luteal']`); do not rely on TypeScript union order for iteration (AC: 1)
- [x] Render four phases in that order with labels: Menstruation, Follicular, Ovulatory, Luteal (reuse dashboard-style label: capitalize first letter, or extract shared helper from dashboard’s `formatPhaseName`) (AC: 1)
- [x] Visually highlight the current phase (e.g. distinct background, border, or "Current" label); expose to assistive tech (e.g. `aria-current="true"` or `aria-label` on current item) (AC: 2)
- [x] Keep UI minimal and readable: simple list or horizontal bar; Tailwind; match dashboard (neutral-50, neutral-500, text-neutral-900) (AC: 4)
- [x] Add tests with Vitest only (no RTL in project): test phase order and current-phase logic; see `src/lib/cycle/*.test.ts` for patterns (AC: 2, 4)

## Dependencies

- **Story 6.1** (Phase logic with period length): Current phase is available via `getCycleState(params).phase`. CycleTimeline receives `phase` as a prop; no direct call to phase.ts required in the component, but parent (dashboard in 6.3) will pass `state.phase`.

## Dev Notes

- **Phase order:** Use an explicit constant array for display order (e.g. `['menstrual','follicular','ovulatory','luteal']`). Do not iterate over the `CyclePhase` type; union order is not guaranteed.
- **Display names:** Same as dashboard: "Menstruation", "Follicular", "Ovulatory", "Luteal". Reuse or mirror dashboard’s `formatPhaseName` (capitalize first letter); optionally extract to a shared helper (e.g. `src/lib/cycle/format.ts` or next to phase.ts) used by both dashboard and CycleTimeline.
- **Location:** `src/components/cycle/CycleTimeline.tsx`. Create folder `src/components/cycle/` if it does not exist.
- **Styling:** Tailwind CSS; align with dashboard (e.g. `neutral-50`, `neutral-500`, `text-neutral-900`). Minimal = no heavy charts; a simple row of phase pills or a compact horizontal timeline is sufficient.
- **Props:** Minimal interface, e.g. `{ phase: CyclePhase; cycleDay?: number }` so parent can pass current phase and optionally show "Day X" context. No `CycleParams` or API call inside the component.
- **Story 6.3** will embed this component on the dashboard; 6.2 only builds the component so it can be rendered with a given `phase`.

### Project Structure Notes

- Components live under `src/components/`. Cycle-specific UI → `src/components/cycle/`. Existing pattern: `src/components/providers/CycleParamsProvider.tsx`. No API routes in components; phase from `@/lib/cycle/phase` and types from `@/lib/cycle/types`.

### References

- Epics: _bmad-output/planning-artifacts/epics.md (Story 6.2, Epic 6)
- Architecture: _bmad-output/planning-artifacts/architecture-whealth-app-2026-02-11.md — "Cycle timeline component (phases + current highlighted)", client-only phase logic
- Story 6.1: Phase from `getCycleState(params).phase`; types in `src/lib/cycle/types.ts` (`CyclePhase`)

## Previous Story Intelligence (6.1)

- **Phase API:** `getCycleState(params)` returns `{ cycleDay, phase, isPastTypicalEnd }`. `phase` is `CyclePhase` (menstrual | follicular | ovulatory | luteal). Use this in the parent that renders CycleTimeline; pass `phase` (and optionally `cycleDay`) as props.
- **Types:** Import `CyclePhase` from `@/lib/cycle/types`. No new types needed for the timeline if we only show phase labels and highlight one.
- **Testing:** Vitest only (no React Testing Library in project). Put tests next to source (e.g. `CycleTimeline.test.tsx`). Test phase order and which item is "current"; follow patterns in `src/lib/cycle/*.test.ts`. No new testing dependencies.
- **Dashboard:** Uses `useCycleParams()`, `getCycleState(effectiveParams)`, Tailwind, neutral colors. CycleTimeline should fit the same visual language; Story 6.3 will integrate it into the dashboard page.

## Dev Agent Record

### Implementation Plan

- Added `src/lib/cycle/format.ts` with `formatPhaseName(phase)` so dashboard and CycleTimeline share one label implementation; dashboard now imports it and local `formatPhaseName` was removed.
- Created `src/components/cycle/CycleTimeline.tsx`: exported `PHASE_ORDER`, props `{ phase, cycleDay? }`, maps over `PHASE_ORDER` and renders pills with Tailwind; current phase gets stronger border/background and `aria-current="true"` / `aria-label="… (current)"`; optional "Day X" when `cycleDay` provided.
- Tests: `src/lib/cycle/format.test.ts` (formatPhaseName); `src/components/cycle/CycleTimeline.test.tsx` (PHASE_ORDER length/order, labels via formatPhaseName, current-phase equality).

### Completion Notes List

CycleTimeline component implemented. Four phases in fixed order (PHASE_ORDER); current phase highlighted with border/background and aria-current/aria-label. Shared formatPhaseName in lib/cycle/format.ts; dashboard updated to use it. Vitest tests for format and for phase order/current logic; render test added (renderToStaticMarkup) for Menstruation label and aria-current. Code review fixes: "menstrual" → "Menstruation" in formatPhaseName; JSDoc corrected; empty-string guard; component render test. All 54 tests pass.

## Senior Developer Review (AI)

**Outcome:** Approve (after fixes).  
**Findings addressed:** 1 HIGH, 2 MEDIUM. All fixed automatically.

- **HIGH** First phase label: formatPhaseName("menstrual") now returns "Menstruation"; tests and CycleTimeline labels updated.
- **MEDIUM** JSDoc: Updated to "Returns human-readable phase label: 'menstrual' → 'Menstruation'; other phases capitalized."
- **MEDIUM** Component render test: Added test using renderToStaticMarkup to assert Menstruation, aria-current, and (current) in output; added React import to CycleTimeline for test environment.

### File List

- src/lib/cycle/format.ts (formatPhaseName: menstrual→Menstruation, JSDoc, empty guard)
- src/lib/cycle/format.test.ts
- src/components/cycle/CycleTimeline.tsx (PHASE_ORDER, CycleTimeline component)
- src/components/cycle/CycleTimeline.test.tsx
- src/app/(app)/dashboard/page.tsx (import formatPhaseName from lib)
- _bmad-output/implementation-artifacts/6-2-cycle-timeline-component-phases-with-current-highlighted.md
- _bmad-output/implementation-artifacts/sprint-status.yaml

## Change Log

- 2026-02-12: Story 6.2 implemented. CycleTimeline component, shared formatPhaseName, tests; all AC satisfied.
- 2026-02-12: Code review fixes. formatPhaseName: menstrual → Menstruation, JSDoc, empty guard; CycleTimeline render test; React import in component. Status → done.
