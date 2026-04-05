# Story 8.3: Import cycle history (restore / new device)

Status: done

## Story

As a user who has previously exported their data (or is on a new device),
I want to **import** my cycle history from a file,
so that I can restore my data or use it on this device.

## Acceptance Criteria

1. **Given** the user has an export file (from Story 8.2 or a compatible format) **When** they choose to import (e.g. from settings or onboarding) **Then** they can select the file and the app reads it in the client.
2. **And** the app merges or replaces client-only history with the imported data (policy per product: e.g. merge by date or replace).
3. **And** the user sees success or error feedback (e.g. "Imported N cycles").
4. **And** no imported file content is sent to the server.
5. **And** after import, cycle analytics (Epic 3) can use the restored history.

## Tasks / Subtasks

- [x] Add file input for cycle history import (e.g. JSON) and read file in client (AC: 1)
- [x] Parse JSON and validate shape (CycleHistoryEntry[]); handle invalid file with clear error (AC: 1)
- [x] Merge or replace: use mergeCycleHistory(existing, parsed) per 7.2 policy (AC: 2)
- [x] Persist via replaceCycleHistory(merged); no API call (AC: 4)
- [x] Show success ("Imported N cycles") or error feedback (AC: 3)
- [x] Expose Import action in UI (e.g. same settings section as Export) (AC: 1)
- [x] Add tests for import (valid file, invalid file, merge) (AC: 1–5)

## Dependencies

- Story 8.1: getCycleHistory, replaceCycleHistory, mergeCycleHistory.
- Story 8.2: export format (JSON array of { start, end? }) is the import format.

## Dev Notes

- **Merge policy:** Same as 7.2: merge by start date (dedupe), then replaceCycleHistory(merged).
- **Validation:** Ensure array of objects with at least `start` (YYYY-MM-DD); filter invalid entries before merge.
- **Client-only:** File is read in browser; no upload to server.

## References

- Epics: _bmad-output/planning-artifacts/epics.md (Story 8.3)
- Story 8.1: history.ts (mergeCycleHistory, replaceCycleHistory)
- Story 8.2: Export format = import format

## Dev Agent Record

### Implementation Plan

- Added `parseCycleHistoryJson(json)` and `importCycleHistoryFromFile(file)` in `history.ts`; merge with existing via `mergeCycleHistory`, persist with `replaceCycleHistory`. Dashboard Backup & restore: hidden file input, "Import from file" button, success/error state and message.

### Completion Notes

- `parseCycleHistoryJson`: validates array root, filters invalid entries (invalid start skipped; invalid end drops end only, keeps start). `importCycleHistoryFromFile`: reads file.text(), parses, merges, replaces, returns count or error. UI: restore status message, file input with accept `.json,application/json`, clear input after use.

### File List

- `src/lib/cycle/history.ts` (parseCycleHistoryJson, importCycleHistoryFromFile)
- `src/lib/cycle/history.test.ts` (parseCycleHistoryJson + importCycleHistoryFromFile tests)
- `src/app/(app)/dashboard/page.tsx` (Import from file in Backup & restore, restoreStatus, restoreInputRef)

## Change Log

- 2026-02-12: Implemented import (parse, merge, UI, tests).
