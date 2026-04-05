# Code Review: 8-1 Client-only cycle history store

**Story:** 8-1-client-only-cycle-history-store  
**Reviewer:** Senior Developer (Adversarial)  
**Date:** 2026-02-11  

**Git vs Story:** No git repository; cannot cross-reference with version control.

---

## Summary

**Issues Found:** 0 Critical, 2 High, 3 Medium, 3 Low (8 total)

**Verdict:** ACs and tasks are implemented. Several robustness and test-coverage gaps.

---

## CRITICAL ISSUES

*(None.)*

---

## HIGH ISSUES

### H1. No validation of start/end date format
- **Where:** `src/lib/cycle/history.ts` — `appendCycleEntryStart(start)`, `appendCycleEntryEnd(end)`; `replaceCycleHistory(entries)`.
- **Finding:** Any string is accepted. Invalid or malicious values (e.g. `"not-a-date"`) are persisted. Downstream (5.4, 7.2, analytics) may assume YYYY-MM-DD. No schema or regex check.
- **Fix:** Validate with a simple YYYY-MM-DD check (or reuse validation from `src/lib/validation/cycle.ts`) and reject or normalize before persisting.

### H2. history-store filter does not validate date shape
- **Where:** `src/lib/cycle/history-store.ts` lines 33–38.
- **Finding:** Filter only checks `typeof item.start === "string"`. Corrupt or hand-edited localStorage (e.g. `start: "x"` or empty string) is accepted and returned. Analytics or export could break.
- **Fix:** Filter to entries where `start` matches a YYYY-MM-DD pattern (and optionally `end` if present).

---

## MEDIUM ISSUES

### M1. Mutation of array from getStoredCycleHistory in appendCycleEntryEnd
- **Where:** `src/lib/cycle/history.ts` lines 38–44.
- **Finding:** `history` is the return value of `getStoredCycleHistory()`; we mutate `history[i] = { ...history[i], end }` in place, then pass `history` to `setStoredCycleHistory`. Mutating a value that might be cached or shared is fragile.
- **Fix:** Copy the array (and the updated item) before mutating, e.g. `const next = [...history]; next[i] = { ...next[i], end }; setStoredCycleHistory(next);`.

### M2. No test for non-client (SSR) behavior
- **Where:** Tests for history-store and history.
- **Finding:** When `window` or `localStorage` is undefined, `getStoredCycleHistory()` returns `[]` and `setStoredCycleHistory()` is a no-op. This path is not tested; regressions would be silent.
- **Fix:** Add tests that stub `window` as undefined (or `localStorage` as undefined) and assert get returns `[]` and set does not throw and does not persist.

### M3. Task claimed "in-memory fallback when not in browser"
- **Where:** Story task: "get/set from localStorage (or in-memory fallback when not in browser)".
- **Finding:** Implementation returns `[]` on get and no-ops on set when !isClient(); there is no in-memory store. Writes in non-browser context are dropped. Acceptable if callers are client-only; task wording suggested a fallback.
- **Fix:** Clarify in Dev Notes or implementation comment that non-browser = no persistence (no in-memory fallback). Or implement a simple in-memory fallback for tests/SSR.

---

## LOW ISSUES

### L1. replaceCycleHistory does not validate or normalize entries
- **Where:** `src/lib/cycle/history.ts` — `replaceCycleHistory(entries)`.
- **Finding:** Caller can pass entries with invalid dates or duplicate/malformed entries. Stored data is then "dirty". getCycleHistory() sorts but does not dedupe or validate.
- **Fix:** Optionally validate/normalize in replaceCycleHistory (e.g. filter invalid, sort by start) or document that 7.2 must pass clean data.

### L2. Storage key duplicated in tests
- **Where:** `history-store.test.ts` uses `const STORAGE_KEY = "whealth-cycle-history"`; `history-store.ts` has the same constant but not exported.
- **Finding:** If the key is changed in the module, tests could still pass if they forget to update. Minor maintenance risk.
- **Fix:** Export STORAGE_KEY from history-store for tests, or leave as-is and document.

### L3. No explicit "export format" type or helper
- **Where:** AC: "optionally export/import format".
- **Finding:** The data shape (CycleHistory) is export-compatible; there is no dedicated type or helper (e.g. `getExportBlob(): ExportFormat`) for 8.2/8.3. Acceptable for 8.1; 8.2 can define the export format.
- **Fix:** Add a one-line comment in types or history.ts that CycleHistory is the export/import format. Optional.

---

## AC & Task Verification

| AC / Task | Status | Evidence |
|-----------|--------|----------|
| AC1: History store in client storage | IMPLEMENTED | history-store.ts, localStorage |
| AC2: Helper functions read/write, optionally export format | IMPLEMENTED | history.ts getCycleHistory, append*, replace*; shape is export-friendly |
| AC3: History updated by 5.4 and 7.2 | READY | Store supports it; 5.4/7.2 will call helpers |
| AC4: No cycle history to API | IMPLEMENTED | Comments in store and history; no fetch |
| AC5: Data shape typed for export/import | IMPLEMENTED | types.ts CycleHistoryEntry, CycleHistory |
| All tasks [x] | DONE | Types, store, history, no API, tests present |

---

## Recommendation

- Fix H1 (date validation) and H2 (store filter) for robustness.
- Fix M1 (mutation) and M2 (SSR test) for correctness and coverage.
- Clarify or fix M3 (in-memory fallback wording).
- L1–L3 are optional follow-ups.
