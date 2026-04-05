# Story 9.4: History in drawer opens cycle history in pop-up

Status: done

## Story

As a user,
I want to open my **cycle history** from the account drawer in a **pop-up (modal)**,
so that I can view it without leaving the current page.

## Acceptance Criteria

1. **Given** the account drawer exists and client-only cycle history exists (Epic 8) **When** the user taps **"History"** in the account drawer **Then** a **pop-up (modal/overlay)** opens showing the user's cycle history (from the client store).
2. **And** the history is displayed in a readable format (e.g. list of cycles with start/end or dates).
3. **And** the user can close the pop-up (e.g. overlay click or close button) and return to the drawer or page.
4. **And** no full-page navigation to a history route is required; History is modal-only per brief.
5. **And** no history data is sent to the server.

## Tasks / Subtasks

- [x] Add "History" item to account drawer (AC: 1)
- [x] Implement pop-up (modal) with cycle history from getCycleHistory() (AC: 1, 2)
  - [x] Readable format: list of cycles with start/end or dates
  - [x] Close on overlay click or close button (AC: 3)
- [x] No history route; modal only (AC: 4)
- [x] No history data sent to server (AC: 5) — client-only

## Dev Notes

- Cycle history: getCycleHistory() from @/lib/cycle/history; returns CycleHistoryEntry[] (start, end?).
- Drawer: HeaderAccount.tsx; add History button that opens a modal. Modal can be a new component (e.g. CycleHistoryModal) or inline.
- Implementation brief: "History" opens cycle history in a pop-up (modal), not a full page.

## File List

- `src/components/layout/CycleHistoryModal.tsx` (new)
- `src/components/layout/CycleHistoryModal.test.tsx` (new)
- `src/components/layout/HeaderAccount.tsx` (History item + CycleHistoryModal)

## Dev Agent Record

### Completion Notes List

- Added "History" button in account drawer; on tap opens CycleHistoryModal.
- CycleHistoryModal: overlay + centered dialog, title "Cycle history", list from getCycleHistory() with formatted dates (start–end or "Started … (ongoing)"); close on overlay or close button; Escape closes; focus management. No route; no data to server.
- **Code review (2026-02-12):** Focus return when modal closes: CycleHistoryModal accepts optional returnFocusRef; HeaderAccount passes historyButtonRef so focus returns to History button.

### Change Log

- 2026-02-12: Implemented History in drawer opening cycle history in pop-up modal; tests added.
- 2026-02-12: Code review: focus return to History button on modal close.

## Code Review (AI) — 2026-02-12

**Outcome:** Approve (a11y fix applied).

**Finding fixed:** Focus was not returned to the "History" trigger when the modal closed. Added optional returnFocusRef to CycleHistoryModal and HeaderAccount now passes historyButtonRef so focus returns to the History button on close.

**Artifact:** `_bmad-output/implementation-artifacts/code-review-9-4-history-in-drawer-opens-cycle-history-in-pop-up.md`
