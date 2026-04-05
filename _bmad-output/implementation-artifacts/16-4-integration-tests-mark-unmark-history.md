# Story 16.4: Integration tests — mark/unmark; stored marked days and history rows

Status: pending

## Story

As a developer,
I want integration tests that cover mark day and unmark day flows, and verify stored marked days, derived cycles, and history rows,
so that the full flow is regression-safe.

## Acceptance Criteria

1. **Given** the calendar flows are implemented  
   **When** we run integration tests  
   **Then** we cover: user marks a day (with and without gap auto-fill); user unmarks a day (including last day and middle-of-period)  
   **And** we assert that marked days in the store and derived cycle/period rows in history match expectations after each action  
   **And** recalc and "new overwrites old" behavior are verified

## Tasks / Subtasks

- [ ] Integration test: mark one day → store has that date; derived cycles and history row updated (AC: #1)
- [ ] Integration test: mark day that creates gap < 7 days → gap auto-filled in store; derived cycles correct (AC: #1)
- [ ] Integration test: unmark day (last day of period; middle of period) → store updated; recalc; history reflects (AC: #1)
- [ ] (Note) No period-ended prompt tests — product decision: no automatic prompts.
- [ ] Assert "new overwrites old": after any change, only one current state in store; no version history (AC: #1)
- [ ] Run tests in CI or pre-commit where appropriate

## Dev Notes

- **Source:** Brainstorming 2026-02-13 — Epic 16; decision trees 1–3.
- **Scope:** Epics 11, 12, 13. Tests can be Vitest integration (store + derive + UI) or E2E (Playwright) depending on project.
- **Recalc:** Verify that after mark/unmark, derived cycles and history rows match expected boundaries (last menstrual day = end of cycle, etc.).

### References

- [Source: _bmad-output/planning-artifacts/epics.md — Epic 16, Story 16.4]
- [Source: _bmad-output/brainstorming/brainstorming-session-2026-02-13.md — Trees 1–3]

---

## Developer Context (for Dev Agent)

### Epic and story context

- **Epic 16:** Edge cases & integration. Story 16.4 is the integration test suite for the calendar redesign flows.
- **Dependencies:** All of 11, 12, 13 implemented (or mocked where appropriate).

### Technical requirements

- Tests: (1) Mark day → assert store, assert derived cycles/history. (2) Mark creating gap → assert auto-fill. (3) Unmark last day → assert new last menstrual day. (4) Unmark middle → one period with gap. (5) Overwrite: no duplicate or versioned state.
- Use Vitest (or project test runner); optionally Playwright for full UI. Mock or use real store per project.

### Testing requirements

- All scenarios above have at least one test; CI runs them. No regressions on recalc or overwrite behavior.

---

## Dev Agent Record

### Completion Notes List

(To be filled when story is implemented.)

### File List

(TBD after implementation.)
