# Code Review: Story 7.1 — Fix PDF parsing (Apple Health export)

**Reviewer:** Senior Developer (adversarial)  
**Story:** 7-1-fix-pdf-parsing-apple-health-export  
**Story file:** `_bmad-output/implementation-artifacts/7-1-fix-pdf-parsing-apple-health-export.md`  
**Date:** 2026-02-12  

**Git vs story:** No git repository; review based on story File List and application source only.

---

## Summary

- **Issues found:** 4 Medium, 3 Low (7 total)
- **AC status:** All three ACs implemented (parsed data correct, no history write, client-only).
- **Tasks:** All six tasks marked [x] are substantiated in code; no false claims.

---

## CRITICAL ISSUES

*None.* No tasks marked done without implementation; no AC missing; no security vulnerabilities identified.

---

## MEDIUM ISSUES

### M1. "No dates were found" error path not tested in PDF flow

**Where:** `apple-health.test.ts`  
**What:** The test *"throws user-facing error when PDF has no readable text"* sets `mockPdfText.value = "x"` (length 1), so the code hits the **"Could not read text from this PDF"** branch (`text.length < 10`). The **"No dates were found in this PDF"** branch (text long enough but `periodStartDates.length === 0`) is never exercised in the PDF path.

**Why it matters:** A regression could break the "no dates" message or logic and tests would still pass.

**Fix:** Add a test that sets mock text to a long string with no date patterns (e.g. 15+ chars) and assert the thrown message matches "No dates were found".

---

### M2. Unicode normalization in parsePdfFile not tested

**Where:** `apple-health.ts` (lines 110–111), `apple-health.test.ts`  
**What:** `parsePdfFile` normalizes Unicode dashes (`\u2013`, `\u2014`) to ASCII hyphen so date regexes match. The test mock injects text directly into the promise chain and never runs this normalization. So we do not test that PDF text containing en‑dash dates (e.g. `2024–01–15`) is normalized and parsed correctly.

**Why it matters:** Real Apple Health or export PDFs may use Unicode dashes; if normalization is broken or removed, parsing would silently fail for those dates.

**Fix:** Either add a test that passes text with `\u2013`/`\u2014` through the real `parsePdfFile` (e.g. minimal PDF or a test helper that calls the same normalization), or add a unit test for a small helper that does the normalization and wire tests to it. Alternatively document that normalization is relied upon but not covered by current tests.

---

### M3. No file size limit — large PDF could OOM

**Where:** `apple-health.ts` — `parsePdfFile` uses `file.arrayBuffer()` with no size check.  
**What:** A very large PDF (e.g. hundreds of MB) is read fully into memory. In the browser this can cause OOM or UI freeze.

**Why it matters:** Robustness and predictable behavior; avoids DoS by accidental or malicious huge uploads.

**Fix:** Before reading, check `file.size` and reject (or throw a user-facing error) if above a reasonable limit (e.g. 10–20 MB). Document the limit in JSDoc/Dev Notes.

---

### M4. No validation against real or sample Apple Health PDF

**Where:** Story AC1, implementation, tests.  
**What:** AC1 says cycle-related dates/values are "parsed correctly (PDF reading bug fixed; data is accurate)". Implementation extends regex and adds tests with **synthetic text** and a **mocked** PDF. There is no test or artifact that uses a real or sample Apple Health PDF export to validate end‑to‑end parsing.

**Why it matters:** Without a real/sample PDF we cannot assert that "PDF reading bug fixed" holds for actual exports (layout, encoding, date formats).

**Fix:** Add a small sample Apple Health PDF (or a fixture that mimics its text layout) and an integration-style test that parses it and asserts expected dates; or document in story/Dev Notes that validation was done manually or is deferred to 7.2 with real uploads.

---

## LOW ISSUES

### L1. Magic number for minimum readable text length

**Where:** `apple-health.ts` line 116 — `if (!text || text.length < 10)`.  
**What:** The value `10` is a magic number with no name or comment.

**Fix:** Introduce a named constant (e.g. `MIN_READABLE_PDF_TEXT_LENGTH = 10`) and use it; optionally add a one-line comment explaining why this threshold.

---

### L2. Task 1 “document” — no in-code list of known limitations

**Where:** Story Task 1, `apple-health.ts`.  
**What:** Task 1 asks to "identify and document current PDF parsing issues". The Implementation Plan documents multi-column, encoding, etc., but there is no short in-code comment (e.g. in the file header or above `parsePdfFile`) listing known limitations (multi-column reorder, encoding, layout).

**Fix:** Add a brief comment in `apple-health.ts` (e.g. in the module JSDoc or above `parsePdfFile`) listing known limitations: multi-column order, encoding (Unicode normalized), no image-based PDF support.

---

### L3. Mock only covers single-page, single-item PDF

**Where:** `apple-health.test.ts` — `vi.mock("pdfjs-dist")` returns one page and one text item.  
**What:** Real PDFs can have multiple pages and multiple text items per page. The mock does not exercise the loop over pages or the joining of multiple items.

**Fix:** Optional: extend the mock to return 2 pages or multiple items and assert that all dates from all pages/items appear in `periodStartDates`. Or document that multi-page is trusted from PDF.js and not covered by this mock.

---

## Positive notes

- All acceptance criteria are met: parser returns only `AppleHealthCycleData`; no history write; client-only; no API usage.
- All tasks marked [x] have clear evidence in code (regex change, export, tests, no fetch/history).
- Test coverage for `parseDatesFromText` is strong (formats, dedupe, sort, invalid month/day).
- File List matches the modified application files (apple-health.ts, apple-health.test.ts).
- Code is readable; error messages are user-facing and clear.

---

## Resolution (user chose 1 — fix automatically)

All MEDIUM and LOW issues were fixed automatically on 2026-02-12:

- **M1** — Test added for "No dates were found" path.
- **M2** — `normalizePdfText` extracted and tested.
- **M3** — `MAX_PDF_SIZE_BYTES` (20 MB) and size check before `arrayBuffer()`.
- **M4** — Export-style snippet test + in-code known limitations.
- **L1** — `MIN_READABLE_PDF_TEXT_LENGTH` constant.
- **L2** — Module JSDoc with known limitations.
- **L3** — Multi-page mock and test.

Story status set to **done**; sprint-status.yaml updated.
