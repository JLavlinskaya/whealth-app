# Story 24.1: Phase Descriptor Popover

Status: done

## Story

As a user,
I want to tap `?` next to my phase name and read a plain-language explanation of what it means,
so that I understand why I'm getting this week's recommendation without leaving the dashboard.

## Acceptance Criteria

1. **Given** `PhaseContextRow` is rendered with a `?` button **When** the user taps `?` **Then** a small popover appears anchored to the `?` button showing a plain-language descriptor for the current phase
2. **And** tapping anywhere outside the popover dismisses it
3. **And** the popover is not a modal — it does not lock body scroll or trap focus
4. **And** descriptors exist for all four phases: Menstrual, Follicular, Ovulatory, Luteal
5. **And** the `?` button has `aria-label="What is [phase name] phase?"` and `aria-expanded` toggled on open/close

## Tasks / Subtasks

- [x] Task 1: Create phase descriptors constant (AC: #4)
  - [x] 1.1 Add `PHASE_DESCRIPTORS` to `src/lib/cycle/phase-colors.ts` — plain-language string per phase
- [x] Task 2: Add popover state and rendering to PhaseContextRow (AC: #1, #2, #3, #5)
  - [x] 2.1 Add `useState` for popover open/closed
  - [x] 2.2 Toggle popover on `?` button click
  - [x] 2.3 Add `aria-expanded` to `?` button toggled on open/close
  - [x] 2.4 Render popover anchored below `?` button when open — show `PHASE_DESCRIPTORS[phase]`
  - [x] 2.5 Add click-outside handler to dismiss popover (useEffect with document click listener)
  - [x] 2.6 Popover is NOT a modal — no body scroll lock, no focus trap
- [x] Task 3: Write tests (AC: #1–#5)
  - [x] 3.1 Test PHASE_DESCRIPTORS has entries for all 4 phases
  - [x] 3.2 Test `?` button has `aria-expanded="false"` by default (SSR)
  - [x] 3.3 Test popover content is NOT rendered by default (SSR)
  - [x] 3.4 Test all 4 phase descriptors are non-empty strings
  - [x] 3.5 Run full test suite to confirm zero regressions

## Dev Notes

### Architecture Requirements

- **Modify:** `src/lib/cycle/phase-colors.ts` — add `PHASE_DESCRIPTORS` constant
- **Modify:** `src/components/cycle/PhaseContextRow.tsx` — add popover logic
- **Modify:** `src/components/cycle/PhaseContextRow.test.tsx` — add popover tests
- **Modify:** `src/lib/cycle/phase-colors.test.ts` — add PHASE_DESCRIPTORS tests

### Phase Descriptors

| Phase | Descriptor |
|---|---|
| menstrual | "Your period. Your body sheds the uterine lining. Energy and iron levels may dip — rest and nourish." |
| follicular | "Estrogen rises after your period. Energy builds, mood lifts — a great time for new plans and workouts." |
| ovulatory | "Peak fertility window. Estrogen peaks, energy is highest — ideal for intense exercise and social plans." |
| luteal | "The second half of your cycle after ovulation. Progesterone rises, energy may dip." |

### What NOT to Do

- Do NOT use a modal or dialog element
- Do NOT trap focus
- Do NOT lock body scroll

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6

### Debug Log References

None — clean implementation, no blockers.

### Completion Notes List

- Added `PHASE_DESCRIPTORS` constant to `src/lib/cycle/phase-colors.ts` — plain-language string for each of the 4 phases
- Updated `src/components/cycle/PhaseContextRow.tsx`:
  - Added `"use client"` directive for React hooks
  - Added `useState` for popover open/closed state
  - Added `useRef` for popover and button refs (click-outside detection)
  - `?` button toggles popover on click, has `aria-expanded` toggled
  - Popover renders anchored below button when open: `absolute right-0 top-full mt-2 w-64 rounded-lg border bg-white p-3 shadow-md z-10`
  - Click-outside handler via `document.addEventListener("mousedown", ...)` in `useEffect`
  - NOT a modal: no focus trap, no body scroll lock
- Added 2 tests to `PhaseContextRow.test.tsx`: aria-expanded default, no popover content in SSR
- Added 5 tests to `phase-colors.test.ts`: PHASE_DESCRIPTORS key count and non-empty string validation for all phases
- All 471 tests pass across 46 test files (zero regressions)

### Code Review Fixes (2026-04-05)
- Added `aria-controls="phase-descriptor-popover"` to `?` button + `id="phase-descriptor-popover"` to popover div (ARIA disclosure widget pattern complete)
- Changed popover text from `text-neutral-700` → `text-gray-800` (consistent with 23.4 body text convention)
- Added Escape key handler in the dismiss useEffect (keyboard dismissal)
- Added `it.each` content-anchor tests in `phase-colors.test.ts` verifying key phrases per descriptor (menstrual/follicular/ovulatory/luteal)
- Added `aria-controls` test and all-phases `aria-expanded=false` test in `PhaseContextRow.test.tsx`; added comment documenting SSR limitation for AC2 click-outside behavior

### File List

- `src/lib/cycle/phase-colors.ts` — modified (added PHASE_DESCRIPTORS constant)
- `src/lib/cycle/phase-colors.test.ts` — modified (added 5 PHASE_DESCRIPTORS tests)
- `src/components/cycle/PhaseContextRow.tsx` — modified (added popover with click-outside, aria-expanded)
- `src/components/cycle/PhaseContextRow.test.tsx` — modified (added 2 popover tests)

### Change Log

- 2026-04-05: Story 24.1 implemented — added PHASE_DESCRIPTORS, popover in PhaseContextRow with click-outside dismiss
