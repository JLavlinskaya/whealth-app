# Story 8.2: Export cycle history (backup / new device)

Status: done

## Story

As a user,
I want to **export** my cycle history (e.g. as a file or download),
so that I can back it up or move it to a new device.

## Acceptance Criteria

1. **Given** the user has cycle history in the client store (from Set your cycle and/or import) **When** they choose to export (e.g. from settings or a dedicated "Export my data" action) **Then** the app generates an export (e.g. JSON file) from the client-only history.
2. **And** the user can download or save the file.
3. **And** the export format can be **imported** later (Story 8.3).
4. **And** no export data is sent to the server.

## Tasks / Subtasks

- [x] Add export helper that returns cycle history in import-compatible format (e.g. JSON string or blob) (AC: 1, 3)
- [x] Trigger download (e.g. create blob URL, programmatic <a download>) when user taps Export (AC: 2)
- [x] Expose Export action in UI (e.g. settings page or dashboard section) (AC: 1)
- [x] Ensure no export data is sent to API (client-only) (AC: 4)
- [x] Add tests for export format and download behavior (AC: 1–4)

## Dependencies

- Story 8.1: client-only history store (`getCycleHistory()`, `CycleHistory` / `CycleHistoryEntry[]`).

## Dev Notes

- **Format:** Use same shape as `CycleHistory` (array of `{ start, end? }`) so 8.3 can parse and merge/replace. JSON is sufficient; optional version or metadata field for future.
- **Filename:** e.g. `whealth-cycle-history-YYYY-MM-DD.json` so user can keep multiple backups.
- **Client-only:** Generate and download entirely in the browser; no fetch to server.

## References

- Epics: _bmad-output/planning-artifacts/epics.md (Story 8.2)
- Story 8.1: history.ts, history-store.ts, types (CycleHistoryEntry)
- Story 8.3: Import cycle history (consumes this format)

## Dev Agent Record

### Implementation Plan

- **Export helper:** In history.ts added getCycleHistoryExport() (returns { json, filename }) and getCycleHistoryExportFilename(); downloadCycleHistoryExport() creates Blob, object URL, programmatic anchor click, revokeObjectURL. Format is JSON array of { start, end? } (same as CycleHistory) for 8.3 import.
- **UI:** Dashboard section "Backup & restore" with "Export my data" button calling downloadCycleHistoryExport(). No server; client-only.
- **Tests:** getCycleHistoryExport returns valid JSON and filename pattern; getCycleHistoryExportFilename matches date; downloadCycleHistoryExport no-op in SSR.

### Completion Notes

Story 8.2 complete. User can export cycle history as JSON file (whealth-cycle-history-YYYY-MM-DD.json) from dashboard; format is import-compatible for 8.3. 88 tests pass.

### File List

- src/lib/cycle/history.ts (getCycleHistoryExport, getCycleHistoryExportFilename, downloadCycleHistoryExport; single Date() for filename; try/finally revoke)
- src/lib/cycle/history.test.ts (export, download SSR, download-with-document test)
- src/app/(app)/dashboard/page.tsx (Backup & restore; empty-state message; Export button with aria-label)
- _bmad-output/implementation-artifacts/8-2-export-cycle-history-backup-new-device.md
- _bmad-output/implementation-artifacts/sprint-status.yaml

## Senior Developer Review (AI)

**Review date:** 2026-02-12  
**Outcome:** Changes Requested → Fixed (all MEDIUM and LOW addressed automatically)

**Findings addressed:**
- **M1** — When getCycleHistory().length === 0, show "No cycle history to export yet" and hide Export button.
- **M2** — Added test that with document/URL stubbed, downloadCycleHistoryExport creates blob, sets anchor.download, calls click, and revokes URL.
- **L1** — try/finally around a.click() so URL.revokeObjectURL always runs.
- **L2** — getCycleHistoryExportFilename uses single `const now = new Date()`.
- **L3** — Export button has aria-label="Export cycle history to a JSON file".

## Change Log

- 2026-02-12: Story 8.2 implemented. Export helpers, dashboard UI, tests; status → review.
- 2026-02-12: Code review. Empty-state UX, download test, try/finally revoke, single Date(), aria-label. Status → done.
