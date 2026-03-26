---
stepsCompleted: [1, 2, 3, 4]
inputDocuments: ['Health – Юлия Лавлинская – 12-Month Cycle History Ending 2026-03-24.pdf']
session_topic: 'Apple Health PDF Import Redesign'
session_goals: 'Correct parsing logic, define data model, simplify storage architecture, design review UI'
selected_approach: 'ai-recommended'
techniques_used: ['morphological-analysis', 'first-principles-thinking', 'scamper']
ideas_generated: []
context_file: ''
session_active: false
workflow_completed: true
---

# Brainstorming Session Results

**Facilitator:** JL
**Date:** 2026-03-26

---

## Session Overview

**Topic:** Apple Health PDF Import Redesign
**Goals:** Parse Apple Health cycle PDF correctly, define a clean data model, redesign storage architecture around a single source of truth, design a frictionless review UI

**Approach:** AI-Recommended Techniques
**Analysis Context:** Concrete PDF structure available for inspection; existing codebase with known technical debt in import logic; no live users → full rewrite is safe

**Recommended Techniques:**
- **Morphological Analysis:** Systematic field-by-field mapping of PDF structure vs. current parsing vs. desired model
- **First Principles Thinking:** Strip assumptions about the import feature and rebuild purpose from scratch
- **SCAMPER Method:** Apply seven lenses to the data model and storage architecture for concrete implementation decisions

---

## Session Overview

### Context Guidance

_Real Apple Health PDF provided (12-month cycle history, ending 2026-03-24). The PDF contains a yearly cycle history table with columns: Cycle Duration, Cycle Length, Period Length. The "Year" column floats and applies to multiple rows. One row uses "Started [date]" format for the in-progress cycle._

---

## Technique Execution — Morphological Analysis

### PDF Structure Analysis

Raw text extracted from Apple Health PDF follows this layout:

```
2026
Started 4 Mar       | 21 days | 3 days
1 Feb – 3 Mar       | 31 days | 6 days
6 – 31 Jan          | 26 days | 6 days
5 Dec 2025–5 Jan 2026 | 32 days | 7 days
2025
30 Oct – 4 Dec      | 36 days | 5 days
...
```

**Key parsing challenges identified:**
1. **Floating year column** — "2026" appears once, applies to all rows below until next year label
2. **Year-less date ranges** — "6 – 31 Jan" has no year inline; must be inferred from context
3. **In-progress cycle row** — "Started 4 Mar" has no end date; single-date format, no dash separator
4. **Cycle end ≠ Period end** — "1 Feb – 3 Mar" cycle end (Mar 3) is the last day of the cycle, NOT the last day of menstruation

**Critical structural insight:**
> `cycleStart === periodStart` (Day 1 of cycle is always Day 1 of period). Period end must be *calculated*: `periodEnd = cycleStart + periodLength - 1`

---

## All Design Decisions

### A — Parsing Strategy: Line-by-line State Machine

- Read lines top-to-bottom
- Track `currentYear` in state; update when a year-only line is encountered
- Year inherited by all date rows until the next year label
- Year inferred for ambiguous ranges (e.g., "6 – 31 Jan") from `currentYear` state
- `Started [date]` row → parsed as `{ cycleStart: date, cycleEnd: null, periodLength: N }`
- Standard `[date] – [date]` rows → parsed as `{ cycleStart, cycleEnd, periodLength }`

---

### B — Data Model: ImportedCycle

```ts
type ImportedCycle = {
  cycleStart: string       // ISO date "2026-02-01" — first day of period
  cycleEnd: string | null  // ISO date "2026-03-03" — last day of cycle; null if ongoing
  periodLength: number     // 6 — days of menstruation
}
```

**Derived at calendar-seed time (not stored):**
- `periodEnd = cycleStart + periodLength - 1`
- `cycleLength = cycleEnd - cycleStart + 1` (when cycleEnd is not null)

**Ongoing cycle handling:**
- `cycleEnd: null` for "Started 4 Mar" row
- Period days still imported (e.g., Mar 4–6 for 3-day period)
- `cycleEnd` remains null until next import or manual tracking

---

### C — Merge Strategy: Add-only with Per-conflict Popup

**Rule:** Import only adds marks to `whealth-marked-days`, never removes.

| Scenario | Behavior |
|---|---|
| Import days not in existing marks | ➕ Add silently |
| Import days already marked | ✅ No-op |
| Existing marks outside import period | 🔒 Untouched |
| Import period start differs from existing marks | ⚠️ Per-conflict popup |

**Conflict popup UX:**
> *"Add Feb 1–2 to existing marks?"*
> **[Add]** / **[Cancel]**

One popup per conflict. User decides individually. No bulk override.

---

### D — Review Table (D3): Fully Editable with Delete

Each parsed row is shown in a review table before confirming import:

| Column | Editable | Notes |
|---|---|---|
| Cycle start | ✅ Yes | Parser may misread dates |
| Period length | ✅ Yes | Core field for calendar seeding |
| Cycle duration (days) | ✅ Yes | Auto-recalculates from dates |
| Cycle end | ✅ Yes | Null shown as "Ongoing" |
| Status | Display only | ✅ complete / 🔄 ongoing / ⚠️ conflict |

**Row deletion:** Trash bin icon per row (no checkboxes — consistent with current UI patterns)

**Live recalculation:** Editing period length or cycle start date updates derived values in real time within the table row.

---

## Architecture Redesign — Single Source of Truth

### Core Principle

`whealth-marked-days` is the **only** source of truth. Everything else is derived.

### New Data Pipeline

```
Apple Health PDF
       ↓
  parse → ImportedCycle[]
       ↓
  user reviews D3 table (edit, delete rows)
       ↓
  confirmed → write period days to whealth-marked-days
  (cycleStart through cycleStart + periodLength - 1, per cycle)
       ↓
  dispatch MARKED_DAYS_CHANGED_EVENT  ← existing event
       ↓
  derive-cycles.ts → params-from-history.ts → CycleParamsProvider
       ↓
  server sync (Supabase) happens automatically ✅
```

### Storage Key Changes

| Key | Old Role | New Role |
|---|---|---|
| `whealth-marked-days` | ✅ Source of truth | ✅ Unchanged — import writes here |
| `whealth-imported` | Stored raw parsed data (used as data source) | 📦 Import metadata only: `{ importedAt, source, rowCount }` |
| `whealth-cycle-history` | Separate `CycleHistoryEntry[]` for export/import | 🗑️ **Removed** — derived on-the-fly from marked days |

### Export/Import Backup (Revised)

- **Export** = serialize `whealth-marked-days` (+ metadata)
- **Import** = write to `whealth-marked-days` → trigger recalc
- No separate history object — no drift, no duplication

---

## Idea Organization and Prioritization

### Thematic Organization

**Theme 1: Parsing Correctness**
- Line-by-line state machine with year tracking
- "Started [date]" format as special case → `cycleEnd: null`
- Year inference from state context for ambiguous date strings
- `cycleStart === periodStart` insight eliminates redundant field

**Theme 2: Clean Data Model**
- Minimal `ImportedCycle` type with three fields
- Derived values calculated at use-time, not stored
- Nullable `cycleEnd` cleanly handles ongoing cycle

**Theme 3: Non-destructive Merge**
- Import adds, never removes
- Per-conflict popup gives user control without overwhelming them
- Preserves user's manual tracking as authoritative when conflicts arise

**Theme 4: Architectural Simplification**
- Single source of truth (`whealth-marked-days`)
- Removal of `whealth-cycle-history` as independent store
- Import plugs into existing event pipeline — no new data paths
- Server sync remains automatic via existing `CycleParamsProvider`

**Breakthrough Concept:**
> The import feature doesn't need to know about server sync, cycle params, or analytics. It only needs to write to `whealth-marked-days` and fire one event. The rest of the system handles itself.

---

## Action Plans

### Priority 1 — Parser Implementation
**Next steps:**
1. Write `parseAppleHealthPDF(text: string): ImportedCycle[]` with state machine
2. Handle `Started [date]` as special case
3. Write unit tests against the real PDF structure (year inference, ambiguous dates, ongoing row)

### Priority 2 — Storage Cleanup
**Next steps:**
1. Remove `whealth-cycle-history` key and all references
2. Update `whealth-imported` to store metadata only `{ importedAt, source, rowCount }`
3. Update export to serialize `whealth-marked-days` directly
4. Update import (backup restore) to write to `whealth-marked-days` + trigger event

### Priority 3 — Review Table (D3) UI
**Next steps:**
1. Update `ImportReviewEdit` component with all-fields-editable table
2. Add live recalculation on field edit
3. Keep trash bin row deletion (existing pattern)
4. Show conflict indicator in status column

### Priority 4 — Merge + Conflict Popup
**Next steps:**
1. Write `mergeImportedCycles(imported: ImportedCycle[], existingMarks: string[]): MergeResult`
2. MergeResult includes: `daysToAdd`, `conflicts: ConflictEntry[]`
3. Show one popup per conflict: *"Add [date range] to existing marks?"* → Add / Cancel
4. After all conflicts resolved, write final `daysToAdd` to `whealth-marked-days`
5. Dispatch `MARKED_DAYS_CHANGED_EVENT`

---

## Session Summary and Insights

**Key Achievements:**
- Defined a minimal, correct `ImportedCycle` type grounded in the real PDF structure
- Identified the critical insight: `cycleStart === periodStart` (no redundant fields)
- Designed a non-destructive merge strategy with targeted conflict UX
- Simplified storage architecture to a true single source of truth
- Eliminated `whealth-cycle-history` as independent store — reducing drift risk permanently
- Defined the import feature as a pure pipeline into `whealth-marked-days` — no special-casing needed in analytics, dashboard, or server sync

**Session Reflections:**
- Starting from the real PDF (not assumptions) was essential — revealed the floating year column and "Started" format edge cases upfront
- The "no users yet → safe to rewrite" constraint unlocked the right architectural decision (Option A) without compromise
- The breakthrough insight: the import feature doesn't need to understand the app — it only needs to feed the source of truth

**Suggested Next Step:**
→ Run `/bmad-bmm-quick-spec` to turn this into an implementation-ready quick spec, then `/bmad-bmm-dev-story` to implement it.
