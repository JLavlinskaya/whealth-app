# Story 3.2: Phase-based weekly action (diet + exercise in one line)

Status: done

## Story

As a user,
I want one concrete action per week that combines diet and exercise based on my phase,
so that I have a single, doable thing to focus on.

## Acceptance Criteria

1. **Given** the current phase is known (from Story 3.1) **When** the app needs the weekly action **Then** a function (e.g. in `src/lib/cycle/actions.ts`) returns one string per phase (e.g. "Add one iron-rich meal and one rest day" for menstrual).
2. **And** content is phase-to-action mapping; static rules in MVP (no A/B or personalization).
3. **And** the string is diet + exercise in one line per product brief.
4. **And** logic runs only on the client.
5. **And** all four phases have a defined action.

## Tasks / Subtasks

- [x] Add src/lib/cycle/actions.ts with getWeeklyAction(phase) (AC: 1, 4)
- [x] Static PHASE_ACTIONS map: menstrual, follicular, ovulatory, luteal (AC: 2, 3, 5)
- [x] Each action string is diet + exercise in one line (AC: 3)
- [x] No import of actions in API routes (AC: 4)

## Dev Notes

- **Content source:** backend-logic-next-steps.md (Menstrual: iron + rest; Follicular: strength + protein; Ovulatory: high intensity + energizing; Luteal: rest + magnesium).
- **Usage:** Dashboard (Story 3.3) will call getWeeklyAction(state.phase) after getCycleState(params).

### References

- Epics: _bmad-output/planning-artifacts/epics.md (Story 3.2)
- Backend logic: _bmad-output/planning-artifacts/backend-logic-next-steps.md

## Dev Agent Record

### Completion Notes List

- Added src/lib/cycle/actions.ts with getWeeklyAction(phase) and PHASE_ACTIONS map. All four phases have one string (diet + exercise in one line). Logic is client-side only; no API imports.

### File List

- src/lib/cycle/actions.ts
