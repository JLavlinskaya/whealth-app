# Story 18.1: ImportedCycle Data Model & PDF Text Extraction

Status: done

## Story

As a user,
I want to upload an Apple Health cycle PDF and have its text extracted,
so that the parser has raw text to work with and a well-defined output type.

## Acceptance Criteria

1. **Given** the user is on the import screen **When** they select an Apple Health cycle history PDF via file input **Then** the system extracts text content using `pdfjs-dist` in-memory
2. **And** the `ImportedCycle` type is defined with three fields: `cycleStart` (string, ISO YYYY-MM-DD), `cycleEnd` (string | null), `periodLength` (number)
3. **And** `periodEnd` is a derived getter (`cycleStart + periodLength - 1`), not a stored field
4. **And** the PDF file is never persisted to storage or transmitted over the network

## Tasks / Subtasks

- [x] Task 1: Define `ImportedCycle` type and `getImportedPeriodEnd` helper (AC: #2, #3)
  - [x] 1.1 Add `ImportedCycle` type to `src/lib/cycle/types.ts` with exactly three fields: `cycleStart: string`, `cycleEnd: string | null`, `periodLength: number`
  - [x] 1.2 Add `getImportedPeriodEnd(cycle: ImportedCycle): string` pure function in `src/lib/cycle/types.ts` that derives `periodEnd` from `cycleStart + periodLength - 1` using existing `addDaysToDateString`
  - [x] 1.3 Write unit tests for `ImportedCycle` type usage and `getImportedPeriodEnd` in `src/lib/cycle/types.test.ts` covering: normal cycle, periodLength=1 (periodEnd===cycleStart), ongoing cycle (cycleEnd=null still derives periodEnd)
- [x] Task 2: Refactor PDF text extraction into a standalone function (AC: #1, #4)
  - [x] 2.1 Extract a new exported function `extractPdfText(file: File): Promise<string>` in `src/lib/cycle/apple-health.ts` that returns raw concatenated text from all PDF pages (reuse existing `parsePdf` internals: arrayBuffer, getDocument, getTextContent, normalizePdfText)
  - [x] 2.2 Refactor existing `parseAppleHealthFile` to call `extractPdfText` internally, then pass result to `parseDatesFromText` — no behavior change, just decomposition
  - [x] 2.3 Write unit tests for `extractPdfText` in `src/lib/cycle/apple-health.test.ts`: mock `pdfjs-dist` to verify text concatenation across pages, Unicode normalization, and that no file persistence occurs
  - [x] 2.4 Verify all existing 69+ apple-health tests still pass (regression check)
- [x] Task 3: Integration wiring — ensure import screen uses new extraction (AC: #1, #4)
  - [x] 3.1 Verify `DrawerAppleHealthImport.tsx` file input still triggers PDF processing via the refactored path — no UI changes needed, only confirm the existing wiring works with the refactored function
  - [x] 3.2 Run full test suite to confirm zero regressions

## Dev Notes

### Architecture Requirements

- **Client-only processing:** All PDF parsing and cycle data stays client-side. Never import `apple-health.ts` in server/API routes. PDF is read as `ArrayBuffer` in-memory; never written to disk, localStorage, or sent over the network.
- **Single source of truth:** `whealth-marked-days` (localStorage) is the sole persisted source for period day data. This story does NOT write to storage — it only defines the type and extracts text. Writing happens in Epic 20.
- **Event pipeline:** Import ultimately flows: `PDF → extractPdfText → parser (Story 18.2) → ImportedCycle[] → Review UI (Epic 19) → Confirm → write to whealth-marked-days → dispatch MARKED_DAYS_CHANGED_EVENT → derive-cycles.ts → UI refresh`. This story covers only the first two boxes (type definition + text extraction).

### Key Design Decision: ImportedCycle Data Model

From brainstorming session (2026-03-26): `cycleStart === periodStart` (Day 1 of cycle is always Day 1 of period). This collapses the model to three stored fields:

```typescript
type ImportedCycle = {
  cycleStart: string;        // ISO "2026-02-01" (also the period start)
  cycleEnd: string | null;   // ISO "2026-03-03" or null for ongoing
  periodLength: number;      // e.g. 6
};
// Derived (not stored):
// periodEnd = addDaysToDateString(cycleStart, periodLength - 1)
// cycleLength = daysBetween(cycleStart, cycleEnd) + 1 (if cycleEnd not null)
```

### Existing Code to Reuse (DO NOT reinvent)

| What | File | Notes |
|---|---|---|
| `addDaysToDateString(dateStr, days)` | `src/lib/cycle/date.ts` | Use for `periodEnd` derivation |
| `daysBetween(start, end)` | `src/lib/cycle/date.ts` | Use for `cycleLength` derivation |
| `isValidDateString(s)` | `src/lib/cycle/date.ts` | Validate ISO date strings |
| `parsePdf` / `parseAppleHealthFile` | `src/lib/cycle/apple-health.ts` | Extract text extraction logic from here |
| `normalizePdfText(raw)` | `src/lib/cycle/apple-health.ts` | Unicode dash normalization |
| `APPLE_HEALTH_ACCEPT` | `src/lib/cycle/apple-health.ts` | File input accept attribute |
| Existing types (`AppleHealthCycleData`, `CycleHistoryEntry`, etc.) | `src/lib/cycle/types.ts` | Add `ImportedCycle` alongside these |
| `DrawerAppleHealthImport` | `src/components/layout/DrawerAppleHealthImport.tsx` | Current import UI entry point |

### What NOT to Do

- Do NOT create a new file for `ImportedCycle` — add to existing `src/lib/cycle/types.ts`
- Do NOT create a class with a getter — use a plain type + pure function (`getImportedPeriodEnd`)
- Do NOT change `AppleHealthCycleData` type yet — Story 18.2 will change the parser return type
- Do NOT write to localStorage or dispatch events — that is Epic 20's scope
- Do NOT change the review UI — that is Epic 19's scope
- Do NOT add `periodEnd` as a stored field — it must be derived

### pdfjs-dist Technical Notes

- **Installed version:** `5.4.624` (package.json `^5.4.624`, latest npm is `5.5.207`)
- **Worker setup:** Dynamic import `await import("pdfjs-dist")`, worker loaded from CDN `unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`
- **Client guard:** Worker URL only set when `typeof window !== "undefined"`
- **In-memory pattern:** `file.arrayBuffer()` → `getDocument({ data })` → iterate pages `getPage(i)` → `getTextContent()` → concatenate `.items[].str`
- **Existing implementation** (lines 107-134 of `apple-health.ts`): Already works. Task 2 extracts this into a standalone `extractPdfText` function.

### Testing Standards

- **Framework:** Vitest 4.0.18 — explicit imports `import { describe, it, expect, vi } from "vitest"`
- **No globals** — do not use global `describe/it/expect`
- **Co-located tests:** `foo.ts` → `foo.test.ts` in same directory
- **JSDoc story reference:** Add `/** Story 18.1 */` comment at top of new test blocks
- **Mock pdfjs-dist:** Use `vi.mock("pdfjs-dist", ...)` factory — existing pattern in `apple-health.test.ts`
- **Mock localStorage:** Use `vi.stubGlobal("localStorage", ...)` when needed
- **Path aliases:** Use `@/lib/...` and `@/components/...` imports
- **Date format:** Always use ISO strings `"YYYY-MM-DD"`
- **Run tests:** `npm run test:run` for single run, `npm run test` for watch mode

### Project Structure Notes

- Next.js 15 App Router + TypeScript 5 + Tailwind CSS 3.4 + React 19
- Auth: Clerk, Backend: Supabase, Validation: Zod 4
- Core cycle logic: `src/lib/cycle/` (44 files)
- Components: `src/components/cycle/`, `src/components/layout/`
- Pages: `src/app/(app)/dashboard/page.tsx`, `src/app/(app)/cycle-tracking/page.tsx`

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Epic 9, Story 18.1]
- [Source: _bmad-output/planning-artifacts/prd.md#FR1, FR2, FR22, FR23]
- [Source: _bmad-output/planning-artifacts/architecture-whealth-app-2026-02-11.md#Import Flow]
- [Source: _bmad-output/brainstorming/brainstorming-session-2026-03-26_apple-health-import.md#Data Model]
- [Source: _bmad-output/implementation-artifacts/7-1-fix-pdf-parsing-apple-health-export.md]
- [Source: _bmad-output/implementation-artifacts/7-2-review-and-edit-parsed-data-before-adding-to-history.md]

### Previous Story Intelligence (Stories 7.1 & 7.2)

- **Story 7.1** (Fix PDF Parsing): Implemented `parseAppleHealthFile`, `parseDatesFromText`, `normalizePdfText` in `apple-health.ts`. 69 tests passing. Key learning: Unicode dash normalization is critical. Multi-column PDFs may yield reordered text.
- **Story 7.2** (Review & Edit): Implemented `ImportReviewEdit.tsx` with editable date list, add/delete rows, confirm flow. Uses `buildEntriesFromDateStrings` → `mergeCycleHistory`. 80 tests passing. Key learning: Component accepts `initialData: AppleHealthCycleData` — this interface will change in Epic 19 to accept `ImportedCycle[]`.
- **Current `AppleHealthCycleData`** returns `{ periodStartDates: string[] }` — a flat list of dates. Story 18.1 introduces `ImportedCycle` with richer structure. Story 18.2 will create a new parser returning `ImportedCycle[]`, eventually replacing the old `parseDatesFromText` flow.

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6

### Debug Log References

No issues encountered. All tasks completed on first pass.

### Completion Notes List

- Added `ImportedCycle` type to `types.ts` with 3 fields: `cycleStart: string`, `cycleEnd: string | null`, `periodLength: number`
- Added `getImportedPeriodEnd(cycle)` pure function using existing `addDaysToDateString` from `date.ts`
- Extracted `extractPdfText(file: File): Promise<string>` from existing `parsePdfFile` in `apple-health.ts`
- Refactored `parsePdf` to call `extractPdfText` internally — zero behavior change
- 10 new tests added (6 for types, 4 for extractPdfText); 356 total tests passing, zero regressions
- Verified `DrawerAppleHealthImport.tsx` wiring intact — no UI changes needed

### File List

- `src/lib/cycle/types.ts` — Modified: added `ImportedCycle` type, `getImportedPeriodEnd` function, `addDaysToDateString` + `isValidDateString` imports; added input validation to `getImportedPeriodEnd`
- `src/lib/cycle/types.test.ts` — New: 8 unit tests for ImportedCycle type and getImportedPeriodEnd (incl. validation edge cases)
- `src/lib/cycle/apple-health.ts` — Modified: extracted `extractPdfText` from `parsePdf`, refactored `parsePdf` to call it; added PDF file-type guard to `extractPdfText`
- `src/lib/cycle/apple-health.test.ts` — Modified: added 5 tests for extractPdfText (incl. non-PDF guard), added extractPdfText import

### Change Log

- 2026-03-27: Story 18.1 implemented — ImportedCycle data model and PDF text extraction refactored into standalone function
- 2026-03-27: Code review (AI) — Fixed M1: added PDF file-type guard to `extractPdfText`; Fixed M2: added input validation to `getImportedPeriodEnd`; 3 new tests added; 359 total tests passing
