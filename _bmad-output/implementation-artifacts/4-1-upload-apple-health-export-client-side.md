# Story 4.1: Upload Apple Health export (client-side)

Status: in-progress

## Story

As a user,
I want to upload my Apple Health cycle export from the app,
so that the app can use my history for analytics and phase logic without storing it on the server.

## Acceptance Criteria

1. **Given** the user is signed in **When** they choose to upload an Apple Health export (e.g. from onboarding or settings) **Then** they can select a file (e.g. file input) — **PDF or ZIP/XML** (Apple Health exports may be PDF or the standard XML export).
2. **And** the file is processed only in the browser (or stateless serverless that does not persist raw data per architecture).
3. **And** only cycle-related data is parsed; workout/nutrition data is ignored in MVP.
4. **And** the user sees clear feedback (success or error) and is not asked to send the file to a persistent server store.
5. **And** if parsing fails, a clear error is shown (e.g. "Could not read cycle data from this file").

## Tasks / Subtasks

- [ ] Add file input UI for Apple Health export (e.g. in settings or onboarding) — client-only (AC: 1)
- [ ] Restrict file type/accept: `.pdf`, `.zip`, `.xml` (and corresponding MIME types); validate on client (AC: 1, 3)
- [ ] Process selected file in browser (PDF: extract text via pdf.js; ZIP/XML: FileReader/unzip); no upload to server (AC: 2, 4)
- [ ] Wire to parsing (Story 4.2): support **PDF** (primary) and XML; only cycle-related data; ignore workout/nutrition (AC: 3)
- [ ] Show success or error feedback (toast or inline); no "send to server" flow (AC: 4, 5)
- [ ] Handle parse failures with clear user message (AC: 5)

## Dev Notes

- **Architecture:** All processing client-side; no raw export or full history sent to server. Optional: stateless serverless for unzip only if needed, without persisting data.
- **Apple Health export formats:** **PDF** (e.g. from Share/Export or third-party tools that generate PDF from Health data) and/or .zip containing `export.xml` (native “Export All Health Data”). App must support **PDF**; parsing extracts cycle-related dates from PDF text or from XML. Parsing details in Story 4.2.
- **Entry points:** Consider settings page and/or post-onboarding "Import from Apple Health" option.

### References

- Epics: _bmad-output/planning-artifacts/epics.md (Story 4.1)
- Architecture: _bmad-output/planning-artifacts/architecture-whealth-app.md (client-side only, cycle data)

## Dev Agent Record

### Completion Notes List

(To be filled on completion.)

### File List

(To be filled on completion.)
