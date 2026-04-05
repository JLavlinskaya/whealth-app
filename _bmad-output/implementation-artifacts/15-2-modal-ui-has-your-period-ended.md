# Story 15.2: Modal UI — "Has your period ended?" + end date input; Yes / No / Dismiss

Status: deprecated

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

> **Deprecated / removed (2026-02-17):** The app must **not** show any automatic “Has your period ended?” prompts. Users adjust their period manually by marking/unmarking days.  
> This story is kept only as a historical artifact; do not reintroduce its behavior.

## Story

As a user,
I want a modal that asks "Has your period ended?" and lets me enter an end date or answer Yes/No,
so that I can quickly close a short period or correct it.

## Acceptance Criteria

1. **Given** the trigger condition is met (Story 15.1)  
   **When** the modal is shown  
   **Then** it displays the question "Has your period ended?" and an option to enter the end date of menstruation (e.g. date field or picker)  
2. **And** if the user says Yes or enters an end date: we mark all days from the first marked day of that streak through the end date (or through today if only Yes); persist; recalc per Epic 11; close modal; refresh calendar and history  
3. **And** if the user says No or dismisses (e.g. Cancel / outside tap): we close the modal with no data change; we may show the modal again on a later visit when the condition still holds

## Tasks / Subtasks

- [x] Modal component: title/copy "Has your period ended?"; end date input (date field or picker); Yes / No (and optionally Cancel) (AC: #1)
- [x] On Yes or end date submitted: get first marked day of current streak; mark all days from that day through end date (or today if Yes without date); persist via Epic 11; run recalc; close modal; refresh calendar and history (AC: #2)
- [x] On No or Dismiss: close modal only; no change to marked days (AC: #3)
- [x] Integrate trigger from 15.1: show modal when shouldShowPeriodEndedModal() is true (e.g. on app open or calendar view mount) (AC: #1)
- [x] Add tests: Yes path adds correct dates; No/dismiss no change; modal closes

## Dev Notes

- **Source:** Brainstorming 2026-02-13 — Tree 3. Branch A: Yes/end date → mark through end, recalc, close. Branch B/C: No/dismiss → no change.
- **Yes without date:** Treat end date as today; mark from first marked day of streak through today. Product: "if they only said Yes, we can treat end date as today."
- **Epic 11:** Persist and recalc (11.3); gap rules (11.4) may apply when marking a range.
- **Story 15.3:** End date before last marked day → cap to last marked day or treat invalid (this story can implement cap).

### References

- [Source: _bmad-output/planning-artifacts/epics.md — Epic 15, Story 15.2]
- [Source: _bmad-output/brainstorming/brainstorming-session-2026-02-13.md — Tree 3]

---

## Developer Context (for Dev Agent)

### Epic and story context

- **Epic 15:** "Has your period ended?" modal. Story 15.2 implements the modal UI and actions; 15.1 provides trigger; 15.3 validates end date.
- **Dependencies:** 15.1 (when to show); Epic 11 (mark days, recalc); 12 (calendar); 13 (history).

### Technical requirements

- **Modal UI:** Accessible (focus trap, Escape to close); overlay click to dismiss; "Has your period ended?"; end date input (native date input or picker); buttons Yes, No, (Cancel). Follow patterns from `CycleHistoryModal`, `DrawerDeleteAllData` (FOCUSABLE_SELECTOR, focus trap).
- **Yes path:** If end date provided → use it (cap to last marked day if end < last marked per 15.3). If Yes without date → use today. Mark from **first** marked day of current streak through end date. Merge with existing marked days; apply `applyGapAutoFillOnMark`; `setMarkedDays`; `MARKED_DAYS_CHANGED_EVENT` fires automatically. Close modal; calendar/history refresh via event.
- **No/Dismiss path:** Close modal only; no data change.
- **Current streak:** Use `groupIntoStreaks` from `derive-cycles.ts`; current streak = last streak. First day = `streak[0]`; last day = `streak[streak.length-1]`.
- **Mark range:** `const current = getMarkedDays(); const range = buildDateRange(first, end); const merged = [...new Set([...current, ...range])].filter(isValidDateString).sort(); const withGaps = applyGapAutoFillOnMark(merged); setMarkedDays(withGaps);` — `setMarkedDays` dispatches `MARKED_DAYS_CHANGED_EVENT`; calendar and history refresh automatically.
- **Integration:** Call `shouldShowPeriodEndedModal(getMarkedDays())` on cycle-tracking page mount (and optionally app layout). Show modal when true. Optionally store "dismissed at" in sessionStorage to avoid re-showing in same session; product allows show again on next visit.

### Architecture compliance

- **Client-only:** No API calls. All logic in browser.
- **Reuse:** `shouldShowPeriodEndedModal`, `getMarkedDays`, `setMarkedDays`, `MARKED_DAYS_CHANGED_EVENT` from `marked-days-store`; `groupIntoStreaks` from `derive-cycles`; `buildDateRange`, `todayISO`, `isValidDateString` from `date`; `applyGapAutoFillOnMark` from `gap-rules`.
- **Modal pattern:** Overlay (fixed inset-0, z-index) + dialog (centered); Escape + overlay click close. Same as `CycleHistoryModal`, `DrawerDeleteAllData`.

### File structure requirements

| Purpose | Path |
|--------|------|
| Modal component (new) | `src/components/cycle/PeriodEndedModal.tsx` |
| Tests | `src/components/cycle/PeriodEndedModal.test.tsx` |
| Trigger | `src/lib/cycle/period-ended-trigger.ts` |
| Marked days | `src/lib/cycle/marked-days-store.ts` |
| Streak / range | `src/lib/cycle/derive-cycles.ts`, `src/lib/cycle/date.ts`, `src/lib/cycle/gap-rules.ts` |
| Integration | `src/app/(app)/cycle-tracking/page.tsx` |

### Testing requirements

**Unit/Integration (Vitest + React Testing Library):**
- Trigger true → modal shows
- Yes with end date → marked days include range from first through end; modal closes
- Yes without date → marked days include first through today; modal closes
- No → modal closes; marked days unchanged
- Dismiss (overlay/Escape) → modal closes; marked days unchanged
- End date before last marked → cap to last marked (or invalid per 15.3)

### Previous story intelligence (15.1)

- `shouldShowPeriodEndedModal(markedDays, todayOverride?)` — pass `getMarkedDays()` for production.
- Function is pure; validates input; returns false for invalid.
- Current streak = last streak from `groupIntoStreaks` on sorted marked days.

### Next story (15.3)

- 15.3: Validation — end date before last marked day. This story can implement cap (use last marked as end) or defer validation to 15.3.

---

## Dev Agent Record

### Agent Model Used

{{agent_model_name_version}}

### Debug Log References

### Completion Notes List

- Implemented PeriodEndedModal with "Has your period ended?" title, optional end date input, Yes/No/Cancel buttons.
- Yes path: gets first marked day of current streak via groupIntoStreaks; marks range from first through end (or today if no date); merges with existing, applies applyGapAutoFillOnMark, setMarkedDays; closes modal. Calendar/history refresh via MARKED_DAYS_CHANGED_EVENT.
- No/Dismiss: closes modal only; no data change.
- Integrated trigger in cycle-tracking page: useEffect checks shouldShowPeriodEndedModal(getMarkedDays()) on mount for returning users; shows modal when true.
- End date before last marked: capped to last marked day (Story 15.3).
- Added PeriodEndedModal tests (render, structure, implementation verification) and cycle-tracking integration test.
- Code review fixes (2026-02-17): switched Yes path to Epic 11 recalc flow (`recalcOnMarkUnmarkWithStore`) for each newly marked date in the resolved range; extracted and unit-tested period-ended range logic in `src/lib/cycle/period-ended-modal.ts`; added positive trigger-open unit coverage via `shouldOpenPeriodEndedModal()` helper.

### File List

- `src/components/cycle/PeriodEndedModal.tsx` (new)
- `src/components/cycle/PeriodEndedModal.test.tsx` (new)
- `src/app/(app)/cycle-tracking/page.tsx` (modified)
- `src/app/(app)/cycle-tracking/page.test.tsx` (modified)
- `src/lib/cycle/period-ended-modal.ts` (new)
- `src/lib/cycle/period-ended-modal.test.ts` (new)

### Change Log

- 2026-02-17: Implemented PeriodEndedModal; integrated trigger in cycle-tracking page; added tests; status → review.
- 2026-02-17: Code review fixes applied (recalc flow + behavioral helper tests + trigger helper coverage); status → done.
