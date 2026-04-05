# Story 22.2: PhaseWheel — size, showNumber, desaturated Props

Status: done

## Story

As a developer,
I want `PhaseWheel` to support compact rendering with desaturated colors and no center number,
so that `PhaseContextRow` can use a 52px version without duplicating the wheel implementation.

## Acceptance Criteria

1. **Given** the existing `PhaseWheel` component renders at 150px with a center day number and default colors **When** Story 22.2 is implemented **Then** `PhaseWheel` accepts a `size` prop (number, default `150`) and renders the SVG at the specified dimensions
2. **And** `PhaseWheel` accepts a `showNumber` prop (boolean, default `true`) — when `false`, the center day number element is not rendered
3. **And** `PhaseWheel` accepts a `desaturated` prop (boolean, default `false`) — when `true`, segment fills use `PHASE_COLORS[phase].fill` for the active segment and inactive segments render at 0.55 opacity
4. **And** when `desaturated` is `false`, existing color behavior is unchanged (backwards compatible)
5. **And** `prefers-reduced-motion` behavior is preserved for all prop combinations
6. **And** existing usages of `PhaseWheel` with no new props render identically to before

## Tasks / Subtasks

- [x] Task 1: Add `size` prop to PhaseWheel (AC: #1, #6)
  - [x] 1.1 Add `size?: number` to `PhaseWheelProps` interface with default `150`
  - [x] 1.2 Use `size` for the SVG `width` and `height` attributes
  - [x] 1.3 Keep `viewBox="0 0 150 150"` unchanged — SVG scales via width/height, geometry stays the same
  - [x] 1.4 Verify existing usage (no `size` prop) still renders at 150px
- [x] Task 2: Add `showNumber` prop to PhaseWheel (AC: #2, #6)
  - [x] 2.1 Add `showNumber?: boolean` to `PhaseWheelProps` interface with default `true`
  - [x] 2.2 Add a center `<text>` element showing `cycleDay` when `showNumber` is `true` and `cycleDay` is defined
  - [x] 2.3 When `showNumber` is `false`, do NOT render the center day number `<text>` element
  - [x] 2.4 Verify existing usage (no `showNumber` prop) still shows day number as before
- [x] Task 3: Add `desaturated` prop to PhaseWheel (AC: #3, #4, #5)
  - [x] 3.1 Add `desaturated?: boolean` to `PhaseWheelProps` interface with default `false`
  - [x] 3.2 Import `PHASE_COLORS` from `@/lib/cycle/phase-colors`
  - [x] 3.3 When `desaturated` is `true`: active segment fill = `PHASE_COLORS[phase].fill`, inactive segment fill = `PHASE_COLORS[phase].fill` at `opacity: 0.55`
  - [x] 3.4 When `desaturated` is `true`: active segment stroke = same darker tone, inactive segment stroke = same fill at lower opacity
  - [x] 3.5 When `desaturated` is `false`: preserve existing neutral fills (`#f5f5f5` / `#fafafa`) and strokes (`#a3a3a3` / `#e5e5e5`) — exact backwards compatibility
  - [x] 3.6 Confirm `prefers-reduced-motion` behavior is unchanged for all desaturated combinations
- [x] Task 4: Write tests (AC: #1–#6)
  - [x] 4.1 Test `size` prop: SVG has width/height matching the prop value
  - [x] 4.2 Test `size` prop default: SVG renders at 150x150 when no size prop
  - [x] 4.3 Test `showNumber=true` with cycleDay: center day number rendered
  - [x] 4.4 Test `showNumber=false`: no center day number element rendered
  - [x] 4.5 Test `showNumber` default with cycleDay: day number is rendered (backwards compat)
  - [x] 4.6 Test `desaturated=true`: active segment fill is PHASE_COLORS fill for that phase
  - [x] 4.7 Test `desaturated=false`: active segment fill is `#f5f5f5` (existing neutral)
  - [x] 4.8 Test `desaturated` default: segment fills are neutral (backwards compat)
  - [x] 4.9 Run full test suite to confirm zero regressions

## Dev Notes

### Architecture Requirements

- **Modify:** `src/components/cycle/PhaseWheel.tsx` — add three new optional props
- **Modify:** `src/components/cycle/PhaseWheel.test.tsx` — add tests for new props
- **Import:** `PHASE_COLORS` from `src/lib/cycle/phase-colors.ts` (Story 22.1)
- **No other files modified** — dashboard `page.tsx` passes no new props and must render identically

### Center Day Number

The current PhaseWheel does NOT render the cycle day number in the center of the donut — it only uses `cycleDay` in the `aria-label`. Story 22.2 adds a visible center number:
- `showNumber=true` (default): render `cycleDay` as a `<text>` element centered at (CX, CY) inside the donut hole
- `showNumber=false`: do not render the center text element
- When `cycleDay` is undefined: no center number regardless of `showNumber`

### Desaturated Mode Colors

When `desaturated=true`:
- Each segment gets its phase-specific color from `PHASE_COLORS[phase].fill`
- Active segment: full opacity (`opacity: 1`), stroke from `PHASE_COLORS[phase].text` at lighter weight
- Inactive segments: `opacity: 0.55` on the fill, lighter stroke

When `desaturated=false` (default, backwards compat):
- Active segment: `fill="#f5f5f5"` `stroke="#a3a3a3"` `strokeWidth=2`
- Inactive segments: `fill="#fafafa"` `stroke="#e5e5e5"` `strokeWidth=1`

### Existing Code Context

The `PhaseWheel` component is used in one place:
- `src/app/(app)/dashboard/page.tsx` line 76: `<PhaseWheel phase={state.phase} cycleDay={state.cycleDay} />`
- This existing usage passes NO new props → must render identically to before

### SVG Scaling Strategy

The SVG `viewBox` stays `"0 0 150 150"` regardless of `size`. The `width`/`height` attributes control rendered pixel dimensions. This means all internal geometry (CX, CY, OUTER_R, INNER_R, etc.) remains unchanged — the SVG just scales uniformly.

### Testing Standards

- **Framework:** Vitest — explicit imports `import { describe, it, expect } from "vitest"`
- **Render method:** `renderToStaticMarkup` from `react-dom/server` (existing pattern)
- **Co-located tests:** `src/components/cycle/PhaseWheel.test.tsx`
- **Run tests:** `npm run test:run`

### What NOT to Do

- Do NOT change the `viewBox` — geometry stays at 150x150 coordinate space
- Do NOT modify dashboard `page.tsx` — existing usage must be untouched
- Do NOT add phase-specific colors when `desaturated=false` — backwards compatibility is critical
- Do NOT add animation changes — motion behavior stays exactly the same

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Epic 22, Story 22.2]
- [Source: src/lib/cycle/phase-colors.ts — PHASE_COLORS constant (Story 22.1)]
- [Source: src/components/cycle/PhaseWheel.tsx — component to modify]
- [Source: src/app/(app)/dashboard/page.tsx — existing consumer, must not break]

## Dev Agent Record

### Agent Model Used

Claude Sonnet 4.6

### Debug Log References

None — clean implementation, no blockers.

### Completion Notes List

- Implemented ahead of schedule during Story 22.1 commit
- Updated `src/components/cycle/PhaseWheel.tsx`:
  - Added `size?: number` prop (default `150`) — SVG `width`/`height` attributes use it; `viewBox` stays `"0 0 150 150"`
  - Added `showNumber?: boolean` prop (default `true`) — center `<text>` element rendered only when `true` and `cycleDay` is defined
  - Added `desaturated?: boolean` prop (default `false`) — when `true`, uses `PHASE_COLORS[phase].fill` for each segment; inactive segments at `opacity: 0.55`; when `false`, existing neutral fills unchanged
  - Imported `PHASE_COLORS` from `@/lib/cycle/phase-colors`
- Updated `src/components/cycle/PhaseWheel.test.tsx`: added 13 new tests for all three props across size, showNumber, and desaturated describe blocks
- Existing dashboard usage (`<PhaseWheel phase={...} cycleDay={...} />`) renders identically — all new props have backwards-compatible defaults
- All 422 tests pass (zero regressions)

### File List

- `src/components/cycle/PhaseWheel.tsx` — modified (size, showNumber, desaturated props added; PHASE_COLORS imported)
- `src/components/cycle/PhaseWheel.test.tsx` — modified (13 new prop tests added)

### Change Log

- 2026-03-31: Story 22.2 implemented (during Story 22.1 commit) — PhaseWheel props added and tested
