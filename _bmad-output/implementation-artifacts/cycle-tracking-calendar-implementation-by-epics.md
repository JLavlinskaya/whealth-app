# Cycle tracking calendar — Implementation by epics

**Source:** Brainstorming session 2026-02-13 (`_bmad-output/brainstorming/brainstorming-session-2026-02-13.md`)

**Scope:** Redesign Cycle tracking to a calendar view with clickable days, menstrual marking, derived cycle boundaries, infinite scroll, and history (one row per cycle). Data = marked days only; device-only; new data overwrites old. **Product decision (2026-02-17):** no automatic “period ended?” prompts.

---

## Epic 11: Data model & cycle engine

**Goal:** Persist only marked days; derive cycle/period ranges and support recalc rules. No precomputed cycle ranges as source of truth.

**Outcomes:**

- Store **marked days** only (e.g. set of dates); device-only; user can choose how far back history goes.
- **Derive** cycle boundaries: last menstrual day = end of cycle; next day = first day of new cycle.
- **Recalc rule:** On any change, recompute only affected cycle(s) + typical cycle length; if dates would overlap after the change, recalc **neighboring cycles** too. **New data overwrites old** (no version history).
- **Gap when marking:** If a new mark creates a gap < 7 days between two marked stretches → silently add all days in the gap to marked days.
- **Gap when unmarking:** If unmarking creates a gap in the middle of one period → keep **one period with a gap** (do not split into two cycles).
- **Locale:** DD.MM; week starts Monday.
- **Calendar bounds:** Past = max(12 months back, back to user’s first marked day); future = 6 months.

**Suggested stories:**

- 11.1 — Persist marked days (schema/store, device-only, optional history depth setting).
- 11.2 — Derive cycles from marked days (last menstrual day = end of cycle; next day = new cycle).
- 11.3 — Recalc: affected cycle(s) + neighboring if overlap; new overwrites old.
- 11.4 — Gap rules: on mark, auto-fill gap < 7 days; on unmark, one period with a gap (no split).
- 11.5 — Calendar bounds and first-mark logic (past/future range; extend past from first mark).

**Dependencies:** None (foundation). Epics 12–15 depend on 11.

---

## Epic 12: Calendar UI

**Goal:** Calendar view with infinite scroll, “Today” button, clickable days, and correct visuals.

**Outcomes:**

- **Infinite scroll** through months (bounded by Epic 11: past = max(12 months, first mark), future = 6 months).
- **“Today” button** that returns the user to the current month.
- **Clickable days:** Tap to mark as menstrual; tap again to unmark. Only that one day toggles (gap rules handled in Epic 11).
- **Visuals:** Today = transparent circle with colored border; menstrual days = fully colored circles.
- Clear indication of which month is in view while scrolling (e.g. sticky month label or similar).

**Suggested stories:**

- 12.1 — Calendar grid: month view, week start Monday, DD.MM; show current month.
- 12.2 — Infinite scroll (past/future within bounds) + “Today” button.
- 12.3 — Day cells: click to mark/unmark; today = ring, menstrual = filled circle; wire to Epic 11 store/recalc.
- 12.4 — Month-in-view indicator while scrolling (optional UX polish).

**Dependencies:** Epic 11 (marked days store, recalc, bounds).

---

## Epic 13: History view

**Goal:** Simple history that shows cycle and period ranges, one row per cycle, updated after each calendar change.

**Outcomes:**

- **One row per cycle.** Each row: cycle start/end + menstruation start/end (simple format).
- History **updates after each change** in the calendar (immediate refresh from derived data).
- User can choose how far back history is shown (history depth; Epic 11).
- Date display clarity (e.g. exact format of ranges) can be refined later (backlog).

**Suggested stories:**

- 13.1 — History list: one row per cycle; columns or fields for cycle start/end, menstruation start/end; data from Epic 11 derived cycles.
- 13.2 — Subscribe to marked-days changes; refresh history when calendar or any other flow updates data.
- 13.3 — History depth: user setting for how far back to show (if not already in 11.1).

**Dependencies:** Epic 11 (derived cycles, recalc). Optional: Epic 12 (so “each change” includes calendar edits).

---

## Epic 14: Sign-up / first period capture

**Goal:** First period is captured during sign-up via calendar picker; no separate “Set your cycle” block on first use.

**Outcomes:**

- During **sign-up** (or registration flow), user adds first period using a **calendar picker**.
- Resulting dates are stored as **marked days** (Epic 11). Calendar then shows data from that onboarding.
- No “Set your cycle” pop-up or block on first open of the calendar; first data entry is part of sign-up.

**Suggested stories:**

- 14.1 — Sign-up step: add calendar picker for “first period” (e.g. start and end or range); write selected dates into marked-days store (Epic 11).
- 14.2 — After sign-up, calendar and history reflect onboarding data; no extra first-use modal.

**Dependencies:** Epic 11 (marked days store). Sign-up/registration flow (existing or new).

---

## Epic 15 (cancelled): “Has your period ended?” modal

**Cancelled / removed (2026-02-17):** No automatic prompts. Users manage their period manually by marking/unmarking days in the calendar.

---

## Epic 16: Edge cases & integration

**Goal:** Single-day period, unmark edge cases, first mark extending past range, and integration of all flows.

**Outcomes:**

- **Single-day period:** Only today marked → save as-is; no “Has your period ended?” from that alone (trigger is 1–2 days + 5 days passed).
- **Unmark last day of period:** Cycle’s last menstrual day becomes the previous marked day; recalc per Epic 11.
- **Unmark only marked day(s) in a cycle:** Define display rule (e.g. cycle disappears or shows “no menstruation range”); implement in history (Epic 13) and any dashboard copy.
- **First mark ever:** If first mark is in the past, calendar past range may extend back (max 12 months or from that date); Epic 11.5.
- **Recalc performance / max history size:** Add to backlog (deferred from brainstorming).
- **Integration:** All calendar changes persist immediately and trigger recalc and history refresh.

**Suggested stories:**

- 16.1 — Single-day period: no prompt; persist one marked day (already in A; confirm in 15.1 trigger).
- 16.2 — Unmark edges: last day of period and “only marked days in cycle” behavior; history display rule (with 13).
- 16.3 — First mark: extend calendar past when first mark is before current 12-month window (with 11.5).
- 16.4 — Integration tests: mark/unmark; verify stored marked days, derived cycles, and history rows.

**Dependencies:** Epics 11, 12, 13, 15. Can be done in parallel with polish on 12/13/15.

---

## Suggested implementation order

1. **Epic 11** — Data model & cycle engine (required for everything else).
2. **Epic 12** — Calendar UI (main user-facing change).
3. **Epic 13** — History view (so users see cycle/period ranges).
4. **Epic 14** — Sign-up first period (can be in parallel with 12/13 once 11 is in place).
5. **Epic 15 (cancelled)** — “Has your period ended?” modal (removed by product decision; no prompts).
6. **Epic 16** — Edge cases & integration (stories can be scheduled around 12/13).

---

## Reference: decision trees (from brainstorming)

- **Tree 1 — Mark day:** Store date; if gap < 7 days, auto-fill gap; recalc affected + neighbors; new overwrites old; UI refresh.
- **Tree 2 — Unmark day:** Remove that day only; one period with a gap (no split); recalc; UI refresh.
- **Tree 3 — Period-ended modal (cancelled):** Removed by product decision; no automatic prompts.

Recalc rule: affected cycle(s) + typical cycle length + neighboring cycles if overlap; new data overwrites old.
