---
stepsCompleted: ['step-01-validate-prerequisites', 'step-02-design-epics', 'step-03-create-stories', 'step-04-final-validation', 'ux-step-01-validate-prerequisites', 'ux-step-02-design-epics', 'ux-step-03-create-stories']
inputDocuments:
  - '_bmad-output/planning-artifacts/prd.md'
  - '_bmad-output/planning-artifacts/architecture-whealth-app.md'
  - '_bmad-output/planning-artifacts/ux-design-specification.md'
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

---

## UX Design Requirements (from ux-design-specification.md)

### New Functional Requirements

- UX-FR1: System defines a `PHASE_COLORS` constant as single source of truth for all phase colors, consumed by `PhaseWheel`, `ActionCard`, `PhaseContextRow`, and `CycleTimeline`
- UX-FR2: Each phase entry in `PHASE_COLORS` provides a desaturated fill color (-20% saturation), a paired dark text color, and a Tailwind token reference
- UX-FR3: `PhaseWheel` accepts a `size` prop (default `150`) allowing compact rendering at `52px`
- UX-FR4: `PhaseWheel` accepts a `showNumber` prop (default `true`) — when `false`, center day number is hidden
- UX-FR5: `PhaseWheel` accepts a `desaturated` prop (default `false`) — when `true`, applies desaturated fills with inactive segments at 0.55 opacity
- UX-FR6: Dashboard displays a `PhaseContextRow`: 52px desaturated `PhaseWheel` (no center number) + phase name + day count + `?` button
- UX-FR7: Tapping `?` in `PhaseContextRow` shows a plain-language phase descriptor in a popover; tapping outside dismisses it
- UX-FR8: Dashboard displays an `ActionCard` with background color set to the active phase's desaturated fill from `PHASE_COLORS`
- UX-FR9: `ActionCard` displays a "This week" label and one-sentence weekly recommendation in `text-gray-800`
- UX-FR10: `ActionCard` background shifts to the correct phase fill color whenever the active phase changes
- UX-FR11: Dashboard displays a `PeriodCTAButton` showing "Start period" or "End period" based on active period state
- UX-FR12: Tapping `PeriodCTAButton` marks today as period start or end without navigating away from the dashboard
- UX-FR13: After period is marked, `PhaseContextRow` and `ActionCard` update immediately to reflect the new phase
- UX-FR14: `PhaseContextRow` and `ActionCard` are visible above the fold on 375px viewport without scrolling
- UX-FR15: `CycleTimeline` phase chips are removed from the dashboard (retained on cycle-tracking page only)
- UX-FR16: All dashboard text uses `text-gray-800` — no `neutral-900` or saturated black

### New Non-Functional Requirements

- UX-NFR1: Phase identity always uses both color and text label — color is never the sole differentiator
- UX-NFR2: `ActionCard` has `aria-live="polite"` for screen reader phase-change announcements
- UX-NFR3: `PhaseContextRow` has `aria-label="Current phase: [name], day [N]"`
- UX-NFR4: `PeriodCTAButton` has `aria-label="Start period today"` or `"End period today"` based on state
- UX-NFR5: `ImportReviewEdit` — all inputs and delete buttons meet 44px minimum touch target on 375px (audit + fix)
- UX-NFR6: `PhaseWheel` continues to respect `prefers-reduced-motion` in all new size/desaturated variants

### UX FR Coverage Map

| FR | Epic | Description |
|---|---|---|
| UX-FR1 | Epic 22 | PHASE_COLORS constant |
| UX-FR2 | Epic 22 | Phase color token shape |
| UX-FR3 | Epic 22 | PhaseWheel size prop |
| UX-FR4 | Epic 22 | PhaseWheel showNumber prop |
| UX-FR5 | Epic 22 | PhaseWheel desaturated prop |
| UX-FR6 | Epic 23 | PhaseContextRow component |
| UX-FR7 | Epic 24 | ? popover phase descriptor |
| UX-FR8 | Epic 23 | ActionCard phase-colored bg |
| UX-FR9 | Epic 23 | ActionCard content |
| UX-FR10 | Epic 23 | ActionCard phase reactivity |
| UX-FR11 | Epic 23 | PeriodCTAButton component |
| UX-FR12 | Epic 23 | PeriodCTAButton period marking |
| UX-FR13 | Epic 23 | Immediate UI refresh after marking |
| UX-FR14 | Epic 23 | Above-fold layout on 375px |
| UX-FR15 | Epic 23 | Remove chips from dashboard |
| UX-FR16 | Epic 23 | Gray-800 text throughout dashboard |
| UX-NFR5 | Epic 24 | ImportReviewEdit 44px touch targets |

### New Epic List (UX)

#### Epic 22: Design Token Foundation
Establish `PHASE_COLORS` constant and extend `PhaseWheel` with new props, so all phase-aware components share a single color source of truth.
**UX-FRs covered:** UX-FR1, UX-FR2, UX-FR3, UX-FR4, UX-FR5

#### Epic 23: Dashboard Direction D Redesign
Replace the existing dashboard layout with Direction D: `PhaseContextRow` + `ActionCard` as the hero above the fold, `PeriodCTAButton` below, `CycleTimeline` chips removed.
**UX-FRs covered:** UX-FR6, UX-FR8, UX-FR9, UX-FR10, UX-FR11, UX-FR12, UX-FR13, UX-FR14, UX-FR15, UX-FR16

#### Epic 24: UX Polish — Phase Education & Touch Targets
Add the `?` popover with plain-language phase descriptors to `PhaseContextRow`, and audit + fix `ImportReviewEdit` for 44px minimum touch targets on 375px.
**UX-FRs covered:** UX-FR7, UX-NFR5

---

## Epic 22: Design Token Foundation

Establish `PHASE_COLORS` as the single source of truth for phase colors, and extend `PhaseWheel` with `size`, `showNumber`, and `desaturated` props — so all phase-aware components share consistent, desaturated colors without duplication.

### Story 22.1: PHASE_COLORS Constant

As a developer,
I want a single `PHASE_COLORS` constant that defines all phase color tokens,
So that every phase-aware component uses the same colors without duplication.

**Acceptance Criteria:**

**Given** the codebase has no shared phase color definition
**When** Story 22.1 is implemented
**Then** a `PHASE_COLORS` constant is created at `src/lib/cycle/phase-colors.ts`
**And** it exports an object with entries for `menstrual`, `follicular`, `ovulatory`, and `luteal`
**And** each entry has: `fill` (desaturated hex: `#f2b3bc` / `#88d5ad` / `#f0ce6a` / `#b5a4ef`), `text` (paired dark hex), and `token` (Tailwind string reference)
**And** the constant is typed with `as const` for full type inference
**And** no existing component styles are changed in this story

### Story 22.2: PhaseWheel — size, showNumber, desaturated Props

As a developer,
I want `PhaseWheel` to support compact rendering with desaturated colors and no center number,
So that `PhaseContextRow` can use a 52px version without duplicating the wheel implementation.

**Acceptance Criteria:**

**Given** the existing `PhaseWheel` component renders at 150px with a center day number and default colors
**When** Story 22.2 is implemented
**Then** `PhaseWheel` accepts a `size` prop (number, default `150`) and renders the SVG at the specified dimensions
**And** `PhaseWheel` accepts a `showNumber` prop (boolean, default `true`) — when `false`, the center day number element is not rendered
**And** `PhaseWheel` accepts a `desaturated` prop (boolean, default `false`) — when `true`, segment fills use `PHASE_COLORS[phase].fill` for the active segment and inactive segments render at 0.55 opacity
**And** when `desaturated` is `false`, existing color behavior is unchanged (backwards compatible)
**And** `prefers-reduced-motion` behavior is preserved for all prop combinations
**And** existing usages of `PhaseWheel` with no new props render identically to before

---

## Epic 23: Dashboard Direction D Redesign

Replace the existing dashboard layout with Direction D — `PhaseContextRow` + `ActionCard` visible above the fold, `PeriodCTAButton` below, phase chips removed. Every session: open → see phase → see action in under 10 seconds.

### Story 23.1: PhaseContextRow Component

As a user,
I want to see my current phase and day at a glance when I open the app,
So that I immediately know where I am in my cycle without any interaction.

**Acceptance Criteria:**

**Given** the user is authenticated with cycle data
**When** the dashboard loads
**Then** `PhaseContextRow` renders a 52px `PhaseWheel` with `desaturated`, `showNumber={false}`, and the current phase as active segment
**And** the phase name (e.g. "Luteal") is displayed in `text-base font-semibold text-gray-800` beside the wheel
**And** the current day number (e.g. "Day 18") is displayed in `text-xs text-neutral-400` below the phase name
**And** a `?` button renders to the right of the phase name — wired up but popover content deferred to Epic 24
**And** `PhaseContextRow` has `aria-label="Current phase: [name], day [N]"`
**And** the component is placed at the top of the dashboard page below the app header

### Story 23.2: ActionCard Component

As a user,
I want to see a clear weekly recommendation immediately below my phase indicator,
So that I know what to do this week without scrolling or tapping.

**Acceptance Criteria:**

**Given** the current phase is known
**When** `ActionCard` renders
**Then** the card background is set to `PHASE_COLORS[currentPhase].fill` (e.g. `#b5a4ef` for Luteal)
**And** a label "This week" renders in `text-xs font-medium uppercase tracking-wide` using the phase's paired dark text color from `PHASE_COLORS`
**And** the weekly recommendation renders in `text-lg text-gray-800 leading-relaxed` — one sentence, never truncated
**And** the card uses `rounded-2xl p-5` styling
**And** `ActionCard` has `role="region"` and `aria-label="Weekly recommendation"`
**And** `ActionCard` has `aria-live="polite"` so screen readers announce changes when the phase updates

### Story 23.3: PeriodCTAButton Component

As a user,
I want to mark my period start or end directly from the dashboard,
So that I can update my cycle data without navigating to the cycle-tracking page.

**Acceptance Criteria:**

**Given** the user is on the dashboard
**When** no period is currently active
**Then** `PeriodCTAButton` displays "Start period" with `aria-label="Start period today"`
**And** tapping it marks today as a period day in `whealth-marked-days` and dispatches `MARKED_DAYS_CHANGED_EVENT`
**And** after the mark, `PhaseContextRow` and `ActionCard` update to reflect the Menstrual phase

**Given** a period is currently active
**When** `PeriodCTAButton` renders
**Then** it displays "End period" with `aria-label="End period today"`
**And** tapping it marks today as the period end and dispatches `MARKED_DAYS_CHANGED_EVENT`
**And** no confirmation modal is shown — the UI update is the feedback
**And** the button uses ghost/CTA styling: `bg-neutral-50 border border-neutral-200 rounded-xl py-3 min-h-[44px] text-sm text-neutral-600 w-full`

### Story 23.4: Dashboard Direction D Layout

As a user,
I want the dashboard to show my phase and action above the fold with no scrolling needed,
So that every session delivers value in under 10 seconds.

**Acceptance Criteria:**

**Given** the user opens the dashboard on a 375px viewport
**When** the page renders
**Then** `PhaseContextRow` and `ActionCard` are both visible above the fold without scrolling
**And** `PeriodCTAButton` appears below `ActionCard`
**And** `CycleTimeline` phase chips are removed from the dashboard entirely
**And** all text on the dashboard uses `text-gray-800` — no `text-neutral-900` or `#1a1a1a`
**And** the existing cycle insights section (avg cycle, next period) remains below `PeriodCTAButton`
**And** the layout is single-column on mobile with `px-5` horizontal padding

---

## Epic 24: UX Polish — Phase Education & Touch Targets

Add plain-language phase context via the `?` popover in `PhaseContextRow`, and ensure `ImportReviewEdit` is fully touch-friendly at 375px.

### Story 24.1: Phase Descriptor Popover

As a user,
I want to tap `?` next to my phase name and read a plain-language explanation of what it means,
So that I understand why I'm getting this week's recommendation without leaving the dashboard.

**Acceptance Criteria:**

**Given** `PhaseContextRow` is rendered with a `?` button
**When** the user taps `?`
**Then** a small popover appears anchored to the `?` button showing a plain-language descriptor for the current phase (e.g. for Luteal: "The second half of your cycle after ovulation. Progesterone rises, energy may dip.")
**And** tapping anywhere outside the popover dismisses it
**And** the popover is not a modal — it does not lock body scroll or trap focus
**And** descriptors exist for all four phases: Menstrual, Follicular, Ovulatory, Luteal
**And** the `?` button has `aria-label="What is [phase name] phase?"` and `aria-expanded` toggled on open/close

### Story 24.2: ImportReviewEdit Touch Target Audit & Fix

As a user importing on iPhone,
I want all edit inputs and delete buttons in the review table to be easy to tap,
So that I can confidently edit and delete rows without mis-tapping.

**Acceptance Criteria:**

**Given** the `ImportReviewEdit` review table renders on a 375px viewport
**When** the audit is performed
**Then** all number inputs (period length) have a minimum touch target of 44px height (`min-h-[44px]`)
**And** all delete buttons have a minimum touch target of 44px × 44px (using padding if needed)
**And** no column requires horizontal scrolling to reach on a 375px viewport
**And** the "Ongoing" status badge is clearly readable at `text-xs` on mobile
**And** the "Confirm import" button remains full-width and `min-h-[44px]`
**And** existing functionality (inline editing, live recalc, row deletion, conflict states) is unchanged
