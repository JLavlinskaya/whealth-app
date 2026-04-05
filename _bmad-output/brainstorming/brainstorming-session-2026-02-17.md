---
stepsCompleted: [1, 2, 3]
inputDocuments: []
session_topic: 'Dashboard & couple view UI edits — 7 changes + phase wheel design'
session_goals: 'Finalize UI polish edits and design the cycle phase wheel component'
selected_approach: 'Collaborative facilitation'
techniques_used: ['iterative refinement', 'clarifying questions']
ideas_generated: ['remove-dashboard-nav', 'remove-your-cycle-title', 'phase-wheel', 'remove-import-line', 'history-reverse-sort', 'history-first-in-drawer', 'calendar-white-bold-marked']
context_file: ''
---

# Brainstorming Session Results

**Facilitator:** JL
**Date:** 2026-02-17

## Session Overview

**Topic:** Dashboard & couple view UI edits
**Goals:** Polish the dashboard UI with 7 targeted changes, including a creative phase wheel redesign

---

## Finalized Ideas

### 1. Remove Dashboard button from navigation

- The logo ("whealth") already links to `/dashboard`
- Remove the redundant "Dashboard" text link from the nav bar
- **File:** `src/app/(app)/layout.tsx`

### 2. Remove "Your cycle" title from Dashboard

- Drop the `<h2>Your cycle</h2>` heading
- Keep just the Day number and Phase display
- **File:** `src/app/(app)/dashboard/page.tsx`

### 3. Phase Wheel (full redesign of CycleTimeline)

Replace the flat horizontal phase pills with a **rotating donut wheel** — same visual language as the current pills, arranged in a circle instead of a row.

**Layout:**
- Same card size as the current cycle block
- **Day number** (large, prominent) on the **left side**; phase name below it
- **Phase wheel** on the **right side**

**Wheel Design:**
- **Donut style** — empty center
- **All 4 phases visible** as arc segments
- **Phase names inside** the wheel segments
- **Current phase at 12 o'clock** — wheel rotates (animated) so the active phase is always at the top

**Segment Proportions (default breakdown):**
- Menstrual: ~5 days
- Follicular: ~9 days
- Ovulatory: ~5 days (slightly enlarged from typical ~3 to fit the phase label inside the slice)
- Luteal: ~9 days (adjusted down from ~11 to compensate)
- Total: 28-day cycle

**No colors — neutral palette only (matching existing pill aesthetics):**
- **Current phase segment:** `fill: neutral-100`, `stroke: neutral-400` (heavier border), `text: neutral-900`, font-medium — mirrors active pill style
- **Inactive segments:** `fill: neutral-50`, `stroke: neutral-200` (lighter border), `text: neutral-500` — mirrors inactive pill style

**Animation:**
- Smooth CSS/JS rotation transition when phase changes
- Current phase always rotates to the top (12 o'clock)
- Respect `prefers-reduced-motion`

**Files:** `src/components/cycle/PhaseWheel.tsx` (new component, do not modify CycleTimeline)

### 4. Remove "From your import:" line

- Remove the imported analytics display from the Cycle Insights section
- **File:** `src/app/(app)/dashboard/page.tsx` (lines ~97–105)

### 5. History: most recent period on top

- Reverse the sort order so the latest period appears first
- Previous periods stack below in reverse chronological order
- **File:** `src/components/layout/CycleHistoryModal.tsx`

### 6. History should be first in the drawer

- Move the History button to the top of the account drawer item list
- Current order: Backup, Import, **History**, Delete Data, Delete Account, Sign Out
- New order: **History**, Backup, Import, Delete Data, Delete Account, Sign Out
- **File:** `src/components/layout/HeaderAccount.tsx`

### 7. Calendar marked days: white and bold text

- Days with the rose-500 background circle should have **white, bold** text
- Currently they use the same `text-neutral-900` as unmarked days
- **File:** `src/components/calendar/MonthGrid.tsx`

---

## Implementation Notes

- Items 1, 2, 4, 5, 6, 7 are straightforward edits (single-line or small block changes)
- Item 3 (Phase Wheel) is the most complex — requires SVG donut chart with gradient arcs, rotation animation, and responsive layout
- All changes are purely frontend/UI — no API or database changes needed
