# Story 21.2: Export & Import whealth-marked-days

Status: done

## Story

As a user,
I want to export and import my period data for backup or device transfer,
so that I don't lose my cycle history.

## Acceptance Criteria

1. **Given** the user has period data in `whealth-marked-days` **When** the user taps "Export my data" **Then** the system downloads a JSON file containing the `whealth-marked-days` array **And** the filename follows the pattern `whealth-marked-days-YYYY-MM-DD.json`
2. **Given** the user has no marked days **When** the export area is shown **Then** the export button is hidden **And** the text "No data to export yet." is displayed
3. **Given** the user has a previously exported JSON file **When** the user taps "Import from file" and selects the file **Then** the system parses the JSON as a `string[]` of YYYY-MM-DD dates **And** merges them into existing `whealth-marked-days` (add-only, via `setMarkedDays`) **And** dispatches `MARKED_DAYS_CHANGED_EVENT` to refresh the UI **And** shows a success message: "Imported N day(s)."
4. **Given** the user selects a file that is not valid JSON or not an array of date strings **When** the import processes **Then** an error message is shown: the JSON parse error or "Invalid file: expected a JSON array of date strings." **And** no data is written
5. **Given** all imported data remains in client-side localStorage only **When** the import completes **Then** no data is sent to the server

## Tasks / Subtasks

- [x] Task 1: Rewrite export functions in `history.ts` → rename to `backup.ts` (AC: #1, #2)
  - [x] 1.1 Create `src/lib/cycle/backup.ts` (new file) — replaces the stubbed export/import functions from Story 21.1 in `history.ts`
  - [x] 1.2 Export function `getMarkedDaysExportFilename(): string` — returns `whealth-marked-days-YYYY-MM-DD.json` using current date
  - [x] 1.3 Export function `getMarkedDaysExport(): { json: string; filename: string }` — reads `getMarkedDays()`, returns `JSON.stringify(days, null, 2)` and filename
  - [x] 1.4 Export function `downloadMarkedDaysExport(): void` — creates Blob, triggers download via anchor click (same pattern as old `downloadCycleHistoryExport`)
- [x] Task 2: Rewrite import functions in `backup.ts` (AC: #3, #4)
  - [x] 2.1 Export function `parseMarkedDaysJson(json: string): string[]` — parses JSON, validates root is array, filters to valid YYYY-MM-DD strings via `isValidDateString`, throws Error for invalid JSON or non-array root
  - [x] 2.2 Export function `importMarkedDaysFromFile(file: File): Promise<{ success: true; count: number } | { success: false; error: string }>` — reads file text, calls `parseMarkedDaysJson`, merges with existing via `getMarkedDays` + `setMarkedDays` (which dispatches event), returns count of newly added days
- [x] Task 3: Update `DrawerBackupRestore` to use new backup functions (AC: #1, #2, #3, #4)
  - [x] 3.1 Remove all imports from `@/lib/cycle/history`
  - [x] 3.2 Import `getMarkedDays` from `@/lib/cycle/marked-days-store` for the `hasData` check
  - [x] 3.3 Import `downloadMarkedDaysExport`, `importMarkedDaysFromFile` from `@/lib/cycle/backup`
  - [x] 3.4 Replace `getCycleHistory().length > 0` with `getMarkedDays().length > 0`
  - [x] 3.5 Replace `downloadCycleHistoryExport` with `downloadMarkedDaysExport`
  - [x] 3.6 Replace `importCycleHistoryFromFile` with `importMarkedDaysFromFile`
  - [x] 3.7 Update success message from "cycles" to "days": `Imported ${count} day${count === 1 ? "" : "s"}.`
  - [x] 3.8 Update text labels: "No data to export yet." (replacing "No history to export yet.")
  - [x] 3.9 Re-enable buttons (Story 21.1 temporarily disabled them)
- [x] Task 4: Clean up `history.ts` stubs (AC: #5)
  - [x] 4.1 Remove the stubbed export/import functions from `history.ts` (the ones that throw "Not implemented — pending Story 21.2")
  - [x] 4.2 If `history.ts` is now empty (no remaining functions), delete the file entirely
  - [x] 4.3 If `history.test.ts` only has stub-throw tests, delete it too
  - [x] 4.4 Clean up any remaining `CycleHistory`/`CycleHistoryEntry` type references in `types.ts` if no file imports them
- [x] Task 5: Write tests (AC: #1, #2, #3, #4)
  - [x] 5.1 Create `src/lib/cycle/backup.test.ts`
  - [x] 5.2 Test `getMarkedDaysExportFilename` returns correct pattern
  - [x] 5.3 Test `getMarkedDaysExport` returns JSON of marked days with correct filename
  - [x] 5.4 Test `parseMarkedDaysJson` with valid array of dates — returns filtered valid dates
  - [x] 5.5 Test `parseMarkedDaysJson` throws on invalid JSON
  - [x] 5.6 Test `parseMarkedDaysJson` throws on non-array root
  - [x] 5.7 Test `parseMarkedDaysJson` filters out non-date strings (keeps only valid YYYY-MM-DD)
  - [x] 5.8 Test `importMarkedDaysFromFile` merges new days with existing (mock `getMarkedDays` and `setMarkedDays`)
  - [x] 5.9 Test `importMarkedDaysFromFile` returns error for invalid file
  - [x] 5.10 Run full test suite to confirm zero regressions

## Dev Notes

### Architecture Requirements

- **New file:** `src/lib/cycle/backup.ts` — export and import functions for `whealth-marked-days`
- **New test file:** `src/lib/cycle/backup.test.ts` — co-located tests
- **Modify:** `src/components/layout/DrawerBackupRestore.tsx` — use new backup functions, re-enable UI
- **Delete (if empty):** `src/lib/cycle/history.ts` — stubs removed, file may be empty
- **Delete (if empty):** `src/lib/cycle/history.test.ts` — stub tests removed
- **Possibly modify:** `src/lib/cycle/types.ts` — remove `CycleHistory`/`CycleHistoryEntry` if unused
- **Client-only:** No server calls. All operations happen in localStorage.

### Function Signatures

```typescript
// src/lib/cycle/backup.ts

import { getMarkedDays, setMarkedDays } from "./marked-days-store";
import { isValidDateString } from "./date";

/**
 * Export filename for marked days backup.
 */
export function getMarkedDaysExportFilename(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `whealth-marked-days-${yyyy}-${mm}-${dd}.json`;
}

/**
 * Returns marked days as JSON string + filename for export.
 */
export function getMarkedDaysExport(): { json: string; filename: string } {
  const days = getMarkedDays();
  const json = JSON.stringify(days, null, 2);
  return { json, filename: getMarkedDaysExportFilename() };
}

/**
 * Triggers download of marked days as a JSON file. No-op when not in browser.
 */
export function downloadMarkedDaysExport(): void {
  if (typeof document === "undefined" || typeof URL === "undefined") return;
  const { json, filename } = getMarkedDaysExport();
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  try {
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Parses JSON string into string[] of YYYY-MM-DD dates.
 * Validates shape and dates; filters invalid entries.
 * @throws Error if JSON is invalid or root is not an array
 */
export function parseMarkedDaysJson(json: string): string[] {
  const raw = JSON.parse(json) as unknown;
  if (!Array.isArray(raw)) {
    throw new Error("Invalid file: expected a JSON array of date strings.");
  }
  return raw.filter(
    (item): item is string =>
      typeof item === "string" && isValidDateString(item)
  );
}

/**
 * Reads a marked days export file, merges with existing, and persists.
 * Client-only. Returns count of newly added days.
 */
export async function importMarkedDaysFromFile(
  file: File
): Promise<{ success: true; count: number } | { success: false; error: string }> {
  try {
    const text = await file.text();
    const parsed = parseMarkedDaysJson(text);
    const existing = getMarkedDays();
    const existingSet = new Set(existing);
    const newDays = parsed.filter(d => !existingSet.has(d));
    const merged = [...new Set([...existing, ...parsed])].sort();
    setMarkedDays(merged);
    return { success: true, count: newDays.length };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not read the file.";
    return { success: false, error: message };
  }
}
```

### Updated `DrawerBackupRestore`

```typescript
"use client";

import React, { useRef, useState } from "react";
import { getMarkedDays } from "@/lib/cycle/marked-days-store";
import {
  downloadMarkedDaysExport,
  importMarkedDaysFromFile,
} from "@/lib/cycle/backup";

export function DrawerBackupRestore() {
  const restoreInputRef = useRef<HTMLInputElement>(null);
  const [restoreStatus, setRestoreStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const days = getMarkedDays();
  const hasData = days.length > 0;

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    setRestoreStatus(null);
    if (!file) return;
    const result = await importMarkedDaysFromFile(file);
    if (result.success) {
      setRestoreStatus({
        type: "success",
        message: `Imported ${result.count} day${result.count === 1 ? "" : "s"}.`,
      });
    } else {
      setRestoreStatus({ type: "error", message: result.error });
    }
  }

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-neutral-700">Backup &amp; restore</h3>
      <p className="text-xs text-neutral-500">
        Export or import your period data (this device only; not sent to server).
      </p>
      {/* ... same UI structure, with updated labels */}
      {hasData ? (
        <button onClick={downloadMarkedDaysExport}>Export my data</button>
      ) : (
        <span>No data to export yet.</span>
      )}
    </div>
  );
}
```

### Export File Format

The exported JSON is a simple array of YYYY-MM-DD strings:

```json
[
  "2025-10-04",
  "2025-10-05",
  "2025-10-06",
  "2025-11-02",
  "2025-11-03",
  "2025-11-04"
]
```

This is simpler and more portable than the old `{ start, end? }[]` format. It's also directly compatible with `setMarkedDays`.

### Cleanup Checklist (Task 4)

After Story 21.1 stubs are removed, check these files:

| File | Check | Action if empty |
|---|---|---|
| `src/lib/cycle/history.ts` | Any remaining exports? | Delete file |
| `src/lib/cycle/history.test.ts` | Any remaining tests? | Delete file |
| `src/lib/cycle/types.ts` | `CycleHistory`, `CycleHistoryEntry` used anywhere? | Remove types |
| `src/lib/cycle/date.ts` | Comment mentions "history" | Update comment (cosmetic) |

To check for remaining references:
```bash
grep -r "CycleHistory\|CycleHistoryEntry" src/ --include="*.ts" --include="*.tsx"
grep -r "from.*history" src/ --include="*.ts" --include="*.tsx"
```

### Existing Code to Reuse (DO NOT reinvent)

| What | File | Notes |
|---|---|---|
| `getMarkedDays()` | `src/lib/cycle/marked-days-store.ts` | Read current marked days for export and merge |
| `setMarkedDays(dates)` | `src/lib/cycle/marked-days-store.ts` | Write merged days — dispatches `MARKED_DAYS_CHANGED_EVENT`, deduplicates, sorts, validates |
| `isValidDateString(s)` | `src/lib/cycle/date.ts` | Validate imported date strings |
| Download pattern | Old `history.ts:downloadCycleHistoryExport` | Blob + anchor click pattern — replicate in backup.ts |
| File read pattern | Old `history.ts:importCycleHistoryFromFile` | `file.text()` + parse + merge — replicate in backup.ts |

### What NOT to Do

- Do NOT keep backward compatibility with the old `{ start, end? }[]` format — the new format is a flat `string[]`
- Do NOT add server-side upload/download — client-only
- Do NOT add automatic backup on import — out of scope
- Do NOT add version/schema metadata to the export file — keep it simple (just the array)
- Do NOT modify `ImportReviewEdit` or `DrawerAppleHealthImport` — this story only touches backup/restore
- Do NOT add migration from old export format — users can re-export in the new format

### Testing Standards

- **Framework:** Vitest 4.0.18 — explicit imports `import { describe, it, expect, vi } from "vitest"`
- **Pure function tests:** `getMarkedDaysExportFilename`, `parseMarkedDaysJson` — test directly
- **Mock tests:** `getMarkedDaysExport`, `importMarkedDaysFromFile` — mock `@/lib/cycle/marked-days-store`
- **Co-located tests:** `src/lib/cycle/backup.test.ts`
- **JSDoc story reference:** Add `/** Story 21.2 */` comment
- **Run tests:** `npm run test:run`

### Project Structure Notes

- Next.js 15 App Router + TypeScript 5 + Tailwind CSS 3.4 + React 19
- New `backup.ts` follows `import-merge.ts` pattern: pure functions in `src/lib/cycle/`
- `setMarkedDays` already handles dedup, sort, validation, and event dispatch — no manual work needed

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Epic 21, Story 21.2]
- [Source: _bmad-output/planning-artifacts/prd.md#FR28, FR29]
- [Source: src/lib/cycle/marked-days-store.ts — getMarkedDays, setMarkedDays]
- [Source: src/lib/cycle/history.ts — old export/import pattern to replicate]
- [Source: src/components/layout/DrawerBackupRestore.tsx — UI to update]
- [Source: _bmad-output/implementation-artifacts/21-1-remove-whealth-cycle-history-store-import-metadata.md]

### Previous Story Intelligence (Story 21.1)

- **Story 21.1** deleted `history-store.ts`, gutted `history.ts`, and stubbed export/import functions with `throw new Error("Not implemented — pending Story 21.2")`
- **Story 21.1** temporarily disabled `DrawerBackupRestore` buttons — Story 21.2 re-enables them
- **Story 21.1** rewrote `imported-storage.ts` for metadata-only — not touched by this story
- **`setMarkedDays`** dispatches `MARKED_DAYS_CHANGED_EVENT` automatically — no manual dispatch needed
- **396+ tests currently passing** — must maintain zero regressions after accounting for deleted/rewritten tests

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6

### Debug Log References

None — clean implementation with no blockers.

### Completion Notes List

- Created `src/lib/cycle/backup.ts` with five exported functions:
  - `getMarkedDaysExportFilename()`: returns `whealth-marked-days-YYYY-MM-DD.json`
  - `getMarkedDaysExport()`: reads marked days, returns JSON string + filename
  - `downloadMarkedDaysExport()`: triggers browser download via Blob + anchor click
  - `parseMarkedDaysJson(json)`: parses and validates JSON array of date strings
  - `importMarkedDaysFromFile(file)`: reads file, parses, merges with existing via `setMarkedDays`, returns count of new days
- Rewrote `DrawerBackupRestore.tsx` from "Coming soon" placeholder to fully functional backup/restore UI using new backup functions
- Deleted `history.ts` and `history.test.ts` (stubs fully replaced by backup.ts)
- Removed `CycleHistory` and `CycleHistoryEntry` types from `types.ts` (no remaining imports)
- Fixed `date.ts` JSDoc header: "cycle history" → "Shared date utilities" (M2 review fix)
- Fixed `DrawerBackupRestore.tsx` hydration mismatch: `getMarkedDays()` moved from render body into `useState(false)` + `useEffect` (M1 review fix); also calls `setHasData` after successful import to update export button visibility immediately
- 10 new tests in `backup.test.ts` + 5 updated tests in `DrawerBackupRestore.test.tsx` (updated SSR-safe initial-render test for new useState pattern)
- All 391 tests pass (42 test files, zero regressions)

### File List

- `src/lib/cycle/backup.ts` — new (export/import functions for whealth-marked-days)
- `src/lib/cycle/backup.test.ts` — new (10 tests)
- `src/components/layout/DrawerBackupRestore.tsx` — rewritten (from placeholder to functional UI)
- `src/components/layout/DrawerBackupRestore.test.tsx` — rewritten (5 tests for new component)
- `src/lib/cycle/history.ts` — deleted (stubs replaced by backup.ts)
- `src/lib/cycle/history.test.ts` — deleted (stub tests no longer needed)
- `src/lib/cycle/types.ts` — modified (removed CycleHistory, CycleHistoryEntry types)
- `src/lib/cycle/date.ts` — modified (updated comment)

### Change Log

- 2026-03-28: Story 21.2 implemented — created backup.ts, rewrote DrawerBackupRestore, cleaned up history stubs and unused types
- 2026-03-28: Code review fixes — M1: DrawerBackupRestore hydration mismatch (useState+useEffect for hasData); M2: date.ts comment cleanup
