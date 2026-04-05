---
stepsCompleted: [1, 2]
inputDocuments: []
session_topic: 'Restructure app around user account; move Backup & restore and Import from Apple Health to account; rename Onboarding to Cycle tracking; improve how onboarding form is shown'
session_goals: 'Step-by-step plan for account page and moves; concrete options for Cycle tracking page and form'
selected_approach: 'ai-recommended'
techniques_used: ['Decision Tree Mapping', 'Solution Matrix', 'Constraint Mapping']
ideas_generated: []
context_file: ''
---

# Brainstorming Session Results

**Facilitator:** JL
**Date:** 2026-02-12

## Session Overview

**Topic:** Restructure the app around a user account: add a user account area, move Backup & restore and Import from Apple Health into it, rename the Onboarding page to "Cycle tracking," and improve how the onboarding form is shown.

**Goals:** (1) A step-by-step plan for the account page and the moves (Backup & restore, Import from Apple Health). (2) Concrete options for the "Cycle tracking" page and form.

### Session Setup

User confirmed scope and outcomes. Ready for technique selection.

## Technique Selection

**Approach:** AI-Recommended Techniques
**Analysis Context:** Restructure app around user account; move Backup & restore and Import from Apple Health to account; rename Onboarding to Cycle tracking; improve onboarding form. Goals: step-by-step plan for account and moves; concrete options for Cycle tracking page and form.

**Recommended Techniques:**

1. **Decision Tree Mapping** (structured) — Map where the account lives, what goes in it, and the order of moving Backup & restore and Import from Apple Health. Produces a clear step-by-step plan and avoids missing steps.
2. **Solution Matrix** (structured) — Define variables (e.g. first-time vs returning user, form fields, nav label) and solution approaches for the Cycle tracking page and form. Produces concrete, comparable options.
3. **Constraint Mapping** (deep) — List real vs assumed constraints (e.g. auth, existing routes, data location) so the plan and options stay feasible and we spot gaps early.

**AI Rationale:** Goals are plan-focused and option-focused; tone is clear and outcome-driven. Structured and deep techniques fit. Decision Tree gives the sequence; Solution Matrix gives the Cycle tracking alternatives; Constraint Mapping grounds both in your codebase and product limits.

---

## Technique Execution Results

### Phase 1: Decision Tree Mapping (in progress)

**Focus:** Map where the account lives, what goes in it, and the order of moving Backup & restore and Import from Apple Health. Build a step-by-step plan.

**Decision 1 — Where does account live?** → **C: Drawer / slide-over.** Account opens as a side panel or modal from a menu/avatar, not a full-page route.

**Decision 2 — What's inside the account drawer?** → **Custom:** Backup & restore, Import from Apple Health, History, Delete all data, Sign out, Delete account.

**Decision 3 — How does the user open the account drawer?** → **A: Avatar.** Tap user avatar (e.g. top-right) opens the drawer. Avatar already exists; add the discussed account items to this entry point (drawer content = Backup & restore, Import from Apple Health, History, Delete all data, Sign out, Delete account).

**Decision 4 — How does "History" work?** → **Pop-up.** "History" in the account drawer opens cycle history in a **pop-up** (modal/overlay), not a full page or in-drawer list.

**Decision 5 — Where does onboarding live?** → **Part of registration.** Onboarding is the **second step of registration**: (1) Sign up, (2) Onboarding (cycle form). First step = sign up; second step = onboarding. So for new users, the flow is sign up → then onboarding form; the page can still be labeled "Cycle tracking" in nav for returning users who open it to update their cycle.

**Implementation order (from Decision Tree):**
1. Add account drawer (opens on avatar tap).
2. Move Backup & restore from dashboard into drawer.
3. Move Import from Apple Health from dashboard into drawer.
4. Add History to drawer → opens cycle history in a **pop-up** (modal).
5. Add Delete all data (with confirmation).
6. Add Sign out.
7. Add Delete account (with confirmation; backend if needed).
8. **Route & label:** Change route from `/onboarding` to `/cycle-tracking`; nav label “Cycle tracking” (C7). Update middleware/layout to protect `/cycle-tracking` and link to it.
9. **Registration flow:** Make onboarding step 2 of registration (sign up → redirect to Cycle tracking page with form); “Cycle tracking” for returning users who open it to update cycle.
10. **Delete all data** (C4): scope = **client-side history only**; no clearing of cycle params in DB.

**Phase 1 complete.** Step-by-step plan and key decisions captured above.

---

### Phase 2: Solution Matrix (in progress)

**Focus:** Concrete options for the Cycle tracking page and form (variables × approaches → comparable variants).

**Variable 1 — When new users see the form:** **B.** Multi-step in one flow: "Step 1: Sign up" then "Step 2: Set your cycle" in the same registration flow (e.g. same URL or wizard).

**Variable 2 — Form layout for new users:** **A.** Single page (current: last period start, cycle length, period length, one "Save and continue").

**Variable 3 — Nav label:** **A.** "Cycle tracking."

**Concrete variant (selected):** **Registration = multi-step flow (sign up → Set your cycle)** with **single-page form** and **"Cycle tracking"** in app nav. Same route/page can still be linked as "Cycle tracking" for returning users; for new users it appears as Step 2 of registration.

**Phase 2 complete.**

---

### Phase 3: Constraint Mapping (in progress)

**Focus:** List real vs assumed constraints so the plan and options stay feasible; note any adjustments needed.

**Constraint decisions (user-confirmed):**

- **C2** — Replace/wrap Clerk’s `UserButton` with a **custom avatar** that opens the account drawer.
- **C3** — For protected routes / nav: **only change the label** to “Cycle tracking” (no route change in middleware logic).
- **C4** — **“Delete all data”** = delete **only client-side history** (not cycle params in DB).
- **C7** — Route **becomes `/cycle-tracking`** (rename/move from `/onboarding` to `/cycle-tracking`).

**Other constraints (C1, C5, C6)** remain as drafted: Clerk auth; cycle history client-side; Delete account requires Clerk/backend when implemented.

**Phase 3 complete.** Plan and options are grounded in these constraints.
