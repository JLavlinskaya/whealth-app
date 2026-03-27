---
stepsCompleted: ['step-01-init', 'step-02-discovery', 'step-02b-vision', 'step-02c-executive-summary', 'step-03-success', 'step-04-journeys', 'step-05-domain', 'step-06-innovation', 'step-07-project-type', 'step-08-scoping', 'step-09-functional', 'step-10-nonfunctional', 'step-11-polish', 'step-12-complete']
inputDocuments:
  - '_bmad-output/planning-artifacts/product-brief-whealth-app-2026-02-11.md'
  - '_bmad-output/planning-artifacts/architecture-whealth-app.md'
  - '_bmad-output/brainstorming/brainstorming-session-2026-03-26_apple-health-import.md'
workflowType: 'prd'
briefCount: 1
researchCount: 0
brainstormingCount: 1
projectDocsCount: 1
classification:
  projectType: web_app
  domain: healthcare_wellness
  complexity: medium
  projectContext: brownfield
---

# Product Requirements Document - whealth-app

**Author:** JL
**Date:** 2026-03-26

## Executive Summary

whealth-app is a privacy-first web app that gives women one concrete diet + exercise action per week based on menstrual cycle phase. The existing MVP supports manual cycle entry, Apple Health PDF import, a cycle timeline, and client-only cycle history with export/import. This PRD covers the **Apple Health PDF Import Redesign** — a rewrite of the parsing logic, data model, storage architecture, review UI, and merge strategy to fix known bugs and eliminate architectural debt in the import pipeline.

The current import feature has incorrect parsing (fails on floating year columns, ambiguous date ranges, and ongoing cycles), stores redundant data in multiple keys (`whealth-cycle-history` and `whealth-imported`), and lacks user control over what gets written. The redesign replaces this with a line-by-line state machine parser grounded in the real PDF structure, a minimal three-field `ImportedCycle` data model, a fully editable review table, a non-destructive add-only merge with per-conflict popups, and a simplified architecture where `whealth-marked-days` is the single source of truth.

### What Makes This Special

The core architectural insight: the import feature doesn't need to know about server sync, cycle params, or analytics. It only writes period days to `whealth-marked-days` and fires one event (`MARKED_DAYS_CHANGED_EVENT`). The existing pipeline — `derive-cycles.ts` -> `params-from-history.ts` -> `CycleParamsProvider` -> Supabase sync — handles everything else automatically. This eliminates `whealth-cycle-history` as an independent store, removes data drift permanently, and means zero new data paths.

The second insight: `cycleStart === periodStart`. Day 1 of the cycle is always Day 1 of the period. This collapses the data model to three fields (`cycleStart`, `cycleEnd | null`, `periodLength`) and makes `periodEnd` a derived value (`cycleStart + periodLength - 1`), not stored data.

## Project Classification

- **Type:** Web application (Next.js + TypeScript, client-heavy, minimal backend)
- **Domain:** Healthcare / Wellness (personal menstrual cycle tracking; no clinical, FDA, or HIPAA requirements)
- **Complexity:** Medium (well-defined scope with real parsing challenges and architectural decisions, all resolved in brainstorming)
- **Context:** Brownfield (existing codebase, no live users, full rewrite safe)

## Success Criteria

### User Success

- User uploads an Apple Health cycle PDF and sees a correctly parsed review table within seconds — no misread dates, no missing rows, no year-inference errors
- User can edit any field in the review table (cycle start, period length, cycle duration, cycle end) and see derived values recalculate live
- User can delete unwanted rows before confirming import
- When conflicts exist with existing marks, user sees one clear popup per conflict and decides individually (Add / Cancel) — no bulk override, no confusion
- After confirming, the user's calendar and cycle analytics update immediately with no manual refresh

### Business Success

- Import pipeline is architecturally simple enough that a solo dev + AI can maintain and extend it without fear of data drift or regression
- Zero separate data stores for cycle history — `whealth-marked-days` is the only truth, validated by elimination of `whealth-cycle-history`
- Foundation for future import sources (e.g., Apple Health XML, other cycle trackers) using the same `ImportedCycle` model and review flow

### Technical Success

- Parser correctly handles all known PDF edge cases: floating year column, year-less date ranges, cross-year ranges (`5 Dec 2025–5 Jan 2026`), `Started [date]` format for ongoing cycles
- Parser covered by unit tests against the real PDF structure
- Import writes only to `whealth-marked-days` and dispatches `MARKED_DAYS_CHANGED_EVENT` — no new data paths, no direct writes to other stores
- `whealth-cycle-history` storage key removed; `whealth-imported` reduced to metadata only (`{ importedAt, source, rowCount }`)

### Measurable Outcomes

- 100% of rows from the sample 12-month PDF parsed correctly (12 cycles, including 1 ongoing)
- Zero data drift: after import, `derive-cycles.ts` output matches the imported cycle data exactly
- Review table renders all parsed rows with correct status indicators (complete / ongoing / conflict)

## User Journeys

### Journey 1: First-Time Import — "Seed My History"

**Persona:** Lena, 31, has been tracking her period in Apple Health for two years. She just discovered whealth-app, completed onboarding with manual entry, and sees a cycle timeline based on one data point. She knows her Apple Health has richer history and wants to import it so her analytics reflect real data from day one.

**Opening Scene:** Lena opens the import screen from onboarding. She's on her phone, in Safari — she already exported the PDF from Health earlier. She taps "Upload PDF," selects the file, and waits.

**Rising Action:** The parser runs instantly. A review table appears showing 12 rows — each row a cycle with start date, period length, cycle length, and end date. She scans the list: the dates match what she remembers. The last row says "Ongoing" with a start date of March 4. She notices one period length looks off (7 days — she knows that one was only 5) and taps to edit it. The row recalculates live.

**Climax:** Lena taps "Confirm Import." No conflicts exist — her calendar was empty. All 12 cycles of period days write to `whealth-marked-days` in one shot. The cycle timeline updates instantly — she sees her real phase history, analytics populated, and her current phase highlighted correctly.

**Resolution:** Lena's app now reflects two years of her actual cycle data. Her weekly action is grounded in real averages, not a single manual entry. She feels like the app "gets" her from the start.

**Capabilities revealed:** PDF upload, parser accuracy, review table rendering, inline editing with live recalc, one-tap confirm, immediate UI refresh via event pipeline.

### Journey 2: Re-Import with Conflicts — "I've Been Tracking, Now I Want to Merge"

**Persona:** Lena again, three months later. She's been manually marking period starts and ends in the app. She exports a fresh Apple Health PDF (it now includes cycles the app already knows about) and uploads it to pick up any cycles she might have missed.

**Opening Scene:** Lena uploads the new PDF. The review table appears with 15 rows — 12 old cycles plus 3 new ones that overlap with her manually tracked data.

**Rising Action:** She taps "Confirm Import." The merge logic begins writing period days. For the first two new cycles, the days are already marked — no conflict. But for one cycle, the imported period length is 6 days while she manually marked 5. A popup appears: "March 6 is not currently marked as a period day. Add it?" with two buttons: **Add** and **Cancel**.

**Climax:** Lena thinks about it — she realizes she ended her period a day early in the app because she forgot. She taps **Add**. The next conflict popup shows a similar case; she taps **Cancel** because she trusts her manual entry. The merge completes.

**Resolution:** Her history now has the best of both sources — imported data filled gaps, manual data stayed where she trusted it, and she made every conflict decision herself. No data was silently overwritten.

**Capabilities revealed:** Conflict detection, per-day popup UX, add-only merge (never deletes existing marks), user control over every write.

### Journey 3: Bad Data Recovery — "That Doesn't Look Right"

**Persona:** Mara, 27, is new to cycle tracking. Her Apple Health data is sparse — only 4 months of history, and she remembers some of the dates being wrong because she logged late. She uploads the PDF hoping to get something usable.

**Opening Scene:** Mara uploads her PDF. The review table shows 4 rows. She immediately spots a problem: one cycle shows a 45-day cycle length. She knows that's wrong — she just forgot to log her period that month in Apple Health.

**Rising Action:** She taps the row and edits the cycle end date to shorten it. The cycle length recalculates to 29 days. She looks at another row where the period length is 2 days — clearly incomplete logging. She edits it to 5 days. She decides the third row is unsalvageable and deletes it entirely using the row delete button.

**Climax:** After editing, Mara has 3 clean rows she trusts. She taps "Confirm Import" and the data writes without conflicts.

**Resolution:** Mara's history isn't perfect, but it's honest — she only imported what she trusts. The review table gave her full control to fix Apple Health's gaps before committing anything. She can always re-import later when she has more data.

**Capabilities revealed:** Row editing (all fields), row deletion, live validation/recalculation, user confidence through control, graceful handling of sparse/messy data.

### Journey 4: Ongoing Cycle Edge Case — "I'm Mid-Period Right Now"

**Persona:** Lena, importing during an active period. Her PDF's last row says "Started 4 Mar" with no end date — her current cycle is in progress.

**Opening Scene:** Lena uploads her PDF. The review table shows 12 rows. The first row (most recent) displays differently: the start date is March 4, the cycle end shows "—" (null), and the status column shows an **Ongoing** badge instead of a checkmark.

**Rising Action:** She can't edit the cycle end for the ongoing row — it's grayed out. But she can edit the period length if she knows it ended (say, 5 days). She adjusts it from the parsed 3 days to 5 days. The derived period end recalculates to March 8.

**Climax:** She taps "Confirm Import." The ongoing cycle writes period days March 4–8 to `whealth-marked-days`. Because `cycleEnd` is null, `derive-cycles.ts` treats this as the current active cycle — exactly matching what "Set your cycle" would produce if she'd manually started her period on March 4.

**Resolution:** The import seamlessly handles the in-progress cycle. Lena doesn't need to manually re-enter her current period — the import picked it up. When her next period starts, the existing pipeline will close this cycle automatically.

**Capabilities revealed:** `Started` date parsing, ongoing cycle representation (`cycleEnd: null`), partial editability (period length yes, cycle end no), seamless integration with existing cycle derivation logic.

### Journey Requirements Summary

| Capability | Journeys |
|---|---|
| PDF upload + instant parsing | 1, 2, 3, 4 |
| Review table with all fields | 1, 2, 3, 4 |
| Inline editing with live recalc | 1, 3, 4 |
| Row deletion | 3 |
| Status indicators (complete/ongoing/conflict) | 1, 4 |
| One-tap confirm | 1, 3 |
| Add-only merge | 2 |
| Per-conflict popup (Add/Cancel) | 2 |
| Ongoing cycle handling (`cycleEnd: null`) | 4 |
| Immediate UI refresh via `MARKED_DAYS_CHANGED_EVENT` | 1, 2, 3, 4 |
| No silent data overwrites | 2 |
| Graceful handling of sparse/messy data | 3 |

## Domain Requirements

### Data Privacy & Storage

- All cycle data stays client-side in localStorage — no server-side storage of health data for import
- No PII leaves the browser during the import flow
- PDF file contents are processed in-memory and never persisted

### Data Integrity

- Import must never silently overwrite existing user-entered data
- Every conflict requires explicit user decision
- Imported data must be validated before write (no NaN dates, no negative lengths, no impossible cycle durations)

### Health Data Sensitivity

- No clinical claims — the app is a personal tracker, not a medical device
- No FDA, HIPAA, or regulatory compliance required
- Data accuracy is "best effort from source" — user has final editorial control via review table

## Innovation & Differentiators

- **Architectural simplicity**: Import writes to one key (`whealth-marked-days`) and fires one event. Zero new data paths, zero sync logic, zero drift risk. See Executive Summary for full pipeline description.
- **User trust through control**: Full editorial control via review table before any data is written. Per-conflict popups ensure no silent overwrites — critical for a health tracking app.

## Web App Specific Requirements

### Project-Type Overview

whealth-app is a Next.js SPA with client-heavy architecture. The Apple Health Import feature operates entirely client-side — PDF upload, parsing, review, and merge all happen in the browser with no server round-trip. The primary usage context is mobile Safari on iPhone, since Apple Health PDF exports originate on iOS.

### Technical Architecture Considerations

- **Client-side processing**: Parser runs in-browser on extracted PDF text (few KB). No backend involvement for parsing or merge logic.
- **File handling**: PDF upload via `<input type="file" accept=".pdf">`, text extraction via `pdfjs-dist` (already in codebase).
- **Single data path**: Import writes to `whealth-marked-days` in localStorage and dispatches `MARKED_DAYS_CHANGED_EVENT`. No new APIs, no new storage keys.

### Mobile-First Design

- **Primary context**: iPhone Safari — user exports PDF from Health app, switches to whealth-app, uploads immediately
- **Review table**: Must be usable on ~375px viewport — touch-friendly edit controls, readable text, no horizontal scroll for core fields
- **Touch targets**: Edit fields and buttons meet minimum 44px tap target
- **Conflict popups**: Modal dialogs sized for mobile, clear Add/Cancel buttons

### Browser Support

- **Primary**: Safari iOS (latest 2 versions)
- **Secondary**: Chrome mobile, Chrome desktop, Safari desktop
- **Not targeted**: IE, legacy browsers

### Accessibility

- Semantic HTML table for the review table (screen reader compatible)
- No specific WCAG compliance target for MVP
- Keyboard navigation not prioritized (mobile-first)

## Product Scope & Phased Development

### MVP Strategy & Philosophy

**MVP Approach:** Problem-solving MVP — fix a broken feature correctly before adding new capabilities. The existing import is buggy and architecturally unsound. The MVP delivers a correct, clean replacement that users can trust.

**Resource Requirements:** Solo developer + AI pair. No backend changes, no new infrastructure. Estimated 1–2 sprint effort.

### MVP Feature Set (Phase 1)

**Core User Journeys Supported:**
- Journey 1 (First-time import) — full happy path
- Journey 2 (Re-import with conflicts) — merge + conflict UX
- Journey 3 (Bad data recovery) — edit + delete in review table
- Journey 4 (Ongoing cycle) — `Started` parsing + ongoing status

All four journeys are MVP-essential. None can be deferred without shipping a half-broken feature.

**Must-Have Capabilities:**

| Capability | Why MVP |
|---|---|
| State machine parser with year tracking | Without this, data is wrong — product fails |
| `ImportedCycle` data model (3 fields) | Foundation everything else builds on |
| Review table with inline editing | Journeys 1, 3, 4 depend on user correction |
| Row deletion | Journey 3 — messy data must be removable |
| Live recalculation of derived values | Without this, edits are meaningless |
| Status column (complete / ongoing / conflict) | User needs to understand each row at a glance |
| Add-only merge with per-conflict popup | Journey 2 — no silent overwrites |
| `whealth-cycle-history` removal | Architectural debt — if not now, never |
| `whealth-imported` reduced to metadata | Prevents future data drift |
| Write to `whealth-marked-days` + event dispatch | The entire integration contract |

**What's NOT in MVP:**
- Undo last import (nice-to-have, not essential for trust)
- Import history log (metadata is stored, but no UI to view it yet)
- XML import (different source format, same review flow later)

### Post-MVP Features

**Phase 2 (Growth):**
- Undo last import (revert added marks to pre-import state)
- Import history UI (view past imports: date, source, row count)
- Apple Health XML import (richer structured data, same `ImportedCycle` model)
- Batch import from other cycle tracking apps (Clue, Flo export formats)

**Phase 3 (Expansion):**
- Automatic re-import detection (detect new cycles since last import)
- Cross-device sync via `whealth-marked-days` export/import
- Native HealthKit integration (iOS app phase — live cycle data without PDF)

### Risk Mitigation Strategy

**Technical Risks:**
- *Parser edge cases* — Mitigated by unit tests against the real PDF structure. The brainstorming session already catalogued all known formats (floating year, cross-year ranges, `Started` prefix). Risk is low because the PDF format is Apple-controlled and stable.
- *Year inference errors* — Mitigated by the state machine's explicit year-tracking state. Each row inherits or parses its year; ambiguity is resolved by the descending-date structure of the PDF.

**Market Risks:**
- Minimal — no live users, no external dependencies, no monetization at stake. The risk is shipping a broken feature that erodes personal trust in the app. MVP addresses this directly.

**Resource Risks:**
- Solo dev + AI is sufficient. The scope is intentionally small: one parser function, one data model, one UI component, one merge function. If time is tighter than expected, the review table editing could be simplified to delete-only (skip inline field editing) as a fallback — but this is unlikely needed.

## Functional Requirements

### PDF Upload & Parsing

- **FR1:** User can upload an Apple Health cycle history PDF from their device
- **FR2:** System can extract text content from the uploaded PDF
- **FR3:** System can parse extracted text into structured cycle data using a state machine that tracks year context across rows
- **FR4:** System can correctly parse date ranges without explicit year by inferring from surrounding context
- **FR5:** System can correctly parse cross-year date ranges (e.g., December to January)
- **FR6:** System can correctly parse ongoing cycles indicated by "Started [date]" format
- **FR7:** System can detect and handle the floating year column format in Apple Health PDFs

### Review & Editing

- **FR8:** User can view all parsed cycles in a review table showing cycle start, period length, cycle length, cycle end, and status
- **FR9:** User can edit the period length for any parsed cycle
- **FR10:** User can edit the cycle end date for any completed cycle
- **FR11:** User can see derived values recalculate live when editing a field
- **FR12:** User can delete any row from the review table before confirming import
- **FR13:** User can see a status indicator for each row distinguishing complete, ongoing, and conflict states
- **FR14:** User can see that ongoing cycle rows have cycle end grayed out (not editable)

### Import Confirmation & Merge

- **FR15:** User can confirm the reviewed import to write period days to the app
- **FR16:** System can compute the set of period days from confirmed ImportedCycle rows
- **FR17:** System can detect conflicts where an imported period day is not currently marked in existing data
- **FR18:** User can resolve each conflict individually via a popup showing the specific date and offering Add or Cancel
- **FR19:** System can merge imported days using add-only logic (never removes existing marks)
- **FR20:** System can write confirmed period days to `whealth-marked-days` storage
- **FR21:** System can dispatch `MARKED_DAYS_CHANGED_EVENT` after merge completes to trigger downstream pipeline refresh

### Data Model & Storage

- **FR22:** System can represent each imported cycle as three fields: `cycleStart`, `cycleEnd | null`, and `periodLength`
- **FR23:** System can derive `periodEnd` from `cycleStart + periodLength - 1` without storing it
- **FR24:** System can store import metadata (`importedAt`, `source`, `rowCount`) in `whealth-imported`
- **FR25:** System can operate without `whealth-cycle-history` storage key (removed)

### Integration & Pipeline

- **FR26:** System can trigger the existing cycle derivation pipeline via the `MARKED_DAYS_CHANGED_EVENT`
- **FR27:** User can see the cycle timeline and analytics update immediately after import confirmation without manual refresh

### Data Export/Import Compatibility

- **FR28:** System can export `whealth-marked-days` data (replacing the old `whealth-cycle-history` export)
- **FR29:** System can import previously exported `whealth-marked-days` data

## Non-Functional Requirements

### Performance

- **NFR1:** PDF text extraction + parsing completes in < 1 second for a PDF containing up to 24 months of cycle data
- **NFR2:** Review table renders all parsed rows within 200ms of parse completion
- **NFR3:** Inline field edits trigger derived value recalculation within 100ms (perceived as instant)
- **NFR4:** Confirm import + merge + event dispatch completes in < 500ms for up to 24 cycles

### Data Integrity

- **NFR5:** Import never silently overwrites existing marks in `whealth-marked-days` — every conflict requires explicit user action
- **NFR6:** After import, `derive-cycles.ts` output is consistent with the imported cycle data (zero drift)
- **NFR7:** No partial writes — if the merge is interrupted or cancelled, no marks are written
- **NFR8:** Imported dates are validated before write: no NaN dates, no negative period lengths, no cycle starts after cycle ends

### Data Privacy

- **NFR9:** PDF file contents are processed in-memory only and never persisted to storage or transmitted over the network
- **NFR10:** All imported cycle data remains in client-side localStorage — no server-side storage of health data during import

### Compatibility

- **NFR11:** Import flow functions correctly on Safari iOS (latest 2 versions) at 375px viewport width
- **NFR12:** `pdfjs-dist` text extraction produces usable output from Apple Health cycle history PDFs generated by iOS 17+
