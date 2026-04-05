# Story 15.1: Trigger logic — 1–2 days marked + 5 days since last marked

Status: deprecated

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

> **Deprecated / removed (2026-02-17):** The app must **not** show any automatic “Has your period ended?” prompts. Users adjust their period manually by marking/unmarking days.  
> This story is kept only as a historical artifact; do not reintroduce its behavior.

## Story

As a developer,
I want the "Has your period ended?" modal to show only when the user has 1–2 days marked and 5+ days have passed since the last marked day (on app open or when landing on calendar),
so that we don't prompt when the streak is already longer or too soon.

## Acceptance Criteria

1. **Given** we have marked days and derived cycles (Epic 11)  
   **When** we evaluate whether to show the period-ended modal  
   **Then** we show it only if exactly 1 or 2 days are marked in the current streak and 5+ days have passed since the last marked day  
   **And** we do not show it if the streak is already more than 2 days  
   **And** we evaluate on app open and when the user lands on the calendar view (Epic 12)  
   **And** single-day period (only today marked) does not trigger this modal by itself (trigger is 1–2 days + 5 days)

## Tasks / Subtasks

- [x] Implement "current streak": consecutive marked days ending at the most recent marked day (AC: #1)
- [x] Condition: streak length in [1, 2] and (today - last marked day) >= 5 days (AC: #1)
- [x] Do not show if streak length > 2 (AC: #1)
- [x] Evaluate on app open and when user lands on calendar view (AC: #1)
- [x] Single marked day (e.g. only today) does not trigger — need 1–2 days and 5 days passed (AC: #1)
- [x] Expose e.g. `shouldShowPeriodEndedModal()` for use by 15.2 (AC: #1)
- [x] Add tests: various streak lengths and days-since; assert show/don't show

## Dev Notes

- **Source:** Brainstorming 2026-02-13 — "Has your period ended?" after 5 days; modal; trigger 1–2 days marked + 5 days passed.
- **Current streak:** The most recent consecutive block of marked days (ending at max marked date). Length 1 or 2 only.
- **Epic 15.2** will render the modal when this condition is true.

### References

- [Source: _bmad-output/planning-artifacts/epics.md — Epic 15, Story 15.1]
- [Source: _bmad-output/brainstorming/brainstorming-session-2026-02-13.md — Tree 3]

---

## Developer Context (for Dev Agent)

### Epic and story context

- **Epic 15:** "Has your period ended?" modal. Story 15.1 = when to show; 15.2 = modal UI and actions; 15.3 = validation.
- **Dependencies:** Epic 11 (marked days, derived cycles). Epic 12 (calendar view — "land on" triggers check).

### Technical requirements

- **Input:** Marked days set (from `getMarkedDays()`).
- **Current streak:** Last consecutive run of marked days (ending at the most recent marked date). Reuse `groupIntoStreaks` from `src/lib/cycle/derive-cycles.ts` — the current streak is the last streak in the array (most recent by date).
- **Days since last marked:** `daysBetween(lastMarkedDate, todayISO())` from `src/lib/cycle/date.ts`.
- **Trigger:** Show iff streak length ∈ [1, 2] AND days since last marked ≥ 5.
- **Single day = today:** If only one day marked and it is today, days since = 0 → do not show.
- **Call from:** App root/layout (on open); cycle-tracking page (on mount or when becoming visible). Story 15.2 will consume this.
- **Session behavior:** Do not show repeatedly in same session without user dismissing. Store "dismissed at" or similar if needed; product allows showing again on next app open when condition still holds.

### Architecture compliance

- **Client-only:** All logic runs in browser. No API calls.
- **Reuse existing:** `getMarkedDays` from `src/lib/cycle/marked-days-store.ts`; `groupIntoStreaks` from `src/lib/cycle/derive-cycles.ts`; `todayISO`, `daysBetween` from `src/lib/cycle/date.ts`.
- **New module:** Add `src/lib/cycle/period-ended-trigger.ts` (or similar) exporting `shouldShowPeriodEndedModal(): boolean`. Pure function; no side effects.
- **Integration points:** `src/app/(app)/cycle-tracking/page.tsx` (useEffect on mount); optionally app layout if "app open" means layout mount for authenticated users.

### File structure requirements

| Purpose | Path |
|--------|------|
| Trigger logic (new) | `src/lib/cycle/period-ended-trigger.ts` |
| Tests | `src/lib/cycle/period-ended-trigger.test.ts` |
| Marked days | `src/lib/cycle/marked-days-store.ts` |
| Streak grouping | `src/lib/cycle/derive-cycles.ts` (groupIntoStreaks) |
| Date utils | `src/lib/cycle/date.ts` |
| Calendar page (call site) | `src/app/(app)/cycle-tracking/page.tsx` |

### Testing requirements

**Unit tests (Vitest):**

| Case | Marked days | Today | Expected |
|------|-------------|-------|----------|
| Streak 1 + 5 days since | `["2025-02-01"]` | 2025-02-06 | show |
| Streak 2 + 5 days since | `["2025-02-01","2025-02-02"]` | 2025-02-07 | show |
| Streak 3 | `["2025-02-01","2025-02-02","2025-02-03"]` | 2025-02-10 | don't show |
| Streak 1 + 3 days | `["2025-02-01"]` | 2025-02-04 | don't show |
| Only today marked | `[todayISO()]` | today | don't show |
| Empty | `[]` | any | don't show |
| Streak 1 + 4 days | `["2025-02-01"]` | 2025-02-05 | don't show |
| Streak 1 + 6 days | `["2025-02-01"]` | 2025-02-07 | show |

**Integration:** Story 15.2 will wire the trigger to the modal; this story only provides the pure function.

### Previous story intelligence (14-2)

- Calendar and history read from `getMarkedDays`; same store used here.
- `MARKED_DAYS_CHANGED_EVENT` used for cross-component refresh; period-ended trigger may need to re-evaluate when marked days change (15.2 will handle modal visibility).
- Tests live next to source: `*.test.ts` in same directory.

### Next story (15.2)

- 15.2 will call `shouldShowPeriodEndedModal()` and render the modal when true.
- 15.2 handles: Yes/end date → mark through end, recalc, close; No/dismiss → close only.

---

## Dev Agent Record

### Agent Model Used

{{agent_model_name_version}}

### Debug Log References

### Completion Notes List

- Implemented `shouldShowPeriodEndedModal(markedDays, todayOverride?)` in `src/lib/cycle/period-ended-trigger.ts`.
- Reuses `groupIntoStreaks` from derive-cycles; current streak = last streak (most recent by date).
- Trigger: streak length ∈ [1, 2] AND days since last marked ≥ 5.
- Single day = today correctly returns false (days since = 0).
- Added 12 unit tests covering all story test matrix cases plus multi-streak, future date, and invalid input.
- **Code review 2026-02-17:** Fixed invalid todayOverride handling (could return true incorrectly); added isValidDateString validation for today and markedDays; added guard for NaN/negative daysSinceLastMarked; added tests for future lastMarkedDate and invalid todayOverride.

### File List

- `src/lib/cycle/period-ended-trigger.ts` (new)
- `src/lib/cycle/period-ended-trigger.test.ts` (new)

### Change Log

- 2026-02-17: Implemented period-ended trigger logic; added unit tests; marked all tasks complete; status → review.
- 2026-02-17: Code review — fixed invalid todayOverride/markedDays handling; added validation guards; added 2 edge-case tests; status → done.
