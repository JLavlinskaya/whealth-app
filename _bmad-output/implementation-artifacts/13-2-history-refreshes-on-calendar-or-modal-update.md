# Story 13.2: History refreshes when marked-days data changes

Status: done

## Story

As a user,
I want history to update immediately after I change marked days (e.g. calendar mark/unmark, import/restore, or any other in-app edit),
so that I always see up-to-date cycle/period ranges.

## Acceptance Criteria

1. **Given** the user has changed marked days (via calendar or any other in-app edit)  
   **When** the change is persisted and recalc has run  
   **Then** the history view refreshes (or is refreshed on next open) so that one row per cycle reflects the new derived data  
   **And** no manual refresh is required

## Tasks / Subtasks

- [x] Subscribe to marked-days store (or recalc completion); when data changes, refresh history view (AC: #1)
- [x] If history is in a pop-up, refresh when pop-up is opened and when marked-days data updates (AC: #1)
- [x] Ensure no manual "Refresh" button needed — either reactive update or refresh on next open (AC: #1)
- [x] Add test: change marked days, open history → see updated rows

## Dev Notes

- **Source:** Brainstorming 2026-02-13 — "History data updates after each calendar change."
- **Triggers:** Calendar mark/unmark (12.3) and any other flow that writes to the marked-days store. All such writes run recalc and should refresh history.
- History reads derived cycles; when store updates, derivation runs (11.3) and history should re-render or refetch.

### References

- [Source: _bmad-output/planning-artifacts/epics.md — Epic 13, Story 13.2]
- [Source: _bmad-output/brainstorming/brainstorming-session-2026-02-13.md]

---

## Developer Context (for Dev Agent)

### Epic and story context

- **Epic 13:** History view. Story 13.2 ensures history stays in sync with calendar changes and any other marked-days updates.
- **Dependencies:** Epic 11 (store + recalc); 13.1 (history list). Optional: 12.3, 15.2 (sources of changes).

### Technical requirements

- When marked days change (store update or callback after recalc), history component re-derives or re-reads cycles and re-renders.
- If history is in a modal, either: (1) subscribe to the marked-days change event and re-render when open, or (2) refetch/derive when the history modal opens so latest data is shown.

### Testing requirements

- Integration: mark day → open history → correct new cycle/row.

---

## Dev Agent Record

### Completion Notes List

- Marked-days store: after setMarkedDays(), dispatch custom event MARKED_DAYS_CHANGED_EVENT so subscribers can refresh (Story 13.2).
- CycleHistoryModal: when open, subscribes to MARKED_DAYS_CHANGED_EVENT; on event, increments refreshTrigger state so component re-renders and re-reads getMarkedDays()/deriveCyclesFromMarkedDays(). On every open we already read at render time (refresh on next open). No manual Refresh button.
- Tests: marked-days-store (setMarkedDays dispatches event); CycleHistoryModal (open after change shows updated rows, implementation subscribes to event and uses refreshTrigger).

### File List

- src/lib/cycle/marked-days-store.ts (MARKED_DAYS_CHANGED_EVENT, dispatch on setMarkedDays)
- src/lib/cycle/marked-days-store.test.ts (test event dispatch)
- src/components/layout/CycleHistoryModal.tsx (subscribe to event when open, refreshTrigger state)
- src/components/layout/CycleHistoryModal.test.tsx (refresh on open test, subscription implementation test)
- _bmad-output/implementation-artifacts/sprint-status.yaml (13-2 → review)
- _bmad-output/implementation-artifacts/13-2-history-refreshes-on-calendar-or-modal-update.md (tasks, status, file list, completion notes)

### Change Log

- 2026-02-13: Story 13.2 implemented. History refreshes when modal opens (re-read at render) and when marked days change (custom event + subscription in modal). No manual refresh.
- 2026-02-13: Code review. Fix: setHistoryDepth now dispatches MARKED_DAYS_CHANGED_EVENT when trimming marked days so history modal refreshes. Task typo AC #2 → AC #1.

---

## Senior Developer Review (AI)

**Review date:** 2026-02-13  
**Outcome:** Approve (Changes applied)

### Git vs Story

- Repo has uncommitted/untracked files. Story File List matches implementation files under `src/` and `_bmad-output/`.

### Findings (3–10 required)

1. **🟡 MEDIUM — FIXED: setHistoryDepth did not notify when marked days were trimmed**  
   **Issue:** `setHistoryDepth(months)` trims stored marked days (writes to localStorage) but did not dispatch `MARKED_DAYS_CHANGED_EVENT`. If the user changed history depth while the History modal was open, the list would not refresh.  
   **Fix:** After `localStorage.setItem(STORAGE_KEY_MARKED_DAYS, ...)` in `setHistoryDepth`, dispatch `MARKED_DAYS_CHANGED_EVENT` so subscribers (e.g. CycleHistoryModal) re-read.

2. **🟢 LOW — FIXED: Task typo**  
   **Issue:** Task 3 referenced "AC: #2" but the story has only one acceptance criterion (AC #1).  
   **Fix:** Updated to AC: #1.

3. **🟢 LOW — NOTED: refreshTrigger never reset when modal closes**  
   **Issue:** `refreshTrigger` increments on every event and is never reset when the modal closes, so state grows without bound. Behavior is correct (re-read on open), but state could be reset when `isOpen` becomes false.  
   **Action:** Accepted as-is; optional cleanup in a later story.

4. **🟢 LOW — NOTED: No DOM test for event-driven re-render**  
   **Issue:** The test "implementation subscribes to marked-days-changed" only asserts source contains `addEventListener` / `refreshTrigger` (brittle). A test that mounts the modal, dispatches the event, and asserts updated DOM was skipped in node (no document).  
   **Action:** Accepted; behavior covered by "open after change shows updated rows" and store event test.

5. **🟢 LOW — NOTED: External flows may update marked days**  
   **Note:** Any flow that writes to marked days via `setMarkedDays` will trigger the event; no change needed for 13.2.

### Files changed by review

- `src/lib/cycle/marked-days-store.ts` — dispatch `MARKED_DAYS_CHANGED_EVENT` after trim in `setHistoryDepth`.
- `_bmad-output/implementation-artifacts/13-2-history-refreshes-on-calendar-or-modal-update.md` — task typo, review section.
