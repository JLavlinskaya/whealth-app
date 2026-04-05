# Story 8.1: Client-only cycle history store

Status: done

## Story

As a developer,
I want cycle history (list of cycles: start/end or start+length) persisted only on the client,
so that we support Set your cycle (start/end), Apple Health import (after review), and analytics without storing history on the server.

## Acceptance Criteria

1. **Given** the architecture requires client-only cycle history **When** the app needs to read or write cycle history **Then** a **history store** (e.g. `src/lib/cycle/history-store.ts`) persists data in client storage (e.g. localStorage or IndexedDB).
2. **And** helper functions (e.g. in `src/lib/cycle/history.ts`) provide read/write, and optionally export/import format.
3. **And** history is updated when: (1) user completes Set your cycle start/end (Epic 5 Story 5.4), (2) user confirms import after review-and-edit (Epic 7 Story 7.2).
4. **And** no cycle history is sent to the API or stored on the server.
5. **And** data shape is documented or typed (e.g. array of `{ start, end? }` or `{ start, length? }`) for export/import compatibility.

## Tasks / Subtasks

- [x] Define CycleHistoryEntry type (start: YYYY-MM-DD, end?: YYYY-MM-DD) and CycleHistory = entry[] (AC: 5)
- [x] Implement history-store.ts: get/set from localStorage (or in-memory fallback when not in browser); key per user or single key (AC: 1, 4)
- [x] Implement history.ts: getCycleHistory(), appendCycleEntryStart/End(), replaceCycleHistory(); export-friendly shape (AC: 2, 3)
- [x] Ensure no cycle history is sent to API (client-only; document in code) (AC: 4)
- [x] Add tests for history store and history helpers

### Review Follow-ups (AI)
- [x] [AI-Review][HIGH] Validate start/end date format (YYYY-MM-DD) in append and replace [history.ts, history-store.ts]
- [x] [AI-Review][HIGH] Filter stored entries by valid date shape in history-store [history-store.ts]
- [x] [AI-Review][MEDIUM] Avoid mutating array from getStoredCycleHistory in appendCycleEntryEnd [history.ts]
- [x] [AI-Review][MEDIUM] Add tests for non-client (SSR): get returns [], set is no-op [history-store.test.ts]
- [x] [AI-Review][MEDIUM] Clarify no in-memory fallback when not in browser (Dev Notes)
- [ ] [AI-Review][LOW] Optional: validate/normalize in replaceCycleHistory
- [ ] [AI-Review][LOW] Optional: export STORAGE_KEY for tests
- [ ] [AI-Review][LOW] Optional: comment that CycleHistory is export/import format

## Dev Notes

- **Storage key:** Use a fixed key (e.g. `whealth-cycle-history`) for MVP; no user id in key so history is per-device. When auth is available in client, could scope by user id for multi-account.
- **Shape:** `{ start: string, end?: string }[]` — start/end as ISO date (YYYY-MM-DD). Compatible with export/import (8.2, 8.3). 5.4 will append on Start/End period; 7.2 will replace/merge on import confirm.
- **SSR:** Only call store/history from client (useEffect, event handlers); guard for typeof window / localStorage. When not in browser we return [] on get and no-op on set (no in-memory fallback).

## References

- Epics: _bmad-output/planning-artifacts/epics.md (Story 8.1)
- Story 5.4: Set your cycle (consumer of history)
- Story 7.2: Review-and-edit import (consumer of history)

## Dev Agent Record

### Implementation Plan

- Types in `src/lib/cycle/types.ts`: `CycleHistoryEntry` (start, end?), `CycleHistory` = entry[].
- `history-store.ts`: getStoredCycleHistory/setStoredCycleHistory using localStorage key `whealth-cycle-history`; isClient() guard for SSR; filter invalid entries on read.
- `history.ts`: getCycleHistory() (sorted by start), appendCycleEntryStart(start), appendCycleEntryEnd(end) for most recent open entry, replaceCycleHistory(entries) for import. No API calls.

### Completion Notes

Implemented client-only cycle history: types in types.ts, persistence in history-store.ts (localStorage), read/write/append/replace in history.ts. 5.4 can call appendCycleEntryStart/End; 7.2 can call replaceCycleHistory. Tests: 6 for history-store, 5 for history. All 23 project tests pass. After code review: added YYYY-MM-DD validation in store filter and in history helpers (append/replace); fixed mutation in appendCycleEntryEnd; added SSR tests and invalid-date tests. 28 tests pass.

## Senior Developer Review (AI)

**Review date:** 2026-02-11  
**Outcome:** Changes Requested → Fixed  
**Findings:** 2 High, 3 Medium, 3 Low (see code-review-8-1-client-only-cycle-history-store.md). Fixed H1, H2, M1, M2, M3; L1–L3 left as optional.

## File List

- src/lib/cycle/types.ts (CycleHistoryEntry, CycleHistory)
- src/lib/cycle/history-store.ts
- src/lib/cycle/history.ts
- src/lib/cycle/history-store.test.ts
- src/lib/cycle/history.test.ts
- _bmad-output/implementation-artifacts/8-1-client-only-cycle-history-store.md

## Change Log

- 2026-02-11: Story 8.1 implemented. Client-only history store and helpers; tests added.
- 2026-02-11: Code review. Date validation (store + helpers), no mutation in appendEnd, SSR and invalid-date tests; status → done.
