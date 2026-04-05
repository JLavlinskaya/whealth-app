---
stepsCompleted: [1, 2]
inputDocuments: []
session_topic: 'Analyze whealth-app progress and brainstorm new edits: add Period Length and improve dashboard view'
session_goals: 'User shares all desired edits; together we build the full picture, then refine and plan'
selected_approach: 'progressive-flow'
techniques_used: []
ideas_generated: []
context_file: ''
---

# Brainstorming Session Results

**Facilitator:** JL
**Date:** 2026-02-11

## Session Overview

**Topic:** Analyze whealth-app progress and brainstorm new edits: add Period Length and improve dashboard view.

**Goals:** Generate ideas for (1) adding period length (bleed length in days) across app/database/API, (2) editing and improving the dashboard view.

### Context Guidance

**What’s already built (from sprint-status and codebase):**
- **Epic 1–4 done:** Auth (Clerk), protected routes, app layout; cycle API + DB (last_period_start, cycle_length, optional luteal_length); onboarding (last period + cycle length); cycle params loaded on app load; client-side phase logic (menstrual 1–5, follicular 6–13, ovulatory 14–16, luteal 17–cycleLength); phase-based weekly action; dashboard with cycle view + one action + cycle insights + Apple Health import.
- **No period length today:** Phase logic assumes menstrual = days 1–5 (fixed). DB has no `period_length`; onboarding doesn’t collect it.
- **Dashboard today:** Four sections — “Your cycle” (day + phase + past-typical-end note), “This week” (one action), “Cycle insights” (typical cycle length, imported stats, next expected period), “Import from Apple Health.”

### Session Setup

User requested: analyze what we did and brainstorm new edits; specifically add PERIOD LENGTH and edit dashboard view. Session parameters captured; ready for technique selection.

## Technique Selection

**Approach:** Progressive Technique Flow (adapted)
**User’s twist:** "I'm going to share all edits I want to add and we will create full picture together."

**Progressive flow (adapted):**
1. **Gathering** — User shares all desired edits (their full list).
2. **Full picture** — We cluster and map everything into one coherent picture.
3. **Refinement** — We develop and prioritize; fill gaps if needed.
4. **Action planning** — Concrete next steps and implementation order.

**Current step:** Awaiting user’s list of all edits they want to add.

---

## User’s Full List of Edits (Captured)

1. **Period length in onboarding** — User adds period length manually (like cycle length) in the onboarding step; “every month” (interpreted: collect usual period length once, same pattern as cycle length).
2. **Cycle timeline on dashboard** — User can see a timeline with cycle phases (Menstruation → Follicular → … etc.) and the current phase highlighted.
3. **Fix PDF reading** — Data from PDF is currently read incorrectly; fix the parser.
4. **Review and edit PDF data before adding to history** — After uploading, user can check and **edit** the parsed info from the PDF before it’s added to history (preview + edit + confirm flow).
5. **Cycle history** — Add history of user cycles (stored cycles over time).
6. **Onboarding vs “Set your cycle”** — After first use, rename: “Onboarding” only for first use; after that the same flow is just “Set your cycle.”
7. **New “Set your cycle” flow** — In the post-onboarding “Set your cycle” screen: only **start period** and **end period**. Period is considered ongoing until: user clicks “End period,” OR it’s been more than 10 days, OR we have enough data to use “usual period length.”
8. **Next steps from docs** — Pull next steps from project docs and add them to this discussion.

---

## Full Picture: Themes and Connections

### Theme A: Period length and phase model
- **Terminology:** **Period** = menstruation (the bleed). **Cycle** = full cycle (period + follicular + ovulatory + luteal). Not the same.
- **1. Period length only in onboarding** — User sets “usual period length” (e.g. 3–7 days) **only in onboarding**, once. Store in DB/API; use in phase logic so menstrual = days 1–periodLength (instead of fixed 1–5).
- **7. Start/end in real time** — In “Set your cycle” (post-onboarding), user logs **start period** and **end period** while the period is ongoing. Period is “ongoing” until: user taps “End period,” or 10 days, or we use “usual period length” when we have enough data. Start/end updates “last period start” and feeds client-only history.

### Theme B: Dashboard and cycle visualization
- **2. Cycle timeline** — Dashboard shows a visual timeline of phases (Menstruation → Follicular → Ovulatory → Luteal) with current phase highlighted. Reuses existing phase logic; new UI component.

### Theme C: Apple Health / PDF import
- **3. Fix PDF reading** — Correct parsing so PDF export data is read correctly (bugfix in `apple-health` parser).
- **4. Review and edit before adding to history** — After upload: show parsed data (e.g. list of period dates) for user to **review, edit**, then confirm before we add it to history. User can correct parsed data before adding. Requires a confirmation step in the upload flow with editable preview.

### Theme D: Cycle history and data model
- **5. History of user cycles** — Persist a history of cycles (e.g. start/end or start+length per cycle). Needed for “Set your cycle” with start/end (Theme A), for “review before adding” (Theme C), and for richer analytics.
- **Decision: client-only history.** User can export data and upload it when changing device or backing up. No server-side cycle history; export/import for portability.

### Theme E: Onboarding and “Set your cycle”
- **6. Onboarding only first time; then “Set your cycle”** — First-time flow = “Onboarding”; returning users see the same flow but titled “Set your cycle” (and nav label “Set your cycle”). Use an **onboarding_completed_at**-style flag (or “has ever saved cycle params”) to know first-time vs returning.
- **7. “Set your cycle” flow** — Start period / End period (or ongoing), in real time. See Theme A.

---

## Next Steps from Project Docs (Added to Discussion)

**From backend-logic-next-steps.md:**
- Cycle math and phase model already implemented; optional luteal length noted.
- “Next” in doc was “define types and API shape” — done. Apple Health: parse export (cycle data only), use for cycle length/variability and phase — partially done (import exists; PDF fix and review-before-add are your new edits).

**From architecture-whealth-app.md:**
- **Deferred (post-MVP):** Workout/nutrition from Health; Telegram; native iOS; multiple actions per week; A/B or personalization.
- **Data:** “No full cycle history on server” for privacy. If we add “history of user cycles,” we need a decision: client-only history (e.g. localStorage + optional export) vs minimal server-side cycle history (e.g. last N cycles or hashed) and privacy trade-off.

**From product-brief-whealth-app-2026-02-10.md:**
- **Post-MVP:** Analyze workout and nutrition from Apple Health; optional Telegram or native iOS; richer cycle analytics and personalization.
- **Longer term:** Deeper cycle-based insights, more channels, premium or B2B.

**From epics.md:**
- Current epics 1–4 are complete; no further epics written. Your edits extend MVP (period length, timeline, PDF fix, review flow, history, onboarding naming, start/end period flow).

**Summary:** Your list expands the MVP in the direction of better cycle data (period length, start/end, history) and better UX (timeline, PDF fix, review before add, onboarding vs “Set your cycle”). Docs’ “next steps” are either done or deferred; your items are the active next steps unless we explicitly defer some.

---

## Dependencies and Tensions (for Refinement)

- **Period length vs start/end:** Resolved — **Period length only in onboarding** (once). **Start/end in real time** in “Set your cycle” while period is ongoing; updates last period start and feeds history.
- **History storage:** **Decided: client-only.** User can export data and upload when changing device or backing up. No server-side cycle history.
- **First-time vs returning:** **Decided:** Use an **onboarding_completed_at**-style flag (or equivalent) in DB to know first-time vs returning for (6).
- **PDF fix before review:** (3) should come before or with (4) so the data we show in “review and edit” is correct.

---

## Refinement: User Decisions (2026-02-11)

- **Theme C (PDF import):** User can **edit** parsed data (not just review) before adding to history.
- **Theme D (History):** **Client-only** history. Export data and upload when changing device or backing up.
- **Theme A (Period vs cycle):** **Period** = menstruation (bleed). **Cycle** = full cycle. Period length **only in onboarding**. Start/end **in real time** while period is ongoing in “Set your cycle.”
- **First-time flag:** **onboarding_completed_at**-style flag is good for “Onboarding” vs “Set your cycle.”
