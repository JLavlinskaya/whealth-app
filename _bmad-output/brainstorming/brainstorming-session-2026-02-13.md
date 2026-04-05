---
stepsCompleted: [1, 2, 3]
inputDocuments: []
session_topic: 'Change Cycle tracking view and logic to a calendar with clickable days, menstrual marking, clear cycle boundaries, and editable history with immediate recount'
session_goals: 'Explore options and implications for calendar-based cycle tracking: UX patterns, data model, history, and recalculation behavior'
selected_approach: 'ai-recommended'
techniques_used: ['Constraint Mapping', 'Solution Matrix', 'Decision Tree Mapping']
ideas_generated: []
context_file: ''
---

# Brainstorming Session Results

**Facilitator:** JL
**Date:** 2026-02-13

> **Product decision update (2026-02-17):** The app must **not** show any automatic “Has your period ended?” prompts. Users adjust their period manually by marking/unmarking days.  
> Any references below to a “period ended” pop-up/modal are historical brainstorming only and should be ignored for implementation.

## Session Overview

**Topic:** Redesign the Cycle tracking view and logic. Replace the current experience with a **calendar view** where:

- **Interaction:** Days are clickable. One click marks a day as menstrual; clicking a menstrual day again clears it back to a normal day.
- **Visuals:** Today is indicated by a transparent circle with a colored border. Menstruation days are indicated by fully colored circles.
- **Cycle logic:** The last day of a menstruation streak is the last day of that cycle; the day after it is the first day of a new cycle.
- **Navigation:** The user can scroll through the calendar (past and future).
- **Editing:** Users can mark current periods and edit previous ones; all of this is recorded in history.
- **Recalculation:** Cycle counts and boundaries update immediately after any change.

**Goals:** Generate a wide range of ideas and options around this calendar-based cycle tracking: interaction details, edge cases, data model, history representation, and how “count begins immediately after changes” should behave in different scenarios.

### Context Guidance

_No separate context file was provided; the topic and constraints were given in the session prompt._

### Session Setup

User provided the topic and requirements above. Session parameters are captured and ready for technique selection.

## Technique Selection

**Approach:** AI-Recommended Techniques
**Analysis Context:** Calendar-based cycle tracking with focus on UX patterns, data model, history representation, and recalculation behavior; need both broad options and concrete implications.

**Recommended Techniques:**

1. **Constraint Mapping** (deep) — Surface real vs assumed constraints (e.g. “cycle = last menstrual day → next day new cycle”, “immediate recount”, “editable history”) so all later ideas stay feasible and we avoid designs that conflict with product rules.
2. **Solution Matrix** (structured) — Define variables (e.g. cycle boundary rule, history granularity, day-state model, scroll range) and solution approaches per variable to generate many comparable options and spot gaps.
3. **Decision Tree Mapping** (structured) — Map decision points and outcomes (e.g. user marks/unmarks a day, edits past; what recalculates, what is stored) so interaction and logic are explicit and edge cases are visible.

**AI Rationale:** Goals mix “explore options” and “implications” with concrete behavior (immediate recount, editable history). Constraint Mapping grounds the session in what’s fixed. Solution Matrix systematically multiplies options across UX, data, and behavior. Decision Tree turns those options into clear flows and “what happens when” paths for implementation.

---

## Technique Execution Results

### Phase 1: Constraint Mapping (complete)

**Constraints identified so far:**

| Constraint | Source | Real / Assumed (to clarify) |
|------------|--------|-----------------------------|
| History shows cycle start/end + menstruation start/end in a simple format | User | Real |
| Date display clarity is a future design concern | User | Real (deferred) |
| Calendar shows current month; arrows (sides or top/bottom) switch to previous/next month | User | Real |
| History data updates after each calendar change | User | Real |
| Cycle = last menstrual day → next day is first of new cycle | Spec | Real |
| Immediate recount after any change | Spec | Real |
| Click toggles menstrual on/off; today = ring, menstrual = filled circle; scrollable calendar | Spec | Real |

**Data & persistence**

| Constraint | Answer | Real / Assumed |
|------------|--------|----------------|
| What to store | Marked days only (no precomputed cycle/period ranges as source of truth) | Real |
| Sync/backup | On user device only | Real |
| History depth limit | User can choose how far back history goes | Real |

**Calendar scope**

| Constraint | Answer | Real / Assumed |
|------------|--------|----------------|
| Past range | All past months since the user's first mark in the app, but not less than 12 months (i.e. max(12 months back, back to first marked day)) | Real |
| Future range | 6 months for planning | Real |

**Cycle/period definition (edge cases)**

| Constraint | Answer | Real / Assumed |
|------------|--------|----------------|
| Single-day period (only today marked) | Save as-is, no prompt | Real |
| 1–2 days marked and 3+ days have passed | ~~Pop-up: "Has your period ended?" with option to enter end date of menstruation~~ **DEPRECATED 2026-02-17 — removed; users adjust manually** | ~~Real~~ Removed |
| Gap in middle of period (when marking) | If gap < 7 days: automatically mark days in gap (treat as one continuous period) | Real |
| Gap in middle of period (when unmarking) | Keep as **one period with a gap** — do not split into two cycles; same cycle, period has gap in calendar | Real |
| First use / no past data | No "Set your cycle" block. User adds first cycle/period data during sign-up step; calendar then shows data from that onboarding. | Real |

**Recalc scope**

| Constraint | Answer | Real / Assumed |
|------------|--------|----------------|
| When user edits an old month | Recalc only the edited cycle + typical cycle length | Real |
| Recalculation performance / max history size | Add to backlog for later | Assumed (deferred) |

**Locale & format**

| Constraint | Answer | Real / Assumed |
|------------|--------|----------------|
| Date format | DD.MM | Real |
| Week start | Monday | Real |

**Summary:** Full constraint set captured: storage (marked days only, device-only, user chooses history depth), calendar scope (past = max(12 months, first mark), future = 6 months), edge cases (single day, ~~"period ended?" pop-up~~ [removed], gap < 7 days auto-fill, first data at sign-up), recalc (edited cycle + typical length only), locale (DD.MM, Monday). Foundation for Solution Matrix.

---

### Phase 2: Solution Matrix (in progress)

**Variables and chosen options:**

| Variable | Option chosen | Notes |
|----------|----------------|--------|
| Calendar navigation | Infinite scroll + "Today" button (returns to current month) | Replaces month arrows; user scrolls through time, "Today" jumps back |
| History layout | One row per cycle | Cycle/period ranges shown as one row per cycle (cycle start/end + menstruation start/end) |
| "Has your period ended?" | ~~After 5 days; modal~~ **DEPRECATED — removed by product decision 2026-02-17** | ~~Trigger: 5 days after last marked day; presentation: modal~~ |
| Auto-fill gap | Silent | No explanation when gap < 7 days is auto-filled; just mark the days |
| Sign-up data capture | Calendar picker | First period collected via calendar picker at sign-up |

**Summary:** Navigation = infinite scroll + "Today"; history = one row per cycle; ~~period-ended = 5 days, modal~~ [removed 2026-02-17]; auto-fill = silent; sign-up = calendar picker. Bounded scroll (past/future limits) implied.

---

### Phase 3: Decision Tree Mapping (complete)

**Focus:** Map what happens when the user takes key actions — what is stored, what recalculates, what the UI shows.

**Recalc rule (all trees):** Recompute only affected cycle(s) from marked days (last menstrual day = end of cycle; next day = start of new cycle). For past edits: recalc that cycle + typical cycle length + **neighboring cycles** if dates would overlap after the change. **New data overwrites old data** (no version history).

**Tree 1 — User marks a day (tap to set menstrual)**

- **Action:** User taps a day on the calendar (today or a past month).
- **Stored:** That date is added to marked days (persisted on device).
- **Gap check:** If this mark creates a gap < 7 days between two marked stretches → silently auto-fill all days in the gap (add them to marked days).
- **Recalc:** Only the cycle(s) affected: derive cycle boundaries from marked days (last menstrual day = end of cycle; next day = start of new cycle). If the change is in the past: recalc that cycle + typical cycle length; also recalc **neighboring cycles** if their dates would overlap after the change (so boundaries stay consistent). **New data overwrites old data** — we persist the new state only, no version history.
- **UI:** Calendar re-renders (new mark + any auto-filled days shown as filled circles); history list updates (cycle/period ranges for affected cycle(s)); "Today" and other visuals unchanged.
- **Edge:** If this was the first mark ever → calendar past range may extend back (max 12 months, or from this date). Sign-up already captured first period via calendar picker, so "first mark" here is only if they didn’t mark during sign-up or we treat sign-up as first marks.

**Tree 2 — User unmarks a day (tap menstrual day to clear)**

- **Action:** User taps a day that is already marked as menstrual (today or past).
- **Stored:** That date is **removed** from marked days (persisted on device). New data overwrites old.
- **No auto-fill on unmark:** When marking we auto-fill gaps < 7 days. When unmarking we only remove the one day; we do not add or remove any other days.
- **One period with a gap:** If unmarking creates a gap in the middle of what was one continuous period, we **keep it as one period with a gap** — we do not split into two cycles. Cycle boundaries stay: first marked day of the stretch = period start, last marked day = period end (and last menstrual day of that cycle). The unmarked day(s) in between are just a gap within that same period for display and logic.
- **Recalc:** Per global rule — recompute affected cycle(s) from the new marked days; include neighboring cycles if boundaries would overlap. When there is a gap in the middle, the cycle still has one menstruation range (e.g. "3–5 and 8–10" or we show start–end spanning the gap, per history layout). Unmarking the **last** day of a period still moves the cycle's last menstrual day to the previous marked day.
- **UI:** Calendar re-renders (that day shows as normal); history updates for the affected cycle — one row per cycle, with the period shown as one period (gap visible in calendar, representation in history TBD).
- **Edge:** If the user unmarks the only remaining marked day(s) in a cycle, that cycle may disappear from history or show as a cycle with no menstruation range, depending on how we display cycles with no marked days.

**Tree 3 — ~~"Has your period ended?" modal~~ DEPRECATED (removed by product decision 2026-02-17)**

> **This entire tree is historical only.** The "Has your period ended?" feature was removed. Users adjust their period manually by marking/unmarking days. Do not implement any behavior described below.

- **Trigger:** Modal appears when the user has 1–2 days marked as menstrual and 5+ days have passed since the last marked day (e.g. on opening the app or landing on the calendar view, if condition is met).
- **Modal content:** Question "Has your period ended?" plus option to enter the end date of menstruation (e.g. date field or calendar picker) so the user can quickly fill it in.
- **Branch A — User says Yes (period ended) or enters an end date:** We treat the period as ended. If they entered an end date, we **mark all days** from the first marked day of that streak through the end date (add to marked days); if they only said Yes, we can treat end date as today and mark from last marked day through today. Then: **stored** = those new marked days persisted; **recalc** = per global rule (affected cycle + neighbors if overlap); **UI** = modal closes, calendar and history update. New data overwrites old.
- **Branch B — User says No (period not ended):** Modal closes. No change to marked days. We may show the modal again on a later visit (e.g. when condition still holds) until they answer Yes or enter an end date.
- **Branch C — User dismisses without answering (e.g. taps outside or Cancel):** Same as No — no data change; modal can reappear when condition is met again.
- **Recalc:** Only in Branch A; per global rule (affected cycle + neighboring if overlap).
- **Edge:** If the streak was more than 2 days already, we don’t trigger this modal (constraint was 1–2 days marked + 5 days passed). If they enter an end date before the last marked day, treat as invalid or cap to last marked day (implementation detail).

**Phase 3 summary:** Three decision trees documented. Tree 1: mark day (store, gap < 7 auto-fill, recalc affected + neighbors, new overwrites old). Tree 2: unmark day (remove one day, one period with a gap — no split into two cycles; recalc same rule). Tree 3: "Has your period ended?" modal (trigger 1–2 days marked + 5 days passed; Yes/end date → mark through end, recalc; No/dismiss → no change). Recalc rule applied throughout.
