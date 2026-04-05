# Story 3.3: Dashboard — cycle view and one action display

Status: done

## Story

As a signed-in user who has set her cycle,
I want to see my current cycle position, phase, and the one weekly action,
so that I know what to do this week.

## Acceptance Criteria

1. **Given** the user has cycle params loaded (from Epic 2) **When** they open the dashboard (or main post-onboarding view) **Then** they see a simple cycle view: current day in cycle and current phase name.
2. **And** they see the one weekly action (single line of text from Story 3.2).
3. **And** the cycle view and action use only client-side cycle logic (no phase/action from API).
4. **And** if cycle params are missing, they are directed to onboarding.
5. **And** layout is clear and minimal per product (no extra logging or dashboards).

## Tasks / Subtasks

- [x] Dashboard page uses useCycleParams() and shows content only when params exist (AC: 1, 2, 4)
- [x] Cycle view: day in cycle + phase name via getCycleState(params) (AC: 1, 3)
- [x] Weekly action via getWeeklyAction(state.phase) (AC: 2, 3)
- [x] Show "Past typical cycle end. Has your period started?" when isPastTypicalEnd (AC: 1 edge case)
- [x] Clear, minimal layout; no extra logging (AC: 5)

## Dev Notes

- **Redirect to onboarding:** Handled by CycleParamsProvider (Story 2.3); dashboard guards with params == null and shows short message while redirecting.
- **Client-only:** Dashboard is a client component; getCycleState and getWeeklyAction run in browser.

### References

- Epics: _bmad-output/planning-artifacts/epics.md (Story 3.3)
- Stories 3.1 (phase), 3.2 (action), 2.3 (load params)

## Dev Agent Record

### Completion Notes List

- Dashboard page is a client component using useCycleParams(), getCycleState(params), and getWeeklyAction(state.phase). Displays "Day X · Phase" and the one weekly action in two sections; shows "Past typical cycle end. Has your period started?" when isPastTypicalEnd. Layout is minimal; redirect to onboarding when params missing is handled by provider.

### File List

- src/app/(app)/dashboard/page.tsx
