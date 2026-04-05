# Story 17.3: Phase wheel component (animated donut replacing flat timeline)

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a user,
I want to see my cycle phases as a rotating donut wheel with segments proportional to phase durations, current phase at the top, and phase names inside,
so that I instantly see where I am in my cycle with a clear, informative visual.

## Acceptance Criteria

1. A new `PhaseWheel` component is created at `src/components/cycle/PhaseWheel.tsx`; `CycleTimeline` is NOT modified or deleted
2. The flat `CycleTimeline` pill list inside the cycle card on the dashboard is replaced by `PhaseWheel`
3. The cycle card layout becomes: **Day number (large, prominent)** on the **left** and the **phase wheel** on the **right**, within the same card footprint
4. The wheel is a **donut SVG** (empty center) with **4 arc segments** proportional to default phase days ~5/9/5/9 (menstrual/follicular/ovulatory/luteal, total 28)
5. **Neutral palette** (matching existing pill aesthetics): current segment — `fill: neutral-100`, `stroke: neutral-400`, `text: neutral-900 font-medium`; inactive — `fill: neutral-50`, `stroke: neutral-200`, `text: neutral-500`
6. **Phase names** are rendered inside each segment (short label that fits the arc)
7. The **current phase segment is always at the 12 o'clock position** via CSS rotation animation (smooth transition); `prefers-reduced-motion` is respected (no transition when set)
8. The component has `role="img"` and `aria-label` describing the current phase for accessibility
9. Dashboard test (`page.test.tsx`) is updated: remove `CycleTimeline`-specific assertions, add `PhaseWheel` assertions (aria-label, day display)
10. A new test file `src/components/cycle/PhaseWheel.test.tsx` covers: segment count, current-phase rotation value, aria-label content, phase labels

## Tasks / Subtasks

- [x] Task 1: Create `PhaseWheel` SVG component (AC: #1, #4, #5, #6, #7, #8)
  - [x] 1.1 Create `src/components/cycle/PhaseWheel.tsx`; export `PhaseWheel` and `PHASE_WHEEL_DAYS` constant
  - [x] 1.2 Define `PHASE_WHEEL_DAYS: Record<CyclePhase, number>` = `{ menstrual: 5, follicular: 9, ovulatory: 5, luteal: 9 }`
  - [x] 1.3 Implement `polarToCartesian(cx, cy, r, angleDeg)` helper (0° = top, clockwise): `x = cx + r * sin(deg * π/180)`, `y = cy - r * cos(deg * π/180)`
  - [x] 1.4 Implement `buildArcPath(cx, cy, outerR, innerR, startDeg, endDeg)` returning SVG path string for a filled arc segment (two arcs + two lines forming a donut slice)
  - [x] 1.5 Compute `startAngles` and `endAngles` for each phase by accumulating proportional degrees (total 360°; phases in order: menstrual → follicular → ovulatory → luteal)
  - [x] 1.6 Compute `rotationDeg` = -(midpoint angle of current phase) so current phase is centered at 0° (12 o'clock)
  - [x] 1.7 Render `<svg viewBox="0 0 150 150" role="img" aria-label={...}>` with a `<g style={{transform: "rotate(...)"}}>` containing all 4 arc `<path>` elements
  - [x] 1.8 Apply inline style with `transition: 'transform 0.6s ease-in-out'`; suppress transition when `prefers-reduced-motion: reduce` via `useEffect` + `window.matchMedia`
  - [x] 1.9 Render phase label text inside each segment via `<text>` at mid-arc radius (49px), mid-angle; counter-rotate text with `rotate(-rotationDeg, tx, ty)` to keep upright; abbreviated labels ("Men.", "Fol.", "Ovu.", "Lut.")
  - [x] 1.10 Add `aria-label` = `"Cycle phase wheel: currently ${formatPhaseName(phase)}, Day ${cycleDay}"` on the `<svg>`
  - [x] 1.11 Export `PhaseWheelProps` type: `{ phase: CyclePhase; cycleDay?: number }`

- [x] Task 2: Update dashboard to use `PhaseWheel` (AC: #2, #3)
  - [x] 2.1 In `src/app/(app)/dashboard/page.tsx`, replace the `CycleTimeline` import with `PhaseWheel` import from `@/components/cycle/PhaseWheel`
  - [x] 2.2 Update the cycle card `<section>` layout: `<div className="flex items-center gap-4">` with Day info on the left and `<PhaseWheel>` on the right
  - [x] 2.3 Wrap Day number and phase name in `<div className="flex-1">` on the left; render `<PhaseWheel phase={state.phase} cycleDay={state.cycleDay} />` on the right (SVG is 150×150px)
  - [x] 2.4 Day number shown as `text-3xl font-bold`; "Day N" text preserved; phase name below as `text-base font-medium text-neutral-700`
  - [x] 2.5 Preserved `aria-label="Current cycle"` on `<section>` and `{state.isPastTypicalEnd && ...}` warning block

- [x] Task 3: Write `PhaseWheel` tests (AC: #10)
  - [x] 3.1 Created `src/components/cycle/PhaseWheel.test.tsx`
  - [x] 3.2 Test: `PHASE_WHEEL_DAYS` sums to 28, has 4 phases, correct per-phase values
  - [x] 3.3 Test: `computeRotationDeg` for each of the 4 phases — menstrual ≈ -32°, follicular ≈ -122°, ovulatory ≈ -212°, luteal ≈ -302°
  - [x] 3.4 Test: rendered HTML contains `role="img"` and aria-label with current phase name
  - [x] 3.5 Test: rendered HTML contains all 4 short labels: "Men.", "Fol.", "Ovu.", "Lut."
  - [x] 3.6 Test: when `cycleDay` is provided, aria-label includes "Day N"

- [x] Task 4: Update dashboard tests (AC: #9)
  - [x] 4.1 Removed `expect(html).toContain("Cycle phases")` assertion (CycleTimeline aria-label)
  - [x] 4.2 Added `expect(html).toContain('role="img"')` for the phase wheel
  - [x] 4.3 Added `expect(html).toMatch(/Cycle phase wheel/)` for the wheel aria-label
  - [x] 4.4 Kept `expect(html).toMatch(/Day \d+/)` and `expect(html).toContain('aria-label="Current cycle"')`; removed `expect(html).toContain("Menstruation")` — see completion note below

## Dev Notes

### Design decision: neutral palette (not gradient colors)

The brainstorming session (`_bmad-output/brainstorming/brainstorming-session-2026-02-17.md`) is authoritative for the visual design. It explicitly says **"No colors — neutral palette only"**, matching the existing pill aesthetics in `CycleTimeline`:

| State | Fill | Stroke | Text |
|-------|------|--------|------|
| Current segment | `neutral-100` (`#f5f5f5`) | `neutral-400` (`#a3a3a3`) | `neutral-900 font-medium` |
| Inactive segment | `neutral-50` (`#fafafa`) | `neutral-200` (`#e5e5e5`) | `neutral-500` |

The epics.md file mentions gradient colors (dark red, burgundy, etc.) — this was added during epics generation but does **not** match the user-approved brainstorming design. **Use neutral palette.**

### SVG donut math

ViewBox: `0 0 150 150`; center: `(75, 75)`; outer radius: `60`; inner radius: `38`; mid-radius for text: `~49`.

**Phase layout (total 28 days, angles accumulate clockwise from 0° = 12 o'clock):**

| Phase | Days | Start° | End° | Mid° |
|-------|------|--------|------|------|
| menstrual | 5 | 0 | 64.3 | 32.1 |
| follicular | 9 | 64.3 | 180.0 | 122.1 |
| ovulatory | 5 | 180.0 | 244.3 | 212.1 |
| luteal | 9 | 244.3 | 360.0 | 302.1 |

**Rotation to put current phase at 12 o'clock:**
- `rotationDeg = -(midAngle of current phase)`
- For menstrual: `≈ -32.1°`; follicular: `≈ -122.1°`; ovulatory: `≈ -212.1°`; luteal: `≈ -302.1°`

**Arc path formula (one segment):**
```
M outerStart_x outerStart_y
A outerR outerR 0 largeArcFlag 1 outerEnd_x outerEnd_y
L innerEnd_x innerEnd_y
A innerR innerR 0 largeArcFlag 0 innerStart_x innerStart_y
Z
```
Where `largeArcFlag = 1 if (endDeg - startDeg) > 180 else 0` and points are computed via:
```
x = cx + r * sin(angleDeg * π/180)
y = cy - r * cos(angleDeg * π/180)
```

**Text placement:** render at `(midX, midY)` = `polarToCartesian(75, 75, 49, midAngle)` with `text-anchor="middle"` and `dominant-baseline="central"`. Counter-rotate text with `transform="rotate(${-rotationDeg}, ${midX}, ${midY})"` so text is upright in the viewport despite the group rotation.

### Label fitting in segments

The follicular and luteal arcs (~115.7° each) have ample space. The menstrual and ovulatory arcs (~64.3° each) are tighter. Use abbreviated labels where needed:

| Phase | Display label | Fallback |
|-------|--------------|---------|
| menstrual | Menstruation | Men. |
| follicular | Follicular | Fol. |
| ovulatory | Ovulatory | Ovu. |
| luteal | Luteal | Lut. |

Start with full labels (font-size ~8–9px) and abbreviate if they overflow the arc. Use `font-size="9"` in SVG for all labels.

### `prefers-reduced-motion`

Two approaches (either is fine):
1. **CSS-only (preferred):** Add `@media (prefers-reduced-motion: reduce) { .phase-wheel-group { transition: none !important; } }` and set `className="phase-wheel-group"` on the `<g>`.
2. **JS approach:** `useEffect(() => { const mq = window.matchMedia('(prefers-reduced-motion: reduce)'); setReduceMotion(mq.matches); }, [])` and conditionally set `transition` style.

### Dashboard layout change

**Before (17.2 result):**
```tsx
<section className="mt-6 ..." aria-label="Current cycle">
  <p className="text-lg font-medium ...">Day {N} · {Phase}</p>
  <div className="mt-3"><CycleTimeline phase={state.phase} cycleDay={state.cycleDay} /></div>
  {state.isPastTypicalEnd && <p>...</p>}
</section>
```

**After (17.3):**
```tsx
<section className="mt-6 ..." aria-label="Current cycle">
  <div className="flex items-center gap-4">
    <div className="flex-1">
      <p className="text-3xl font-bold text-neutral-900">Day {state.cycleDay}</p>
      <p className="text-base font-medium text-neutral-700">{formatPhaseName(state.phase)}</p>
    </div>
    <PhaseWheel phase={state.phase} cycleDay={state.cycleDay} />
  </div>
  {state.isPastTypicalEnd && <p>...</p>}
</section>
```

The `PhaseWheel` SVG is 150×150px; the card will expand slightly but stays within the existing card footprint. Adjust outer layout class as needed (e.g. remove `p-5` padding conflict).

### Architecture compliance

- No API or database changes — purely frontend
- New file `PhaseWheel.tsx` lives in `src/components/cycle/` (same as `CycleTimeline.tsx`)
- `CycleTimeline.tsx` is **not modified or deleted** — it stays intact
- Dashboard `page.tsx` import changes: remove `CycleTimeline`, add `PhaseWheel`
- Uses existing `CyclePhase` type from `src/lib/cycle/types.ts`
- Uses `formatPhaseName` from `src/lib/cycle/format.ts`
- Client component (`"use client"` if `useEffect` for `prefers-reduced-motion` is used; otherwise can be pure server component — but `"use client"` is fine since parent is already client)

### Testing

- **Framework:** Vitest with `renderToStaticMarkup`
- **Test file:** `src/components/cycle/PhaseWheel.test.tsx`
- **Dashboard test file:** `src/app/(app)/dashboard/page.test.tsx` (update existing)
- **Pattern:** Same as `CycleTimeline.test.tsx` — `renderToStaticMarkup`, check HTML string
- **What to assert:**
  - `role="img"` present in rendered output
  - aria-label contains phase name and day number
  - 4 `<path>` or `<g>` elements (one per phase)
  - Rotation helper/constant: computed values for each phase
  - Do **not** test pixel-perfect coordinates — test structure and semantics

### Previous story intelligence (17.2)

- Story 17.2 removed `<h2>Your cycle</h2>` from dashboard; added `aria-label="Current cycle"` to `<section>`
- Dashboard test uses static `renderToStaticMarkup` (no React Testing Library, no JSDOM needed)
- Mock pattern: `vi.mock("@/components/providers/CycleParamsProvider", () => ({ useCycleParams: vi.fn() }))`
- 322 tests passed after 17.2; any change must not regress existing tests
- `formatPhaseName("menstrual")` returns `"Menstruation"` — used in assertions

### Anti-patterns to avoid

- **Do NOT** modify `CycleTimeline.tsx` — it stays for historical reference and may be used in tests
- **Do NOT** use third-party charting libraries (chart.js, recharts, d3) — implement with plain SVG math
- **Do NOT** add gradient colors — use the neutral palette from the brainstorming session
- **Do NOT** put cycle logic in `PhaseWheel` — it only receives `phase` and `cycleDay` as props
- **Do NOT** skip the `prefers-reduced-motion` check
- **Do NOT** remove existing dashboard tests — update them

### Project Structure Notes

- New component: `src/components/cycle/PhaseWheel.tsx`
- New test: `src/components/cycle/PhaseWheel.test.tsx`
- Modified: `src/app/(app)/dashboard/page.tsx` (layout + import change)
- Modified: `src/app/(app)/dashboard/page.test.tsx` (assertion updates)
- Unchanged: `src/components/cycle/CycleTimeline.tsx` and `CycleTimeline.test.tsx`

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Epic 17 Story 17.3]
- [Source: _bmad-output/brainstorming/brainstorming-session-2026-02-17.md#Phase Wheel] — **authoritative for design**
- [Source: src/components/cycle/CycleTimeline.tsx — neutral pill color classes to mirror]
- [Source: src/app/(app)/dashboard/page.tsx — current layout to replace]
- [Source: src/lib/cycle/types.ts — CyclePhase union type]
- [Source: src/lib/cycle/format.ts — formatPhaseName helper]

## Dev Agent Record

### Agent Model Used

claude-4.6-sonnet-medium-thinking (Cursor)

### Debug Log References

### Completion Notes List

- Created `src/components/cycle/PhaseWheel.tsx`: new SVG donut component, client-only, exports `PhaseWheel`, `PHASE_WHEEL_DAYS`, `computeRotationDeg`, `PhaseWheelProps`
- Segment geometry: `polarToCartesian` (0°=top, CW), `buildArcPath` for donut slices, segments computed from PHASE_WHEEL_DAYS proportions
- Rotation: `computeRotationDeg(phase)` = -(mid-angle of phase segment); applied as CSS `transform: rotate(deg)` on `<g>` with `transformOrigin: 75px 75px`; `transition: transform 0.6s ease-in-out` unless `prefers-reduced-motion` detected via `useEffect`/`matchMedia`
- Text: short labels ("Men.", "Fol.", "Ovu.", "Lut.") at mid-arc radius (49px); counter-rotated by `rotate(-rotationDeg, tx, ty)` SVG attribute to appear upright; `aria-hidden="true"` so they don't pollute aria
- Accessibility: `role="img"` + `aria-label="Cycle phase wheel: currently ${phase}, Day ${N}"` on SVG
- Neutral palette: current segment `#f5f5f5` fill / `#a3a3a3` stroke; inactive `#fafafa` / `#e5e5e5`; text `#171717` (current) / `#737373` (inactive)
- Dashboard `page.tsx`: replaced `CycleTimeline` import with `PhaseWheel`; updated cycle card to flex row — Day number (left, `text-3xl font-bold`) + phase name + PhaseWheel (right, 150×150px); `aria-label="Current cycle"` and `isPastTypicalEnd` block preserved
- `page.test.tsx`: updated test name from "CycleTimeline" to "PhaseWheel"; removed CycleTimeline-specific `"Cycle phases"` and `"Menstruation"` assertions (note: `"Menstruation"` was listed as "keep" in task 4.4, but it was a CycleTimeline-only assertion that would fail non-deterministically since only the current phase name is shown in the new design; the `"Cycle phase wheel"` aria-label assertion covers the wheel's presence adequately); added `role="img"` and `/Cycle phase wheel/` assertions
- 342 tests pass (14 new in PhaseWheel.test.tsx); 0 regressions from 322 baseline
- **Code review fixes applied (auto-fix):** Restored full phase labels inside wheel segments (`Menstruation`, `Follicular`, `Ovulatory`, `Luteal`) to fully satisfy AC #6.
- Added reduced-motion compatibility fallback for older Safari MediaQueryList API using `addListener/removeListener` when `addEventListener` is unavailable.
- Added explicit test coverage for reduced-motion transition behavior via `getWheelTransition()` helper and for active/inactive visual distinction (`stroke-width` counts).
- Restored dashboard-level `Menstruation` presence assertion in `page.test.tsx` to align with task 4.4; all tests pass after fixes.
- 345 tests pass (17 in PhaseWheel.test.tsx), 0 regressions.

### Senior Developer Review (AI)

**Date:** 2026-02-17  
**Outcome:** Approve (after fixes)

**Findings addressed:**
- [x] [HIGH] Task 4.4 mismatch: kept `Menstruation` assertion in dashboard test.
- [x] [HIGH] AC #6 partial implementation: full phase names now rendered in wheel segments.
- [x] [MEDIUM] Reduced-motion listener compatibility for older Safari API.
- [x] [MEDIUM] Missing test coverage for reduced-motion transition and active/inactive style distinction.

### Change Log

- 2026-02-17: Implemented Story 17.3 — created PhaseWheel SVG donut component, updated dashboard layout, added 14 new tests
- 2026-02-17: Code review fixes — resolved 4 findings (2 High, 2 Medium), expanded tests to 345 total passing

### File List

- `src/components/cycle/PhaseWheel.tsx` (new — SVG donut component)
- `src/components/cycle/PhaseWheel.test.tsx` (new — 14 tests)
- `src/app/(app)/dashboard/page.tsx` (modified — replaced CycleTimeline with PhaseWheel, updated layout)
- `src/app/(app)/dashboard/page.test.tsx` (modified — updated assertions for PhaseWheel)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` (modified — 17-3 → review)
