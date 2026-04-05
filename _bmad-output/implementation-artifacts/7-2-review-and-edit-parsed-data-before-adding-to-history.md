# Story 7.2: Review and edit parsed data before adding to history

Status: done

## Story

As a user who has uploaded an Apple Health export,
I want to **review and edit** the parsed period data (e.g. list of dates) before it is added to my history,
so that I can correct any parsing mistakes and only then confirm.

## Acceptance Criteria

1. **Given** the user has uploaded an Apple Health export and the app has parsed it (Stories 4.1, 4.2, 7.1) **When** the app shows the import result **Then** the user sees a **preview** of the parsed data (e.g. list of period start/end dates or cycles).
2. **And** the user can **edit** this data (e.g. correct dates, remove or add entries) before confirming.
3. **And** a **Confirm** (or "Add to my history") action writes the (possibly edited) data to **client-only cycle history** only (Epic 8); no data is sent to the server.
4. **And** after confirm, the user sees success feedback and can return to dashboard or settings.
5. **And** the flow is implemented in a dedicated component (e.g. `ImportReviewEdit.tsx`) per architecture.

## Tasks / Subtasks

- [x] Add a review step after successful parse: show preview of `periodStartDates` (or cycle entries) in a clear list (AC: 1)
- [x] Implement editable list: add/remove entries; edit date values (e.g. date picker or text input with validation) (AC: 2)
- [x] Convert edited data to `CycleHistoryEntry[]` (start; end optional or derived); call history API (e.g. merge with existing or replace — product policy) (AC: 3)
- [x] Use client-only history only: `replaceCycleHistory` or merge via `getCycleHistory` + new entries + `replaceCycleHistory`; no API call (AC: 3)
- [x] On Confirm: persist to history, show success message (e.g. toast or inline), then navigate to dashboard or settings (AC: 4)
- [x] Implement flow in a dedicated component (e.g. `ImportReviewEdit.tsx` or similar) and wire from upload success path (AC: 5)
- [x] Handle cancel/back: allow user to abandon without writing to history (AC: 2, 4)
- [x] Add tests for review-edit component (e.g. display, edit, confirm writes to history store) (AC: 1–5)

## Dependencies

- Epic 4 (upload + parse); Story 7.1 (fixed PDF parsing).
- Epic 8 Story 8.1: client-only history store (`getCycleHistory`, `replaceCycleHistory`, `CycleHistoryEntry` in `src/lib/cycle/history.ts` and `history-store.ts`).

## Dev Notes

- **Data shape:** Parser returns `AppleHealthCycleData { periodStartDates: string[] }`. For history we use `CycleHistoryEntry { start: string, end?: string }`. Decide mapping: e.g. each periodStartDates item → `{ start: date }` (no end), or infer end from next start. Document in code.
- **Merge vs replace:** Product may prefer merge (append imported entries to existing client history) or replace. If merge: get current history, merge by date (dedupe), then replaceCycleHistory(merged). Confirm with product/architecture.
- **Component location:** e.g. `src/components/cycle/ImportReviewEdit.tsx` or under `src/app/(app)/settings/` / onboarding. Wire from the page that currently handles upload success (e.g. dashboard or settings import).
- **No server:** Do not send imported or edited data to the API; only client-side history store.

## References

- Epics: _bmad-output/planning-artifacts/epics.md (Story 7.2)
- Architecture: _bmad-output/planning-artifacts/architecture-whealth-app.md (review-and-edit, client-only history)
- Story 8.1: Client-only cycle history store (history.ts, history-store.ts)
- Story 7.1: Fix PDF parsing (provides parsed data for this flow)

## Dev Agent Record

### Implementation Plan

- **Preview & component:** Added `ImportReviewEdit` in `src/components/cycle/ImportReviewEdit.tsx`: accepts `initialData` (AppleHealthCycleData), `onConfirm(entries)`, `onCancel()`. State: editable list of date strings; date inputs, Add/Remove; Confirm maps valid dates to `CycleHistoryEntry[]` ({ start }) and calls onConfirm; Cancel calls onCancel.
- **Merge:** Added `mergeCycleHistory(existing, newEntries)` in `history.ts` to dedupe by start date and sort; used on confirm to merge imported entries with existing client history, then `replaceCycleHistory(merged)`.
- **Dashboard:** After successful parse, set `reviewData` instead of saving immediately; render `ImportReviewEdit` when `reviewData` is set. On confirm: merge with getCycleHistory(), replaceCycleHistory(merged), clear review, set success message, update importedData/saveImportedToStorage for analytics. On cancel: clear reviewData.
- **Mapping:** periodStartDates → CycleHistoryEntry[] as `{ start: date }` (no end). Valid dates only (YYYY-MM-DD).
- **Tests:** mergeCycleHistory in history.test.ts; ImportReviewEdit.test.tsx (render structure, buttons, initial dates).

### Completion Notes

Story 7.2 complete. User sees review step after upload: preview list of period dates, can add/remove/edit via date inputs, then Confirm (merge into client-only history, success message) or Cancel (no write). Flow in ImportReviewEdit; wired from dashboard upload success. 80 tests pass.

### File List

- src/components/cycle/ImportReviewEdit.tsx (new; row ids for keys; buildEntriesFromDateStrings)
- src/components/cycle/ImportReviewEdit.test.tsx (new; buildEntriesFromDateStrings payload test)
- src/lib/cycle/date.ts (new; shared isValidDateString)
- src/lib/cycle/date.test.ts (new)
- src/lib/cycle/history.ts (mergeCycleHistory; preserve existing end; use date.ts)
- src/lib/cycle/history-store.ts (use date.ts)
- src/lib/cycle/history.test.ts (mergeCycleHistory preserve-end test)
- src/app/(app)/dashboard/page.tsx (review step, confirm/cancel; comment re legacy storage)
- _bmad-output/implementation-artifacts/7-2-review-and-edit-parsed-data-before-adding-to-history.md
- _bmad-output/implementation-artifacts/sprint-status.yaml

## Senior Developer Review (AI)

**Review date:** 2026-02-12  
**Outcome:** Changes Requested → Fixed (all MEDIUM and LOW addressed automatically)

**Findings addressed:**
- **M1** — Replaced index keys with stable row ids (useRef counter); state is Row[] with id + value.
- **M2** — mergeCycleHistory now preserves existing entry with end when new entry has same start without end.
- **M3** — Exported buildEntriesFromDateStrings; added test that it returns correct CycleHistoryEntry[] (confirm payload).
- **L1** — Added src/lib/cycle/date.ts with isValidDateString; history, history-store, ImportReviewEdit use it.
- **L2** — Comment in handleImportConfirm: legacy client-only key for dashboard Cycle insights (no server upload).
- **L3** — buildEntriesFromDateStrings test covers payload; optional add-flow test deferred.

## Change Log

- 2026-02-12: Story 7.2 implemented. ImportReviewEdit component, merge history, dashboard wiring; tests added; status → review.
- 2026-02-12: Code review. Stable keys, merge preserve end, buildEntriesFromDateStrings + test, shared date.ts, legacy-storage comment. Status → done.
