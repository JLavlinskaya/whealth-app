# Code Review: Story 8.2 — Export cycle history (backup / new device)

**Reviewer:** Senior Developer (adversarial)  
**Story:** 8-2-export-cycle-history-backup-new-device  
**Story file:** `_bmad-output/implementation-artifacts/8-2-export-cycle-history-backup-new-device.md`  
**Date:** 2026-02-12  

**Git vs story:** No git repository; review based on story File List and application source only.

---

## Summary

- **Issues found:** 2 Medium, 3 Low (5 total)
- **AC status:** All four ACs implemented (export generated, download, import-compatible format, client-only).
- **Tasks:** All five tasks marked [x] are substantiated.

---

## CRITICAL ISSUES

*None.*

---

## MEDIUM ISSUES

### M1. Export allowed when history is empty; no empty-state messaging

**Where:** Dashboard "Backup & restore" section; `downloadCycleHistoryExport()`  
**What:** AC1 says "**Given** the user has cycle history in the client store". The Export button is always enabled. If the user has no cycle history (e.g. new device, never used Set your cycle or import), they can still click Export and download a file containing `[]`. That may be confusing ("I exported nothing").

**Why it matters:** UX and alignment with the story’s "given": we could either disable Export when history is empty and show a short message ("No cycle history to export yet") or allow export of empty array and document it as valid backup.

**Fix:** Either (a) disable the Export button when `getCycleHistory().length === 0` and show "No cycle history to export yet", or (b) keep current behavior and add one line of copy: "If you have no history yet, the file will be empty."

---

### M2. No test that download path runs when document exists

**Where:** Story task: "Add tests for export format and **download behavior**". `history.test.ts` only has "downloadCycleHistoryExport does not throw when document is undefined (SSR)". There is no test that, in an environment where `document` and `URL` exist, the function creates an anchor, sets `download` and `href`, and triggers click (or that the blob has the expected content).

**Why it matters:** Regressions in the download logic (e.g. wrong blob type, missing revoke) would not be caught.

**Fix:** Add a test in jsdom (or mock `document.createElement`, `URL.createObjectURL`, `URL.revokeObjectURL`, and the anchor’s `click`) to assert that when the function runs, a download is triggered with the correct filename and JSON content. Alternatively document that "download behavior" is covered by the no-throw SSR test and manual QA.

---

## LOW ISSUES

### L1. Object URL not revoked if a.click() throws

**Where:** `history.ts` — `downloadCycleHistoryExport()`  
**What:** If `a.click()` throws (e.g. in some environments or security policies), `URL.revokeObjectURL(url)` is never called and the object URL can leak.

**Fix:** Use try/finally so revoke is always called:  
`try { a.click(); } finally { URL.revokeObjectURL(url); }`

---

### L2. getCycleHistoryExportFilename uses new Date() three times

**Where:** `history.ts` lines 91–93  
**What:** Three separate `new Date()` calls; if the system clock or date changes between calls (e.g. midnight rollover), the filename could in theory be inconsistent. Very unlikely in a single export.

**Fix:** Use a single `const now = new Date()` and format `now.getFullYear()`, `now.getMonth()`, `now.getDate()` from it.

---

### L3. Export button has no explicit aria-label

**Where:** Dashboard "Export my data" button  
**What:** The button’s accessible name comes from its text content ("Export my data"). An explicit `aria-label` could match other dashboard actions and help assistive tech.

**Fix:** Add `aria-label="Export cycle history to a JSON file"` (or similar) for consistency.

---

## Positive notes

- Export format matches `CycleHistory` (array of `{ start, end? }`); 8.3 can import it.
- No server usage; client-only.
- Filename pattern and JSON shape are tested.
- File List matches changed files.

---

## Resolution (user chose 1 — fix automatically)

All MEDIUM and LOW issues were fixed automatically on 2026-02-12:

- **M1** — Empty state: when getCycleHistory().length === 0, show message and hide Export button.
- **M2** — Test added: with document/URL stubbed, assert createObjectURL, anchor.download, click, revokeObjectURL.
- **L1** — try/finally in downloadCycleHistoryExport so revokeObjectURL always runs.
- **L2** — getCycleHistoryExportFilename uses single `const now = new Date()`.
- **L3** — Export button has aria-label="Export cycle history to a JSON file".

Story status set to **done**; sprint-status.yaml updated.
