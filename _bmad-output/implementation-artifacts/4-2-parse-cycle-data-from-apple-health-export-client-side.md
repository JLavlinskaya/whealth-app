# Story 4.2: Parse cycle data from Apple Health export (client-side)

Status: in-progress

## Story

As a developer,
I want to parse cycle data from the Apple Health export (PDF or XML) on the client,
so that we can compute analytics and improve phase logic without sending raw data to the server.

## Acceptance Criteria

1. **Given** the user has uploaded an Apple Health export file (PDF or ZIP/XML) **When** the app parses it **Then** parsing runs in the client (e.g. in `src/lib/cycle/apple-health.ts`).
2. **And** only cycle-related records are extracted (e.g. period start dates, cycle length if present).
3. **And** **PDF exports:** text is extracted (e.g. via PDF.js) and cycle-related dates/values parsed from content (already implemented in 4.1).
4. **And** parsed data is used to derive cycle length/variability or last period when useful.
5. **And** parsed data is kept in memory/local state only; not sent to the server as full history or raw file.
6. **And** the 4-phase model and cycle day logic (from Story 3.1) can use this data where applicable.
7. **And** invalid or unsupported file/XML/PDF is handled with a clear user-facing error.

## Tasks / Subtasks

- [x] PDF path: already implemented in apple-health.ts (parsePdf, parseDatesFromText) (AC: 1, 2, 3)
- [ ] Implement ZIP handling: unzip in client (e.g. JSZip or similar), locate export.xml (AC: 1)
- [ ] Parse Apple Health XML: extract cycle-related records only (e.g. HKCategoryTypeIdentifierMenstrualFlow, period start dates) (AC: 1, 2)
- [ ] Return same AppleHealthCycleData shape from XML path (periodStartDates); derive cycle length from gaps if present (AC: 2, 4)
- [ ] Ensure no parsed data or raw file sent to server (AC: 5)
- [ ] Invalid/unsupported XML or ZIP: catch parse errors and throw user-facing message (AC: 7)
- [ ] Type/phase logic can consume AppleHealthCycleData (Story 4.3 will wire into analytics) (AC: 6)

## Dev Notes

- **PDF:** Already done in 4.1; Story 4.2 completes the parser by adding **ZIP/XML** (native "Export All Health Data").
- **Apple Health XML:** Export is often a .zip containing `apple_health_export/export_cda.xml` or similar; XML has Record elements with type like `HKCategoryTypeIdentifierMenstrualFlow`, startDate, endDate. Extract only menstrual/cycle-related types; ignore workout, nutrition, etc.
- **Output:** Same `AppleHealthCycleData { periodStartDates: string[] }` from both PDF and XML so analytics (4.3) can consume uniformly.
- **Client-only:** Parsing stays in `src/lib/cycle/apple-health.ts`; no API route imports.

### References

- Epics: _bmad-output/planning-artifacts/epics.md (Story 4.2)
- Architecture: _bmad-output/planning-artifacts/architecture-whealth-app.md
- Existing: src/lib/cycle/apple-health.ts (PDF path + parseXmlOrZip stub)

## Dev Agent Record

### Completion Notes List

(To be filled on completion.)

### File List

(To be filled on completion.)
