---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]
inputDocuments:
  - '_bmad-output/planning-artifacts/product-brief-whealth-app-2026-02-11.md'
  - '_bmad-output/planning-artifacts/prd.md'
  - '_bmad-output/planning-artifacts/epics.md'
  - '_bmad-output/planning-artifacts/architecture-whealth-app-2026-02-11.md'
date: 2026-03-28
author: JL
---

# UX Design Specification whealth-app

**Author:** JL
**Date:** 2026-03-28

---

<!-- UX design content will be appended sequentially through collaborative workflow steps -->

## Executive Summary

### Project Vision

whealth-app is a privacy-first web app that gives women one concrete diet + exercise action per week based on their menstrual cycle phase. The product is intentionally minimal: cycle phase in → one clear action out. No logging, no complex dashboards. The active development focus is a complete rewrite of the Apple Health PDF import pipeline — fixing parsing bugs, adding a full review/edit UI, and establishing `whealth-marked-days` as the single source of truth for period data.

### Target Users

**Primary — Cycle-aware women (Lena, 31):** Already tracks her period in Apple Health, believes in cycle-based habits, has limited time. Wants one actionable recommendation per week, not more logging. Uses iPhone Safari as her primary device. Imports 2 years of Apple Health history to get accurate phase calculation from day one.

**Secondary — New trackers (Mara, 27):** Less historical data, possibly sparse or messy Apple Health records. Needs editorial control — ability to review, edit, and delete rows before committing any import.

### Key Design Challenges

1. **Import table on mobile (375px):** Five-column review table (cycle start, period length, cycle length, cycle end, status) with inline editing and delete actions — all touch-friendly (44px targets) with no horizontal scroll.
2. **Visible trust in health data:** Users need to feel in control. "No silent overwrites" must be *tangible* — through clear status indicators, per-conflict popups, and full editorial control before any data is written.
3. **Feature discoverability:** Import, backup/restore, and history are currently buried in a drawer menu. For new users, import is the fastest path to accurate phase data — its discoverability directly affects activation quality.
4. **First-run vs returning flow clarity:** Onboarding and "Set your cycle" are the same flow with different labels — the UX must make this seamless without confusing returning users.
5. **Ongoing and edge-case data:** The review table must communicate "Ongoing" cycles and validation states in a human, actionable way — not technical error messages.

### Design Opportunities

1. **Import as onboarding superpower:** Surfacing Apple Health import prominently during onboarding improves the accuracy of the very first weekly action the user sees — turning a utility feature into a first-session win.
2. **Phase + action as unified hero:** The PhaseWheel is the prominent visual anchor for cycle position. The weekly recommendation should feel like a natural extension — "you're here → do this" — presented as one coherent moment alongside the wheel, not in a separate section below it.
3. **One-tap period start/end from dashboard:** Reducing friction for the most frequent tracking action (marking period start/end) by surfacing it directly on the dashboard instead of requiring navigation to the Cycle Tracking page.
4. **Phase education at the right moment:** Brief, contextual explanations of what each phase means — tied directly to the current recommendation — can deepen trust in the guidance without adding complexity.

## Core User Experience

### Defining Experience

The core experience is a weekly ritual: open app → immediately see current cycle phase via the PhaseWheel + one concrete action for the week. The entire product value is delivered in this single moment. Everything else — import, cycle tracking, history — exists to make this moment more accurate and trustworthy.

The second pillar is low-friction period tracking: marking period start and end should require minimal taps, ideally directly from the dashboard without navigating away.

### Platform Strategy

- **Primary platform:** Mobile web (iPhone Safari, 375px viewport, touch-based, single-handed)
- **Secondary:** Chrome mobile, desktop browsers
- **No native app in MVP** — no HealthKit live sync, no push notifications
- **Offline behavior:** Core phase display works from localStorage after first load — no spinner needed for phase/action content
- **No device-specific APIs** leveraged in MVP (camera, notifications out of scope)

### Effortless Interactions

- **Phase + action display:** Loads instantly from client-side data — no network call, no perceived loading for returning users
- **Weekly action:** One sentence, plain language, visible without any tap or scroll
- **Period marking:** One tap → confirm → done. "Today" is the default — no date-picker required for the common case
- **Import (no conflicts):** Upload → review table → one tap confirm → instant UI refresh. Zero friction on the happy path
- **Conflict resolution:** One popup per conflict, two buttons (Add / Cancel). Sequential, never batched

### Critical Success Moments

1. **First session:** Setup or import complete → user sees their phase + first weekly action → "this is exactly what I needed"
2. **First import:** PDF upload → 12 correctly parsed rows → one-tap confirm → calendar and phase update instantly → trust established
3. **Weekly return:** Open app → immediately see "Day 18 · Luteal" + this week's action. No navigation, under 3 seconds
4. **Period start marked:** User marks period → phase switches to Menstrual → new action appears → the loop closes visibly
5. **Make-or-break failure:** Parser produces wrong dates → user loses trust in recommendations permanently. Parser accuracy is existential

### Experience Principles

1. **Phase first, always** — Current phase + recommendation are the most prominent element every session. Everything else is secondary.
2. **One action, not options** — Never present multiple recommendations or ask the user to choose. One clear thing per week.
3. **Control before commitment** — No data is ever written without the user reviewing it first. The review table is non-negotiable before any import.
4. **Invisible complexity** — Year inference, conflict detection, derived value recalculation — all handled silently. The user sees clean, simple output.
5. **Speed is respect** — Phase display loads instantly. Import parses in under 1 second. Weekly check-ins take under 10 seconds total.

## Desired Emotional Response

### Primary Emotional Goals

- **Informed and ready** — The moment a user sees her phase + action, she feels equipped. Not excited, not overwhelmed — grounded. "I know what's going on with my body this week and I know what to do."
- **In control** — After import, she feels ownership over her data. She reviewed it, she approved it, nothing happened without her say.
- **Life is easier** — The long-term feeling that keeps her coming back. Not dramatic transformation, but quiet accumulation: this app makes it slightly easier to take care of myself each week. Routine comfort built on genuinely useful, cycle-specific guidance.
- **Calm and personal** — The overall emotional tone of the whole product. Not clinical, not gamified. Like a trusted, private journal that also gives good advice.

### Emotional Journey Mapping

| Moment | Desired Feeling |
|---|---|
| First open / onboarding | Welcomed, not overwhelmed |
| Setting up cycle data | Simple and quick — "that was easy" |
| First import | In control, trust established |
| Seeing phase + action | Informed and ready |
| Weekly return | Familiar comfort — like checking in with something that knows you |
| Something went wrong (bad parse, conflict) | Still in control — "I can fix this" |

### Micro-Emotions

- **Confidence** over confusion — the recommendation is clear, the phase is obvious
- **Trust** over skepticism — data accuracy (especially post-import) makes guidance believable
- **Calm** over anxiety — no guilt, no streaks, no "you missed a day"
- **Satisfaction** over delight — quietly, reliably useful rather than surprising or gamified

### Design Implications

| Emotion | UX Approach |
|---|---|
| Informed and ready | Phase + action visible immediately on open, no scrolling needed |
| In control | Review table before any import write; per-conflict popups; no silent actions |
| Calm and personal | Neutral color palette, minimal UI chrome, no badges or streaks |
| Life is easier | Reduce steps everywhere — one-tap period marking, instant post-import refresh |
| Trust | Parser accuracy is existential; status indicators in review table build confidence before commit |
| Still in control when something goes wrong | Human error messages, not technical ones; always offer a path forward |

### Emotional Design Principles

1. **No guilt, no pressure** — The app never implies the user is behind, missing data, or doing it wrong. Every state is neutral and forward-looking.
2. **Calm is the default** — Visual tone, copy tone, and interaction pace all reinforce a quiet, unhurried feeling.
3. **Control is visible** — Whenever data is involved (especially import), the user can see exactly what will happen before it happens.
4. **Useful over impressive** — No feature should exist to impress. Every element should make the user's week slightly easier.

## UX Pattern Analysis & Inspiration

### Inspiring Products Analysis

**Apple Health**
- Clean, neutral color palette — data feels considered but not cold
- Information hierarchy is clear: most important metric is large, supporting data is visually secondary
- Summary view shows what matters now without overwhelming with everything at once
- Data entry is frictionless — tapping to log takes seconds, defaults to today
- **Key lesson:** Visual restraint, clear hierarchy, data-first design that doesn't shout

**Flo**
- Short, plain-language phase descriptions — "You may feel more energetic this week"
- One-screen cycle view with current day highlighted as the visual anchor
- Concise advice cards that feel personal, not clinical
- **Key lesson:** Short, human-voice recommendations tied directly to phase; cycle visualization as the hero element

### Transferable UX Patterns

**Navigation Patterns:**
- Single primary screen with all core content visible at once — no tab-hopping to find the weekly action
- Secondary features (import, history, backup) tucked away and not competing with the main view

**Interaction Patterns:**
- Short recommendation cards — 1–2 sentences max, immediately readable without scrolling
- Large, clear current-phase indicator as the visual hero
- Tap-to-log defaulting to "today" — no date-picker friction for the most common case

**Visual Patterns:**
- Neutral backgrounds with one accent color for cycle/phase
- Important content at large scale — the phase and action are big; supporting context is small
- Generous whitespace — breathing room makes content feel calm, not cluttered

### Anti-Patterns to Avoid

- **Fertility-first framing** — Most cycle trackers lead with ovulation windows and fertility scores. whealth-app is not about fertility. Phase names and recommendations must never imply this.
- **Dashboard overload** — Multiple charts, statistics, trend lines. Users open the app for one thing; showing five metrics before they find it creates friction and cognitive load.
- **Streak mechanics and logging pressure** — "You haven't logged in 3 days," streak counters, completion percentages. These create anxiety, directly opposing the calm emotional tone.
- **Over-segmented navigation** — Flo has 5+ tabs. whealth-app should have as few distinct screens as possible.
- **Premium gates on core features** — Hiding the phase or weekly action behind paywalls destroys trust in an MVP.

### Design Inspiration Strategy

**Adopt:**
- Apple Health's visual restraint and neutral palette — already present in whealth-app, reinforce it consistently
- Flo's short, human-voice phase recommendations — one sentence, personal feel, no clinical language
- Apple Health's content hierarchy: one prominent visual/number, supporting context smaller beneath it

**Adapt:**
- Flo's cycle ring → whealth-app's PhaseWheel already fulfills this role; ensure it pairs visually with the weekly action as one unified element, not two separate sections
- Apple Health's "Summary" concept → dashboard shows only what matters today; all secondary features are one tap away in the drawer

**Avoid:**
- Any fertility language or framing in phase names, descriptions, or recommendations
- Analytics dashboards beyond the basic cycle insights already in the app
- Logging pressure, streaks, or guilt-inducing empty states
- Tab-heavy navigation patterns

## Design System Foundation

### Design System Choice

**Tailwind CSS + custom components** — continue and strengthen the existing foundation. No external component library introduced. All components remain handcrafted with consistent Tailwind utility patterns.

### Rationale for Selection

- Brownfield project — existing codebase is already Tailwind-based; switching would create churn with no user benefit
- Solo dev + AI context — Tailwind's utility-first approach is fast and readable without a framework abstraction layer
- Calm, minimal aesthetic — custom components give full control over the neutral, uncluttered visual tone
- No external dependency to version-manage or maintain

### Implementation Approach

- Add a `PHASE_COLORS` constants file defining the four phase color tokens — consumed by PhaseWheel, CycleTimeline, and any future phase-aware components
- No changes to existing button, input, modal, or drawer component styles
- Phase colors are additive: they layer on top of the existing neutral system for phase-specific UI only

### Color Token Strategy

**Base:** Neutral grays (neutral-50 through neutral-900) — unchanged

**Cycle accent:** rose-500 — period marking, today indicator, focus rings — unchanged

**Phase colors (new):**

| Phase | Color Direction | Tailwind Token |
|---|---|---|
| Menstrual | Warm rose | `rose-400` |
| Follicular | Soft green | `emerald-400` |
| Ovulatory | Warm yellow | `amber-400` |
| Luteal | Soft purple | `violet-400` |

Applied to: PhaseWheel segments, CycleTimeline phase pills, phase name labels. Muted pastel intensity — calm, not clinical.

**Semantic colors (unchanged):** Warning: amber-700 · Success: green-600 · Destructive: red-600

### Customization Strategy

- Neutral-first aesthetic: phase colors appear as accents within an otherwise gray/white interface
- Phase colors do not bleed into non-cycle UI (navigation, forms, settings)
- All phase colors validated against white and neutral-50 backgrounds for readability at small sizes

## Core User Experience

### Defining Experience

> **"See your cycle phase and know what to do this week."**

The defining interaction is a *reveal*, not a flow. Like a weather app, the user opens the app and the answer is already there — no steps required. The PhaseWheel shows where they are in their cycle; the weekly action tells them what that means for their body this week. Session complete in ~10 seconds.

### User Mental Model

Users think in lived experience terms: "I'm on my period / just finished / mid-cycle." They don't think in "Luteal Day 4." The app translates their cycle position into phase language and immediately pairs it with action — bridging their intuition to a concrete recommendation.

**What they expect:** Open → see something relevant to me right now → know what to do.

**Where competitors fail them:** Too many tabs, too much data to parse before finding the answer, fertility-focused framing that feels irrelevant.

### Success Criteria

- Phase + action visible above the fold on every screen open — no scroll required
- Phase name displayed as-is (e.g. "Luteal") — descriptor available on `?` tap for users who want context, not shown by default
- Action is one sentence — reads in under 5 seconds
- PhaseWheel animates to the correct position — user feels the phase is theirs, not generic
- Phase is accurate when period tracking is current — no blocking "update your data" warning on the main view

### Novel UX Patterns

**Mostly established, one novel element:**
- **Established:** Card-based action display, circular phase indicator, navigation drawer
- **Novel:** PhaseWheel as a persistent, animated phase indicator with phase-colored segments — users have no direct prior experience with this pattern; must be immediately legible without explanation

**Teaching the PhaseWheel without words:**
- Current phase segment rotates to the prominent top position
- Phase name labelled directly alongside the wheel
- Phase color (rose / emerald / amber / violet) makes each segment distinct at a glance
- No legend needed — phase name + color is self-explanatory

### Experience Mechanics

**Core loop — "Open app → see phase + action":**

| Step | Detail |
|---|---|
| Initiation | User opens app (returning, authenticated) |
| System | Derives current phase client-side from `whealth-marked-days` + cycle params — no network call |
| Display | PhaseWheel (animated, phase-colored) + phase name + day number + one-sentence weekly action |
| Feedback | Wheel position and phase color confirm "this is about me right now" |
| Completion | User reads the action. Done. ~10 seconds total. |

**Period marking loop:**

| Step | Detail |
|---|---|
| Initiation | "Start period" button visible on dashboard |
| Interaction | One tap → today marked as period day → phase switches to Menstrual |
| Feedback | PhaseWheel updates immediately, Menstrual action appears |
| Completion | Change reflected instantly — loop visibly closed |

## Visual Design Foundation

### Color System

**Backgrounds & surfaces:**
- Page background: `white` / `neutral-50`
- Card/section surfaces: `white` with `border border-neutral-200`
- Subtle backgrounds: `neutral-50`, `neutral-100`

**Text:**
- Primary: `neutral-900`
- Secondary: `neutral-600`
- Muted/helper: `neutral-400` / `neutral-500`

**Interactive:**
- Primary button: `bg-neutral-900 text-white hover:bg-neutral-800`
- Secondary button: `bg-white border-neutral-300 hover:bg-neutral-50`
- Focus ring: `ring-rose-400`

**Phase colors:**

| Phase | Token | Usage |
|---|---|---|
| Menstrual | `rose-400` | PhaseWheel segment, phase pill, phase label |
| Follicular | `emerald-400` | PhaseWheel segment, phase pill, phase label |
| Ovulatory | `amber-400` | PhaseWheel segment, phase pill, phase label |
| Luteal | `violet-400` | PhaseWheel segment, phase pill, phase label |

**Cycle / period:**
- Marked period days: `rose-500` filled circle
- Today indicator: `rose-500` outline circle

**Semantic:**
- Warning: `amber-700` · Success: `green-600` · Destructive: `red-600`

### Typography System

| Role | Tailwind Class | Usage |
|---|---|---|
| Page title | `text-2xl font-semibold` | Dashboard header |
| Section header | `text-lg font-semibold` | Modal titles, card headings |
| Subsection | `text-sm font-medium` | Labels, phase name |
| Body | `text-sm` | Descriptions, table content |
| Weekly action | `text-base` or `text-lg` (TBD at implementation) | Hero content — slightly larger than body to signal importance |
| Helper/meta | `text-xs text-neutral-500` | Supporting context, dates |

Font stack: Tailwind system default — neutral, readable, appropriate for calm personal product.

### Spacing & Layout Foundation

- **Base unit:** 4px (Tailwind default)
- **Component padding:** `p-4` standard, `p-5`/`p-6` for prominent cards
- **Section gaps:** `gap-4` to `gap-6` between major sections
- **Max widths:** `max-w-4xl` (app shell), `max-w-md` (modals/forms), `max-w-sm` (drawers)
- **Mobile horizontal padding:** `px-4`
- **Layout feel:** Airy — generous whitespace, content never cramped; single-column on mobile

### Accessibility Considerations

- Touch targets minimum 44px on all interactive elements (buttons, table edit fields, delete actions)
- Phase identity uses both color and text label — color is never the sole differentiator
- Semantic HTML throughout: `<table>` for review table, `<button>` for all interactive elements
- neutral-900 on white exceeds WCAG AA contrast without additional effort
- No specific WCAG compliance target for MVP

## Design Direction Decision

### Chosen Direction

**Direction D — Action Hero (revised)**

Phase context row: small PhaseWheel (desaturated -20% saturation, no center number) + phase name + day, right-aligned alongside the wheel. No phase chips — they duplicate wheel information. Weekly action card takes the full active phase fill color as its background, shifting color with each phase. Gray-800 text throughout (no saturated black). CTA and cycle insights below the action card.

### Design Rationale

- Action card as the dominant element reinforces the core product value: "open app → know what to do this week"
- Phase-colored action card creates a distinct per-phase identity without adding any UI chrome — the color shift itself communicates "this is different from last week"
- Removing chips eliminates redundancy: the wheel already encodes phase position visually
- Desaturated wheel colors (-20% saturation) and gray-800 text maintain the calm emotional tone — no saturated blacks or loud colors
- Small wheel with no number keeps cycle position readable at a glance without competing with the action

### Implementation Approach

- PhaseWheel SVG: 4 segments, desaturated phase fills, active segment full opacity, inactive at 0.55 opacity, hollow center (no number)
- Phase desaturated fills (HSL -20% saturation): Menstrual `#f2b3bc`, Follicular `#88d5ad`, Ovulatory `#f0ce6a`, Luteal `#b5a4ef`
- Action card: `background: PHASE_COLORS[currentPhase].fill` · `color: gray-800` · `rounded-2xl p-5`
- Phase context row: `flex items-center gap-3` — 52px wheel + phase name/day text block
- Replace all `neutral-900` / `#1a1a1a` text with `gray-800` / `text-gray-800`
- Reference mockup: `_bmad-output/planning-artifacts/ux-design-directions.html` Direction D panel

## User Journey Flows

### Journey 1 — First Session (New User)

```mermaid
flowchart TD
    A([Open app]) --> B{Authenticated?}
    B -- No --> C[Clerk sign-up / sign-in]
    C --> D[Auth success]
    B -- Yes --> E{Cycle data exists?}
    D --> E
    E -- No --> F[Onboarding screen]
    F --> G{Import Apple Health?}
    G -- Yes --> H[Import flow ↓ Journey 3]
    G -- No --> I[Manual cycle setup\nAvg length + last period start]
    H --> J[Phase calculated]
    I --> J
    J --> K[Dashboard: PhaseContextRow + ActionCard]
    K --> L[Action card shows current phase recommendation]
    L --> M([First session complete ~60 seconds])
```

Entry from onboarding: both import and manual setup converge on the same dashboard. No separate "setup complete" screen. Import skips manual setup entirely.

### Journey 2 — Weekly Dashboard Visit (Returning User)

```mermaid
flowchart TD
    A([Open app]) --> B{Session valid?}
    B -- Yes --> C[Dashboard loads]
    B -- No --> D[Clerk re-auth]
    D --> C
    C --> E[Phase derived client-side from whealth-marked-days]
    E --> F[PhaseContextRow renders: small wheel + phase name + day]
    F --> G[ActionCard renders: phase-colored bg + one-sentence recommendation]
    G --> H{Period status?}
    H -- Active --> I[PeriodCTAButton: 'End period']
    H -- Not active --> J[PeriodCTAButton: 'Start period']
    I --> K([User reads action. Session ~5–10 seconds])
    J --> K
```

No network call for phase display — instant render from local data. CTA state derived from same data source, no flicker.

### Journey 3 — Apple Health PDF Import

```mermaid
flowchart TD
    A([User taps 'Import Apple Health']) --> B[File picker opens]
    B --> C{Valid PDF?}
    C -- No --> D[Error: human-language message + forward path]
    D --> B
    C -- Yes --> E[Parser runs < 1 second]
    E --> F{Cycles found?}
    F -- None --> G[Error: No menstrual data found + export guide link]
    F -- Yes --> H[ImportReviewEdit table renders]
    H --> I{Conflicts with existing data?}
    I -- Yes --> J[Conflict popup: existing vs imported\nAdd / Cancel — one at a time]
    J --> K{More conflicts?}
    K -- Yes --> J
    K -- No --> L[Review table — all rows clean]
    I -- No --> L
    L --> M{User edits rows?}
    M -- Edit period length --> N[Inline number input · row updates]
    N --> L
    M -- Delete row --> O[Row removed]
    O --> L
    M -- Done --> P[Tap 'Confirm import']
    P --> Q[whealth-marked-days updated · cycle params recalculated]
    Q --> R[Dashboard refreshes: PhaseContextRow + ActionCard update]
    R --> S([Import complete. Trust established.])
```

Conflict popups are sequential — one at a time. Confirm is a single tap on the happy path. Cancel returns to drawer with nothing written.

### Journey 4 — Period Marking (Start / End)

```mermaid
flowchart TD
    A([Dashboard visible]) --> B{Period active?}
    B -- No --> C[PeriodCTAButton: 'Start period']
    B -- Yes --> D[PeriodCTAButton: 'End period']
    C --> E[Tap: today marked as day 1 · phase → Menstrual]
    D --> F[Tap: today marked as period end · cycle length calculated]
    E --> G[PhaseContextRow + ActionCard update immediately]
    F --> G
    G --> H([Loop visibly closed])
```

No date picker for common case — today is default. No confirmation modal — the UI update is the feedback.

### Journey Patterns

| Pattern | Rule |
|---|---|
| **Entry** | All journeys begin from or return to the dashboard — no deep navigation required |
| **Feedback** | Every data write triggers an immediate visible UI change (wheel + action card) — no toast-only feedback |
| **Error** | All errors are human-language, never technical, always offer a forward path |
| **Default-to-today** | Period start, end, and all date-sensitive actions default to today — no date picker for the common case |
| **No silent writes** | Nothing is written to `whealth-marked-days` without the user explicitly confirming |

## Component Strategy

### Existing Components (no changes needed)

| Component | Role |
|---|---|
| `PhaseWheel` | Animated SVG donut — needs new props (see modifications) |
| `CycleTimeline` | Phase pills — stays on Cycle Tracking page, removed from dashboard |
| `ImportReviewEdit` | Editable import review table — touch target audit needed |
| `DrawerAppleHealthImport` | Upload + parse + routes to review table |
| `DrawerBackupRestore` | JSON export/import |
| `AccountDrawer` + `HeaderAccount` | Navigation drawer — unchanged |
| `MonthGrid` | Calendar on Cycle Tracking page — unchanged |
| `CycleHistoryModal` | Cycle history table — unchanged |
| `PeriodEndedModal` | Period end confirmation — unchanged |
| `CycleParamsProvider` | Context provider — unchanged |

### New Custom Components

#### `PHASE_COLORS` constant
Single source of truth for all phase colors, consumed by `PhaseWheel`, `ActionCard`, `PhaseContextRow`, and `CycleTimeline`.

```ts
export const PHASE_COLORS = {
  menstrual:  { fill: '#f2b3bc', text: '#7f2d38', token: 'rose-400' },
  follicular: { fill: '#88d5ad', text: '#1a5c42', token: 'emerald-400' },
  ovulatory:  { fill: '#f0ce6a', text: '#78350f', token: 'amber-400' },
  luteal:     { fill: '#b5a4ef', text: '#4c3d8a', token: 'violet-400' },
} as const
```

#### `PhaseContextRow`
Compact dashboard phase indicator: 52px wheel (no number) + phase name + day + `?` button.

- **Anatomy:** `PhaseWheel size={52} showNumber={false} desaturated` · phase name (`text-base font-semibold text-gray-800`) · day number · `?` button
- **States:** One per phase — active segment full opacity, inactive at 0.55
- **`?` interaction:** Tap → popover with plain-language phase descriptor · tap outside to dismiss
- **Accessibility:** `aria-label="Current phase: Luteal, day 18"` · `?` button `aria-label="What is Luteal phase?"`

#### `ActionCard`
Hero element on the dashboard. Phase-colored background + weekly recommendation.

- **Anatomy:** Phase label ("This week" · uppercase · muted phase-dark color) · recommendation text (`text-lg text-gray-800`)
- **Background:** `PHASE_COLORS[phase].fill` — desaturated phase fill · `rounded-2xl p-5`
- **States:** 4 phase variants · loading skeleton
- **Content rule:** One sentence, 15–25 words, never truncated
- **Accessibility:** `role="region"` · `aria-label="Weekly recommendation"`

#### `PeriodCTAButton`
One-tap period marking from dashboard.

- **States:** "Start period" (default) · "End period" (when period active) · Loading (during write)
- **Interaction:** Tap → today marked → phase updates → button label switches
- **No confirmation modal** — wheel/card update is the feedback
- **Accessibility:** `aria-label="Start period today"` / `aria-label="End period today"`
- **Implementation:** Extracts period-marking logic from Cycle Tracking page into a shared hook

### Existing Components Needing Modification

**`PhaseWheel` — new props:**
- `size` (default `150`) — dashboard uses `52`
- `showNumber` (default `true`) — `PhaseContextRow` uses `false`
- `desaturated` (default `false`) — Direction D uses `true`, applies `PHASE_COLORS` desaturated fills

**`ImportReviewEdit` — touch target audit:**
- All inputs and delete buttons must meet 44px minimum touch target
- 5 columns must be readable on 375px without horizontal scroll

### Implementation Roadmap

**Phase 1 — Dashboard redesign (critical path):**
1. Add `PHASE_COLORS` constant
2. Add `size`, `showNumber`, `desaturated` props to `PhaseWheel`
3. Build `PhaseContextRow`
4. Build `ActionCard`
5. Build `PeriodCTAButton` (extract logic from Cycle Tracking)
6. Rewire dashboard layout to Direction D

**Phase 2 — Import UX polish:**
7. Audit `ImportReviewEdit` for 44px touch targets on 375px
8. Verify "Ongoing" row state is clear and editable

**Phase 3 — Phase education:**
9. Add `?` popover content to `PhaseContextRow` (plain-language phase descriptions)

## UX Consistency Patterns

### Button Hierarchy

| Level | Style | Usage |
|---|---|---|
| **Primary** | `bg-neutral-900 text-white rounded-xl py-3` → hover `bg-neutral-800` | One per screen — confirm import, complete setup |
| **Secondary** | `bg-white border border-neutral-300 rounded-xl py-3` → hover `bg-neutral-50` | Cancel, back actions |
| **Ghost / CTA** | `bg-neutral-50 border border-neutral-200 rounded-xl py-3 text-neutral-600` | `PeriodCTAButton` — present but not dominant |
| **Destructive** | `text-red-600 border border-red-200` | Delete row in import table, delete all data |

Rules:
- One primary button per screen/modal — never two competing primaries
- Destructive actions always secondary-styled with red text — never red background in primary position
- All buttons `min-h-[44px]` on mobile, full-width inside modals and drawers
- Loading state: disabled + subtle spinner, same dimensions (no layout shift)

### Feedback Patterns

| Situation | Pattern |
|---|---|
| **Data write success** (period marked, import confirmed) | Immediate UI change — PhaseWheel + ActionCard update. No toast needed. The loop closing *is* the feedback. |
| **Import parse error** | Inline message below file input, plain language, forward path |
| **Conflict detected** | Sequential popup modal — one at a time, never batched |
| **Validation error in table** | Red ring on the specific input (`ring-1 ring-red-300`) · no modal |
| **Empty state** (no cycles yet) | Neutral message + single CTA — "Import Apple Health" or "Set up your cycle" |
| **Loading** (phase data, params fetch) | Skeleton placeholder at same dimensions — no spinner overlays |

Rules:
- No toast for data writes — the visual state change confirms success
- No modal for validation — inline, at the point of error
- No full-screen loading — skeleton content only

### Form Patterns

| Situation | Pattern |
|---|---|
| **Number input** (period/cycle length) | `<input type="number">` · `w-12 text-center` · `ring-rose-400` on focus |
| **Default values** | All inputs pre-populated — never blank on first render |
| **Inline edit in table** | Click/tap cell → input in place, same row height — no row expansion |
| **Validation** | Client-side only, immediate on blur — red ring, no submit until valid |
| **Date inputs** | Avoided — all dates default to today. Corrections via Cycle Tracking calendar. |

### Navigation Patterns

| Pattern | Rule |
|---|---|
| **Primary navigation** | Account drawer (right slide-over) — Import, History, Backup, Delete, Sign out |
| **Back navigation** | `← Back` text button, top-left, inside modals and drawers |
| **Modal / drawer dismiss** | Escape key · overlay click · explicit Close/Cancel button |
| **No bottom tab bar** | All secondary features live in the account drawer |
| **Focus management** | All modals/drawers trap focus on open, return focus to trigger element on close |

### Empty States & Loading

| State | Pattern |
|---|---|
| **No cycle data** | Centered message + primary CTA to set up or import |
| **Import table empty** | "No cycles to import" + disabled Confirm button |
| **Cycle history empty** | Neutral message — no guilt |
| **Phase loading skeleton** | Skeleton `PhaseContextRow` + skeleton `ActionCard` at same dimensions |
| **Params fetch error** | Inline message + Retry button — no full-page error |

### Overlay & Modal Patterns

| Situation | Pattern |
|---|---|
| **Conflict resolution** | Small centered modal · two buttons (Add / Cancel) · one at a time |
| **Period ended?** | Small centered modal |
| **Cycle history** | Full-height modal with depth filter |
| **Account actions** | Right-side slide-over drawer |
| **`?` phase info** | Small popover anchored to `?` button — not a modal |

Rules:
- Body scroll locked while any modal/drawer is open
- Overlays: `bg-black/40` backdrop
- All overlays dismissible via Escape + outside click
- Focus trap active for all modals and drawers

## Responsive Design & Accessibility

### Responsive Strategy

**Mobile (375px) — primary, designed first:**
- Single-column layout throughout
- `PhaseContextRow` + `ActionCard` visible above the fold without scroll
- `PeriodCTAButton` + cycle insights below — one short scroll
- `ImportReviewEdit`: 5 columns fit 375px with compact cell padding (`px-2 py-3`) and short labels
- Drawer width: full-width on mobile

**Tablet (768px+):**
- Dashboard max-width `max-w-sm` centered — no multi-column layout
- `ImportReviewEdit` table padding relaxed
- Drawer width: `max-w-sm` fixed

**Desktop (1024px+):**
- App shell max-width `max-w-4xl` centered
- Dashboard card max-width `max-w-md` centered — no stretching on wide screens
- No desktop-specific features in MVP — hover states on buttons only

### Breakpoint Strategy

Mobile-first — base styles target 375px, upward breakpoints add breathing room only.

| Breakpoint | Tailwind prefix | Key change |
|---|---|---|
| Default | — | 375px single-column, full-width |
| `sm:` 640px | `sm:` | Modals/drawers get `max-w-sm` cap |
| `md:` 768px | `md:` | Table padding relaxed, dashboard card centered |
| `lg:` 1024px | `lg:` | App shell `max-w-4xl` centered |

No custom breakpoints needed — Tailwind defaults are sufficient.

### Accessibility Strategy

Target: WCAG 2.1 Level AA for core flows (dashboard, period marking, import). No formal audit for MVP.

| Requirement | Implementation |
|---|---|
| Color contrast 4.5:1 | `gray-800` on `white` exceeds AA · phase fill text colors validated at implementation |
| Touch targets 44px min | All buttons `min-h-[44px]` · `?` button padded to 44px tap area |
| Keyboard navigation | All elements are `<button>` or `<input>` — native keyboard support, tab order follows visual order |
| Screen reader | `aria-label` on `PhaseContextRow`, `ActionCard`, `?` button, `PeriodCTAButton` · `role="region"` on recommendation · `<table>` with `<th scope>` |
| Focus indicators | `ring-rose-400 ring-2` on all interactive elements |
| Reduced motion | `PhaseWheel` already respects `prefers-reduced-motion` — maintain in new components |
| Color not sole differentiator | Phase always uses color + text label — never color alone |
| Error identification | All errors have text descriptions — no icon-only errors |

### Testing Strategy

**Responsive:** iPhone 375px Safari (physical), Chrome DevTools 375/768/1024px. `ImportReviewEdit` at 375px specifically — most complex layout.

**Accessibility:** axe DevTools automated scan (dashboard + import flow) · VoiceOver on iOS for `PhaseContextRow` and conflict modal · keyboard-only navigation through all dashboard flows.

**Not required for MVP:** Formal WCAG audit, NVDA/JAWS, color blindness simulation (text labels serve as fallback).

### Implementation Guidelines

**Responsive:**
- All layout via Tailwind responsive prefixes — no custom CSS media queries
- `w-full` mobile → `max-w-*` + `mx-auto` for larger screens
- `ImportReviewEdit`: `text-xs px-2` at default, relax at `md:`
- No fixed pixel widths on layout elements

**Accessibility:**
- `<button>` for all interactive elements — never `<div onClick>`
- `<table>` with `<thead>` + `<th scope="col">` in `ImportReviewEdit`
- `aria-live="polite"` on `ActionCard` — announces change when phase updates
- All modals: `role="dialog"` + `aria-modal="true"` + `aria-labelledby` pointing to title
- Focus trap maintained in all new components (pattern already established in existing drawers/modals)
