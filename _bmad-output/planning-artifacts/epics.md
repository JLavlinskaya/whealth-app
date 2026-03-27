---
stepsCompleted: ['step-01-validate-prerequisites', 'step-02-design-epics', 'step-03-create-stories', 'step-04-final-validation']
inputDocuments:
  - '_bmad-output/planning-artifacts/prd.md'
  - '_bmad-output/planning-artifacts/architecture-whealth-app.md'
---

# whealth-app - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for whealth-app, decomposing the requirements from the PRD and Architecture into implementable stories for the Apple Health PDF Import Redesign.

## Requirements Inventory

### Functional Requirements

- FR1: User can upload an Apple Health cycle history PDF from their device
- FR2: System can extract text content from the uploaded PDF
- FR3: System can parse extracted text into structured cycle data using a state machine that tracks year context across rows
- FR4: System can correctly parse date ranges without explicit year by inferring from surrounding context
- FR5: System can correctly parse cross-year date ranges (e.g., December to January)
- FR6: System can correctly parse ongoing cycles indicated by "Started [date]" format
- FR7: System can detect and handle the floating year column format in Apple Health PDFs
- FR8: User can view all parsed cycles in a review table showing cycle start, period length, cycle length, cycle end, and status
- FR9: User can edit the period length for any parsed cycle
- FR10: User can edit the cycle end date for any completed cycle
- FR11: User can see derived values recalculate live when editing a field
- FR12: User can delete any row from the review table before confirming import
- FR13: User can see a status indicator for each row distinguishing complete, ongoing, and conflict states
- FR14: User can see that ongoing cycle rows have cycle end grayed out (not editable)
- FR15: User can confirm the reviewed import to write period days to the app
- FR16: System can compute the set of period days from confirmed ImportedCycle rows
- FR17: System can detect conflicts where an imported period day is not currently marked in existing data
- FR18: User can resolve each conflict individually via a popup showing the specific date and offering Add or Cancel
- FR19: System can merge imported days using add-only logic (never removes existing marks)
- FR20: System can write confirmed period days to `whealth-marked-days` storage
- FR21: System can dispatch `MARKED_DAYS_CHANGED_EVENT` after merge completes to trigger downstream pipeline refresh
- FR22: System can represent each imported cycle as three fields: `cycleStart`, `cycleEnd | null`, and `periodLength`
- FR23: System can derive `periodEnd` from `cycleStart + periodLength - 1` without storing it
- FR24: System can store import metadata (`importedAt`, `source`, `rowCount`) in `whealth-imported`
- FR25: System can operate without `whealth-cycle-history` storage key (removed)
- FR26: System can trigger the existing cycle derivation pipeline via the `MARKED_DAYS_CHANGED_EVENT`
- FR27: User can see the cycle timeline and analytics update immediately after import confirmation without manual refresh
- FR28: System can export `whealth-marked-days` data (replacing the old `whealth-cycle-history` export)
- FR29: System can import previously exported `whealth-marked-days` data

### NonFunctional Requirements

- NFR1: PDF text extraction + parsing completes in < 1 second for up to 24 months of cycle data
- NFR2: Review table renders all parsed rows within 200ms of parse completion
- NFR3: Inline field edits trigger derived value recalculation within 100ms
- NFR4: Confirm import + merge + event dispatch completes in < 500ms for up to 24 cycles
- NFR5: Import never silently overwrites existing marks — every conflict requires explicit user action
- NFR6: After import, `derive-cycles.ts` output is consistent with imported cycle data (zero drift)
- NFR7: No partial writes — if merge is interrupted or cancelled, no marks are written
- NFR8: Imported dates validated before write: no NaN dates, no negative period lengths, no cycle starts after cycle ends
- NFR9: PDF file contents processed in-memory only, never persisted or transmitted
- NFR10: All imported cycle data remains in client-side localStorage
- NFR11: Import flow functions correctly on Safari iOS (latest 2 versions) at 375px viewport
- NFR12: `pdfjs-dist` text extraction produces usable output from Apple Health PDFs (iOS 17+)

### Additional Requirements

**From Architecture:**
- Parser lives in `src/lib/cycle/apple-health.ts` (client-side only)
- Review UI component at `src/components/onboarding/ImportReviewEdit.tsx`
- Client history persistence via `history.ts` + `history-store.ts` pattern
- No cycle history endpoints on server — import writes only to client storage
- `pdfjs-dist` already in codebase for PDF text extraction
- Existing project uses Next.js App Router + TypeScript + Tailwind
- Brownfield project — no starter template setup needed
- Export/import for cycle history portability (JSON format)

### FR Coverage Map

| FR | Epic | Description |
|---|---|---|
| FR1 | Epic 18 | Upload PDF |
| FR2 | Epic 18 | Extract text from PDF |
| FR3 | Epic 18 | State machine parser with year tracking |
| FR4 | Epic 18 | Parse year-less date ranges |
| FR5 | Epic 18 | Parse cross-year ranges |
| FR6 | Epic 18 | Parse ongoing cycles ("Started") |
| FR7 | Epic 18 | Handle floating year column |
| FR8 | Epic 19 | Review table display |
| FR9 | Epic 19 | Edit period length |
| FR10 | Epic 19 | Edit cycle end date |
| FR11 | Epic 19 | Live recalculation |
| FR12 | Epic 19 | Delete rows |
| FR13 | Epic 19 | Status indicators |
| FR14 | Epic 19 | Ongoing rows non-editable cycle end |
| FR15 | Epic 20 | Confirm import |
| FR16 | Epic 20 | Compute period days |
| FR17 | Epic 20 | Detect conflicts |
| FR18 | Epic 20 | Per-conflict popup |
| FR19 | Epic 20 | Add-only merge |
| FR20 | Epic 20 | Write to `whealth-marked-days` |
| FR21 | Epic 20 | Dispatch `MARKED_DAYS_CHANGED_EVENT` |
| FR22 | Epic 18 | ImportedCycle 3-field model |
| FR23 | Epic 18 | Derive periodEnd |
| FR24 | Epic 21 | Store import metadata |
| FR25 | Epic 21 | Remove `whealth-cycle-history` |
| FR26 | Epic 20 | Trigger derivation pipeline |
| FR27 | Epic 20 | Immediate UI refresh |
| FR28 | Epic 21 | Export `whealth-marked-days` |
| FR29 | Epic 21 | Import `whealth-marked-days` |

## Epic List

### Epic 18: Apple Health PDF Parsing Rewrite
User can upload an Apple Health cycle history PDF and get correctly parsed cycle data with all edge cases handled (floating year, cross-year ranges, ongoing cycles).
**FRs covered:** FR1, FR2, FR3, FR4, FR5, FR6, FR7, FR22, FR23

### Epic 19: Import Review Table & Editing
User can review, edit, and clean up parsed cycle data in a fully interactive table before committing anything to the app.
**FRs covered:** FR8, FR9, FR10, FR11, FR12, FR13, FR14

### Epic 20: Import Merge & Conflict Resolution
User can confirm the reviewed import, resolve conflicts one at a time, and see the app update immediately with no manual refresh.
**FRs covered:** FR15, FR16, FR17, FR18, FR19, FR20, FR21, FR26, FR27

### Epic 21: Storage Cleanup & Data Portability
User has a clean single source of truth with no legacy data drift, and can export/import their data for backup or device transfer.
**FRs covered:** FR24, FR25, FR28, FR29

## Epic 18: Apple Health PDF Parsing Rewrite

User can upload an Apple Health cycle history PDF and get correctly parsed cycle data with all edge cases handled (floating year, cross-year ranges, ongoing cycles).

### Story 18.1: ImportedCycle Data Model & PDF Text Extraction

As a user,
I want to upload an Apple Health cycle PDF and have its text extracted,
So that the parser has raw text to work with and a well-defined output type.

**Acceptance Criteria:**

**Given** the user is on the import screen
**When** they select an Apple Health cycle history PDF via file input
**Then** the system extracts text content using `pdfjs-dist` in-memory
**And** the `ImportedCycle` type is defined with three fields: `cycleStart` (Date), `cycleEnd` (Date | null), `periodLength` (number)
**And** `periodEnd` is a derived getter (`cycleStart + periodLength - 1`), not a stored field
**And** the PDF file is never persisted to storage or transmitted over the network

### Story 18.2: State Machine Parser with Edge Case Handling

As a user,
I want my Apple Health cycle data parsed correctly regardless of date format quirks,
So that the review table shows accurate data I can trust.

**Acceptance Criteria:**

**Given** extracted PDF text containing cycle history rows
**When** the system parses the text via `parseAppleHealthPDF(text: string): ImportedCycle[]`
**Then** it uses a line-by-line state machine that tracks the current year across rows
**And** it correctly infers year for date ranges without an explicit year column
**And** it correctly handles cross-year ranges (e.g., `5 Dec 2025–5 Jan 2026`)
**And** it detects and handles the floating year column format
**And** it parses "Started [date]" rows as ongoing cycles with `cycleEnd: null`
**And** parsing completes in < 1 second for up to 24 months of data
**And** unit tests verify all edge cases against the real PDF structure (12 cycles including 1 ongoing)
**And** 100% of rows from the sample PDF are parsed correctly

## Epic 19: Import Review Table & Editing

User can review, edit, and clean up parsed cycle data in a fully interactive table before committing anything to the app.

### Story 19.1: Review Table Display with Status Indicators

As a user,
I want to see all parsed cycles in a clear table with status badges,
So that I can quickly assess my imported data before making changes.

**Acceptance Criteria:**

**Given** the parser has returned an `ImportedCycle[]` array
**When** the review table renders
**Then** each row displays: cycle start date, period length, cycle length, cycle end date, and status
**And** completed cycles show a "Complete" status indicator
**And** ongoing cycles (`cycleEnd: null`) show an "Ongoing" badge
**And** the table renders within 200ms of parse completion
**And** the table is usable on a 375px viewport with no horizontal scroll for core fields
**And** touch targets meet minimum 44px

### Story 19.2: Inline Editing with Live Recalculation

As a user,
I want to edit period length and cycle end in the review table and see values update instantly,
So that I can fix inaccurate data before importing.

**Acceptance Criteria:**

**Given** a review table row for a completed cycle
**When** the user edits the period length field
**Then** the derived period end date recalculates within 100ms
**And** the cycle length updates accordingly

**Given** a review table row for a completed cycle
**When** the user edits the cycle end date
**Then** the cycle length recalculates within 100ms

**Given** a review table row for an ongoing cycle
**When** the user views the cycle end field
**Then** it is grayed out and not editable
**And** the user can still edit the period length for the ongoing cycle

### Story 19.3: Row Deletion

As a user,
I want to delete rows I don't trust from the review table,
So that only data I'm confident in gets imported.

**Acceptance Criteria:**

**Given** a review table with multiple parsed rows
**When** the user taps the delete button on a row
**Then** the row is removed from the table immediately
**And** remaining rows retain their data and status
**And** the user can delete multiple rows before confirming import
**And** if all rows are deleted, the confirm button is disabled

## Epic 20: Import Merge & Conflict Resolution

User can confirm the reviewed import, resolve conflicts one at a time, and see the app update immediately with no manual refresh.

### Story 20.1: Compute Period Days & Write to Storage

As a user,
I want to confirm my reviewed import and have period days written to the app,
So that my cycle history updates with the imported data.

**Acceptance Criteria:**

**Given** the user has a reviewed `ImportedCycle[]` with at least one row
**When** the user taps "Confirm Import"
**Then** the system computes period days for each cycle (`cycleStart` through `cycleStart + periodLength - 1`)
**And** imported dates are validated before write: no NaN dates, no negative period lengths, no cycle starts after cycle ends
**And** valid period days are written to `whealth-marked-days` in localStorage
**And** the system dispatches `MARKED_DAYS_CHANGED_EVENT` after all writes complete
**And** the cycle timeline and analytics update immediately without manual refresh
**And** the complete confirm + merge + event dispatch completes in < 500ms for up to 24 cycles

### Story 20.2: Conflict Detection & Per-Conflict Popup Resolution

As a user,
I want to be asked about each conflicting day individually,
So that I control exactly what gets added without any silent overwrites.

**Acceptance Criteria:**

**Given** the user confirms an import where some period days are not currently marked in `whealth-marked-days`
**When** the merge encounters a day that exists in the import but not in existing marks
**Then** a popup appears showing the specific date: "[Date] is not currently marked as a period day. Add it?"
**And** the popup offers two buttons: "Add" and "Cancel"

**Given** the user taps "Add" on a conflict popup
**When** the merge continues
**Then** that day is added to `whealth-marked-days`
**And** the next conflict (if any) is presented

**Given** the user taps "Cancel" on a conflict popup
**When** the merge continues
**Then** that day is skipped and not written
**And** the next conflict (if any) is presented

**Given** days that already exist in `whealth-marked-days`
**When** the merge processes those days
**Then** they are silently skipped with no popup (no conflict — already marked)

**Given** the merge is interrupted or the user navigates away
**When** the merge has not fully completed
**Then** no partial writes remain — only days explicitly confirmed via "Add" are written
**And** the merge uses add-only logic and never removes existing marks

## Epic 21: Storage Cleanup & Data Portability

User has a clean single source of truth with no legacy data drift, and can export/import their data for backup or device transfer.

### Story 21.1: Remove whealth-cycle-history & Store Import Metadata

As a user,
I want the app to use a single source of truth for my cycle data,
So that there's no data drift between competing storage keys.

**Acceptance Criteria:**

**Given** the existing codebase uses both `whealth-cycle-history` and `whealth-marked-days`
**When** this story is implemented
**Then** all reads/writes to `whealth-cycle-history` are removed from the codebase
**And** `whealth-marked-days` is the sole storage key for period day data
**And** after each import, `whealth-imported` stores metadata only: `{ importedAt: string, source: string, rowCount: number }`
**And** no cycle data is stored in `whealth-imported`
**And** after import, `derive-cycles.ts` output is consistent with the imported data (zero drift)

### Story 21.2: Export & Import whealth-marked-days

As a user,
I want to export and import my period data for backup or device transfer,
So that I don't lose my cycle history.

**Acceptance Criteria:**

**Given** the user has period data in `whealth-marked-days`
**When** the user triggers export
**Then** the system exports `whealth-marked-days` data (replacing the old `whealth-cycle-history` export)
**And** the export format is compatible with the import function

**Given** the user has a previously exported file
**When** the user triggers import of that file
**Then** the system writes the data to `whealth-marked-days`
**And** dispatches `MARKED_DAYS_CHANGED_EVENT` to refresh the UI
**And** all imported data remains in client-side localStorage only
