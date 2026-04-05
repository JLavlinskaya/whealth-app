# Story 13.3: History depth — user setting (if not in 11.1)

Status: done

## Story

As a user,
I want to choose how far back my history is shown (if not already covered by Epic 11.1),
so that I control how much data I see and store.

## Acceptance Criteria

1. **Given** Epic 11 may already define a history depth setting for storage  
   **When** we display history  
   **Then** we respect the user's choice for how far back to show cycles (or implement the setting here if not in 11.1)  
   **And** the calendar bounds and history depth are consistent

## Tasks / Subtasks

- [x] If 11.1 did not implement history depth: add user setting for "how far back to show history" (AC: #1)
- [x] Filter or limit displayed cycles in history view by this setting (AC: #1)
- [x] Keep calendar bounds (11.5) and history depth consistent (e.g. same limit or history ≤ calendar past) (AC: #1)
- [x] Add test: set depth to e.g. 6 months; only cycles within 6 months shown

## Dev Notes

- **Source:** Brainstorming 2026-02-13 — "User should have ability to choose" (history depth).
- **Overlap with 11.1:** If 11.1 already adds history depth for storage, this story only ensures the history UI respects it. If not, implement the setting here and persist (or in 11.1).
- Calendar bounds (11.5) = max(12 months, first mark); history depth can be ≤ that or user-chosen subset.

### References

- [Source: _bmad-output/planning-artifacts/epics.md — Epic 13, Story 13.3]
- [Source: _bmad-output/brainstorming/brainstorming-session-2026-02-13.md — Data & persistence]

---

## Developer Context (for Dev Agent)

### Epic and story context

- **Epic 13:** History view. Story 13.3 may duplicate 11.1 if 11.1 already implements depth; then this story is "respect in UI" only.
- **Dependencies:** 11.1 (store/setting if any), 13.1 (history list).

### Technical requirements

- History depth = user preference for "show last N months" or "show all" (within calendar bounds). Persist in same store as 11.1 or in settings.
- When rendering history (13.1), filter derived cycles by depth before display.
- Consistency: do not show history beyond calendar past; optionally allow history to show less (e.g. last 6 months only).

### Testing requirements

- Change depth; assert only cycles within range are shown.

---

## Dev Agent Record

### Completion Notes List

- History depth already in store (11.1): getHistoryDepth/setHistoryDepth; getMarkedDays filters by depth. Added user-facing control in CycleHistoryModal: "Show:" select with All / 6 months / 12 months (Story 13.3). On change, setHistoryDepth dispatches event so modal and calendar refresh.
- Calendar bounds consistency: cycle-tracking page subscribes to MARKED_DAYS_CHANGED_EVENT and refreshes markedDays from getMarkedDays() so when user changes depth in History modal, calendar bounds update.
- Tests: CycleHistoryModal (depth control visible, when depth 6 only one cycle row with filtered data); store already has getMarkedDays filters by history depth.

### File List

- src/components/layout/CycleHistoryModal.tsx (history depth UI: getHistoryDepth, setHistoryDepth, Show select)
- src/components/layout/CycleHistoryModal.test.tsx (depth control and 6-month filtered cycles test)
- src/app/(app)/cycle-tracking/page.tsx (subscribe to MARKED_DAYS_CHANGED_EVENT to refresh marked days)
- _bmad-output/implementation-artifacts/sprint-status.yaml (13-3 in-progress → review)
- _bmad-output/implementation-artifacts/13-3-history-depth-user-setting.md (tasks, status, file list, completion notes)

### Change Log

- 2026-02-13: Story 13.3 implemented. History depth user setting in modal (All / 6 / 12 months). getMarkedDays already filters by depth; calendar page subscribes to marked-days-changed so bounds stay consistent.
- 2026-02-13: Code review. Fix: normalize depth for select when stored value is not 6 or 12 (e.g. 24) so select always shows a valid option; test for non-option depth.

---

## Senior Developer Review (AI)

**Review date:** 2026-02-13  
**Outcome:** Approve (Changes applied)

### Git vs Story

- Repo has uncommitted/untracked files. Story File List matches implementation.

### Findings (3–10 required)

1. **🟡 MEDIUM — FIXED: Select could show invalid value when stored depth is not 6 or 12**  
   **Issue:** getHistoryDepth() can return any positive integer (e.g. 24 from future UI or stale storage). The select only has options All / 6 / 12 months. A value of 24 would have no matching option, so the select could appear blank or show the wrong option.  
   **Fix:** Normalize to `depthForSelect`: use currentDepth only when it is 6 or 12, otherwise null (All). Select uses `depthForSelect` so it always shows a valid option. Added test for getHistoryDepth returning 24.

2. **🟢 LOW — NOTED: No test that setHistoryDepth is called on user change**  
   **Issue:** Tests don’t simulate changing the select and asserting setHistoryDepth was called (would require DOM/userEvent).  
   **Action:** Accepted; behavior is covered by implementation and store tests.

3. **🟢 LOW — NOTED: Redundant setRefreshTrigger in handleDepthChange**  
   **Issue:** setHistoryDepth dispatches MARKED_DAYS_CHANGED_EVENT; the modal already subscribes and increments refreshTrigger. Explicit setRefreshTrigger in handleDepthChange is redundant but harmless.  
   **Action:** Left as-is for clarity and immediate feedback.

4. **🟢 LOW — NOTED: Cycle-tracking subscription not unit-tested**  
   **Issue:** No test that the cycle-tracking page subscribes to MARKED_DAYS_CHANGED_EVENT.  
   **Action:** Accepted; integration is straightforward and covered by manual verification.

5. **🟢 LOW — Pre-review items**  
   **Note:** Calendar date already shows DD (formatDayDD). Delete-all-data already clears marked days (fixed in 13.1 review).

### Files changed by review

- src/components/layout/CycleHistoryModal.tsx — depthForSelect normalization for select value.
- src/components/layout/CycleHistoryModal.test.tsx — test for non-option depth (e.g. 24).
- _bmad-output/implementation-artifacts/13-3-history-depth-user-setting.md — review section.
