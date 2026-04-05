# Story 11.1: Persist marked days (schema/store, device-only, optional history depth)

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a developer,
I want marked days stored in a device-only store with optional history depth setting,
so that calendar and recalc have a single source of truth and we respect user choice for how far back to keep data.

## Acceptance Criteria

1. **Given** the calendar redesign uses "marked days only" (no precomputed cycle ranges as source of truth)  
   **When** the app persists cycle data  
   **Then** only the set of marked dates is stored (e.g. in client-only store / localStorage or existing history store)  
   **And** storage is device-only (no server sync of marked days)  
   **And** user can optionally choose how far back history goes (history depth setting)  
   **And** new data overwrites old (no version history)

## Tasks / Subtasks

- [x] Define schema/store for marked days (set of dates); e.g. extend or replace existing history store (AC: #1)
- [x] Persist only marked dates; no precomputed cycle/period ranges as source of truth (AC: #1)
- [x] Ensure storage is device-only (no API sync of marked days) (AC: #1)
- [x] Add optional history depth setting (user chooses how far back to keep data) (AC: #1)
- [x] Enforce new data overwrites old (no version history) (AC: #1)
- [x] Add or update tests for store read/write and history depth

## Dev Notes

- **Source:** Calendar redesign from brainstorming 2026-02-13. Marked days only; device-only; new overwrites old.
- **Existing:** Epic 8 has client-only cycle history store (`history-store.ts`); consider extending for marked-days shape or new store key.
- **Locale:** DD.MM, week start Monday (Epic 11 scope; calendar bounds in 11.5).

### References

- [Source: _bmad-output/planning-artifacts/epics.md — Epic 11, Story 11.1]
- [Source: _bmad-output/brainstorming/brainstorming-session-2026-02-13.md]
- [Source: _bmad-output/implementation-artifacts/cycle-tracking-calendar-implementation-by-epics.md]

---

## Developer Context (for Dev Agent)

### Epic and story context

- **Epic 11:** Data model & cycle engine (calendar redesign). Foundation for Epics 12–16. This story establishes the only source of truth: marked days (set of dates), device-only, optional history depth, no version history.
- **Dependencies:** None within Epic 11. Epic 8 (client-only history) may share persistence pattern; do not sync marked days to server.

### Technical requirements

- Store: set of dates (e.g. `Set<string>` YYYY-MM-DD or array); persist in localStorage or existing client store.
- No server API for marked days; device-only.
- History depth: optional user setting limiting how far back data is kept/shown; implement as config or setting read by store.
- On write: replace previous state (overwrite), do not append versions.

### Testing requirements

- Unit tests: add/remove marked days, read back, overwrite behavior; history depth filters correctly when implemented.

---

## Change Log

- 2026-02-13: Story implemented. New marked-days store (localStorage), optional history depth, overwrite semantics; tests added.
- 2026-02-13: Code review fixes applied. Cutoff month-boundary fix; trim storage on setHistoryDepth; exported storage keys; 3 new tests (empty array, quota, trim); depth test asserts excluded date.

---

## Dev Agent Record

### Completion Notes List

- Implemented `marked-days-store.ts`: device-only localStorage for a set of marked dates (YYYY-MM-DD). No API sync.
- Added `MarkedDays` type in `types.ts`. Store key `whealth-marked-days`; optional `whealth-marked-days-history-depth` (months).
- `getMarkedDays()` / `setMarkedDays()`: read/write with overwrite semantics; invalid dates filtered; deduped and sorted.
- `getHistoryDepth()` / `setHistoryDepth(months | null)`: optional “how far back” in months; `getMarkedDays()` filters by cutoff when set.
- SSR-safe: all functions no-op or return [] when `window`/`localStorage` undefined.
- Tests: 20 tests in `marked-days-store.test.ts` (read/write, overwrite, dedupe, history depth, trim on setHistoryDepth, SSR, empty array, quota swallow).
- **Code review fixes (2026-02-13):** Cutoff uses first day of month N months ago to avoid month-boundary bug; setHistoryDepth trims storage to depth window; storage keys exported for tests; tests for setMarkedDays([]), excluded date assertion, setItem throw swallowed, setHistoryDepth trim.

### File List

- src/lib/cycle/types.ts (modified — added MarkedDays type)
- src/lib/cycle/marked-days-store.ts (new)
- src/lib/cycle/marked-days-store.test.ts (new)
- _bmad-output/implementation-artifacts/sprint-status.yaml (modified — added epic-11, 11-1-persist-marked-days-device-only)

---

## Senior Developer Review (AI)

**Review date:** 2026-02-13  
**Reviewer:** Adversarial code review (BMM code-review workflow)  
**Outcome:** Approve (all findings fixed)

### Summary

- **Git vs story:** Repo has only untracked files; story File List matches claimed implementation (src/lib/cycle only). No discrepancy.
- **ACs:** All four AC aspects implemented (marked dates only, device-only, optional history depth, overwrite).
- **Tasks:** All six tasks have implementation evidence.
- **Issues found:** 2 Medium, 5 Low — all fixed automatically (see Completion Notes).

### Action Items

- [x] [AI-Review][MEDIUM] **cutoffDateForDepthMonths month-boundary bug** — Fixed: cutoff now uses first day of month N months ago (setDate(1)).
- [x] [AI-Review][MEDIUM] **History depth only filters on read** — Fixed: setHistoryDepth(months) now trims stored marked days. — Storage is never trimmed; old dates remain in localStorage. AC says “how far back history goes” — clarify or implement “trim storage when depth is set” if product intent is to actually remove old data. [marked-days-store.ts:33–53]
- [x] [AI-Review][LOW] **setHistoryDepth invalid values silent** — Documented in JSDoc; no-op intentional.
- [x] [AI-Review][LOW] **Duplicate storage key constants in test** — Fixed: store exports keys; tests import.
- [x] [AI-Review][LOW] **No test for setMarkedDays([])** — Fixed: added test.
- [x] [AI-Review][LOW] **History-depth test should assert excluded date** — Fixed: test asserts not.toContain 2025-01-01.
- [x] [AI-Review][LOW] **No test for localStorage quota / setItem throw** — Fixed: added test.
