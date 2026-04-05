# Story 23.2: ActionCard Component

Status: done

## Story

As a user,
I want to see a clear weekly recommendation immediately below my phase indicator,
so that I know what to do this week without scrolling or tapping.

## Acceptance Criteria

1. **Given** the current phase is known **When** `ActionCard` renders **Then** the card background is set to `PHASE_COLORS[currentPhase].fill` (e.g. `#b5a4ef` for Luteal)
2. **And** a label "This week" renders in `text-xs font-medium uppercase tracking-wide` using the phase's paired dark text color from `PHASE_COLORS`
3. **And** the weekly recommendation renders in `text-lg text-gray-800 leading-relaxed` — one sentence, never truncated
4. **And** the card uses `rounded-2xl p-5` styling
5. **And** `ActionCard` has `role="region"` and `aria-label="Weekly recommendation"`
6. **And** `ActionCard` has `aria-live="polite"` so screen readers announce changes when the phase updates

## Tasks / Subtasks

- [x] Task 1: Create `ActionCard` component (AC: #1–#6)
  - [x] 1.1 Create `src/components/cycle/ActionCard.tsx`
  - [x] 1.2 Accept props: `phase: CyclePhase`, `action: string`
  - [x] 1.3 Set card background to `PHASE_COLORS[phase].fill` via inline style
  - [x] 1.4 Render "This week" label in `text-xs font-medium uppercase tracking-wide` with `PHASE_COLORS[phase].text` color
  - [x] 1.5 Render action text in `text-lg text-gray-800 leading-relaxed`
  - [x] 1.6 Apply `rounded-2xl p-5` styling
  - [x] 1.7 Set `role="region"` and `aria-label="Weekly recommendation"` and `aria-live="polite"`
- [x] Task 2: Write ActionCard tests (AC: #1–#6)
  - [x] 2.1 Create `src/components/cycle/ActionCard.test.tsx`
  - [x] 2.2 Test card background contains PHASE_COLORS fill for given phase
  - [x] 2.3 Test "This week" label present with correct text color
  - [x] 2.4 Test action text rendered
  - [x] 2.5 Test role="region", aria-label, aria-live attributes
  - [x] 2.6 Test renders for all 4 phases without error
- [x] Task 3: Integrate into dashboard (AC: #1–#6)
  - [x] 3.1 Import `ActionCard` in dashboard page
  - [x] 3.2 Replace existing "This week" section with `ActionCard`
  - [x] 3.3 Pass `phase={state.phase}` and `action={action}` props
- [x] Task 4: Update dashboard tests
  - [x] 4.1 Update dashboard tests for ActionCard integration
  - [x] 4.2 Run full test suite to confirm zero regressions

## Dev Notes

### Architecture Requirements

- **New file:** `src/components/cycle/ActionCard.tsx`
- **New test file:** `src/components/cycle/ActionCard.test.tsx`
- **Modify:** `src/app/(app)/dashboard/page.tsx` — replace "This week" section with ActionCard
- **Modify:** `src/app/(app)/dashboard/page.test.tsx` — update tests

### Component Design

```tsx
interface ActionCardProps {
  phase: CyclePhase;
  action: string;
}
```

Background color uses inline style `backgroundColor: PHASE_COLORS[phase].fill` since hex values are dynamic and can't be Tailwind classes. The "This week" label color uses inline style `color: PHASE_COLORS[phase].text`.

### Existing Code to Reuse

| What | File |
|---|---|
| `PHASE_COLORS` | `src/lib/cycle/phase-colors.ts` |
| `getWeeklyAction` | `src/lib/cycle/actions.ts` |
| `CyclePhase` | `src/lib/cycle/types.ts` |

### What NOT to Do

- Do NOT truncate the action text — it's always one sentence
- Do NOT add click handlers or interactivity — this is a display-only card
- Do NOT add PeriodCTAButton — that's Story 23.3

## Dev Agent Record

### Agent Model Used

Claude Opus 4.6

### Debug Log References

None — clean implementation, no blockers.

### Completion Notes List

- Created `src/components/cycle/ActionCard.tsx`:
  - Accepts `phase: CyclePhase` and `action: string` props
  - Card background via inline style `backgroundColor: PHASE_COLORS[phase].fill`
  - "This week" label in `text-xs font-medium uppercase tracking-wide` with inline `color: PHASE_COLORS[phase].text`
  - Action text in `text-lg text-gray-800 leading-relaxed`
  - `rounded-2xl p-5` styling
  - `role="region"`, `aria-label="Weekly recommendation"`, `aria-live="polite"`
- Created `src/components/cycle/ActionCard.test.tsx` with 7 tests covering: phase-specific background colors, "This week" label with text color, action text rendering, ARIA attributes, all-phase rendering
- Updated `src/app/(app)/dashboard/page.tsx`: replaced old bordered white "This week" section with `ActionCard` component
- Updated `src/app/(app)/dashboard/page.test.tsx`: added ActionCard-specific assertions (aria-label, aria-live, phase fill color)
- All 439 tests pass across 45 test files (zero regressions)

### File List

- `src/components/cycle/ActionCard.tsx` — new (ActionCard component)
- `src/components/cycle/ActionCard.test.tsx` — new (7 tests)
- `src/app/(app)/dashboard/page.tsx` — modified (replaced "This week" section with ActionCard)
- `src/app/(app)/dashboard/page.test.tsx` — modified (updated for ActionCard integration)

### Change Log

- 2026-04-05: Story 23.2 implemented — created ActionCard, integrated into dashboard, updated tests
