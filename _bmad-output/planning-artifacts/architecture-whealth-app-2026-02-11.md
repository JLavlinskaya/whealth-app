---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8]
inputDocuments: ['_bmad-output/planning-artifacts/product-brief-whealth-app-2026-02-11.md', '_bmad-output/planning-artifacts/architecture-whealth-app.md', '_bmad-output/planning-artifacts/implementation-brief-account-cycle-tracking-2026-02-12.md']
workflowType: 'architecture'
project_name: 'whealth-app'
user_name: 'JL'
date: '2026-02-11'
lastStep: 8
status: 'complete'
completedAt: '2026-02-11'
extendedAt: '2026-02-12'
extensionSource: 'implementation-brief-account-cycle-tracking-2026-02-12.md'
---

# Architecture Decision Document: whealth-app (2026-02-11)

_Architecture derived from product brief 2026-02-11. Single source of truth for technical decisions and AI-agent implementation consistency. Extends prior architecture with period length, cycle timeline, client-only history, Set your cycle flow, and import review-and-edit._

---

## 1. Project Context Analysis

### Requirements Overview

**Functional Requirements (from brief 2026-02-11):**

1. **Setup (sign-in + onboarding / Set your cycle)** — Create account. **First time (Onboarding):** Collect last period date, usual cycle length, and **usual period length** (or upload Apple Health export). Set **onboarding_completed_at** when done. **Returning (Set your cycle):** Same flow titled "Set your cycle"; user logs **start period** and **end period** in real time. Period is "ongoing" until: user taps "End period," or 10 days, or we use usual period length when we have enough data. Data persists for cross-device use; **cycle history is client-only** (export/import for portability).

2. **Cycle view with phases and timeline** — Simple view of current position in cycle + phase. **Cycle timeline:** Visual timeline of phases (Menstruation → Follicular → Ovulatory → Luteal) with **current phase highlighted**. Phase logic uses **period length** from onboarding (menstrual = days 1–periodLength; not fixed 1–5). Cycle-based analytics (including from imported Apple Health cycle data).

3. **One action** — Single concrete action per week (diet + exercise in one line), driven by phase and content rules.

4. **Apple Health (cycle only)** — User can export cycle data and upload. App **parses correctly** (PDF reading fixed). After upload: **review and edit** parsed period data, then **confirm** before adding to **client-only history**. No workout/nutrition in MVP.

5. **Cycle history (client-only)** — History of user cycles (e.g. start/end or start+length per cycle) stored **on the client only**. User can **export** and **upload** when changing device or backing up. No server-side cycle history.

**Non-Functional Requirements:**

- **Privacy-first:** Logic and sensitive cycle data must run on the client; minimal server storage; **no server-side cycle history**.
- **Minimal server:** Store only what's needed for account and cross-device sync: identity, last period start, cycle length, **period length**, optionally luteal length, **onboarding_completed_at** (or equivalent). No full cycle history on server.
- **Single codebase:** Tiny web app; future expansion (e.g. Telegram, iOS) possible later.
- **No logging in MVP:** No workout or nutrition logging; cycle-only input.

**Scale & Complexity:**

- **Primary domain:** Web (frontend-heavy with minimal backend).
- **Complexity level:** Low–medium (clear scope, privacy constraint and client-only history drive architecture).
- **Estimated components:** Client app (cycle logic, phase with period length, timeline UI, Set your cycle flow, client-only history store, export/import, Apple Health parser with review-and-edit), minimal auth/sync API, no server-side history.

### Technical Constraints & Dependencies

- **Constraint:** Cycle dates, phase calculation (using **period length**), and action selection must run on the client. Server does not compute phase or actions.
- **Constraint:** Server stores at most: auth identity, last period start, cycle length, **period length**, optional luteal length, **onboarding_completed_at**. **No full cycle history on server** (client-only + export/import).
- **Constraint:** Phase model: menstrual = days 1–**periodLength** (from onboarding); not fixed 1–5.
- **Dependency:** Apple Health export may be PDF or XML; parsing must happen client-side; **PDF parser must be fixed**; **review-and-edit flow** before adding to client history.
- **Dependency:** Auth required for cross-device sync; choice of provider (e.g. Clerk, Supabase) affects API surface.

### Cross-Cutting Concerns Identified

- **Auth & session:** Sign up / sign in; session for "load my data" on another device.
- **First-time vs returning:** **onboarding_completed_at** (or "has ever saved cycle params") determines Onboarding vs "Set your cycle" label and entry point.
- **Cycle math & phase model:** Single source of truth for cycle day and phase (4-phase); **menstrual = 1–periodLength**; used by cycle view, timeline, and action picker.
- **Set your cycle flow:** Start period / End period in real time; period "ongoing" until End, 10 days, or usual period length; updates last period start and feeds **client-only history**.
- **Action content:** Phase → one weekly action (diet + exercise); static rules in MVP; content/code shared and run on client.
- **Data sync:** Save/update last period start, cycle length, **period length** (and optionally luteal length), **onboarding_completed_at**; sync after login. No history sync.
- **Client-only history:** Cycle history (start/end or start+length per cycle) in client storage; **export** (e.g. JSON/file) and **import** for backup/new device.
- **File upload & parsing:** Apple Health export upload; **fix PDF parsing**; **review-and-edit** parsed data; confirm → add to client-only history.

---

## 2. Starter Template Evaluation

### Primary Technology Domain

**Web application (frontend-heavy, minimal API)** — A small web app where the UI and all cycle/action logic run in the browser, with a minimal backend for auth and syncing minimal cycle parameters (no cycle history).

### Selected Stack (unchanged)

**Next.js (App Router) + TypeScript** — Single codebase; cycle and action logic in shared TS modules; API routes only for auth and "save/load my cycle params" (including **period_length**, **onboarding_completed_at**). Client-only history, export/import implemented in client.

**Architectural Decisions:**

- **Language & runtime:** TypeScript, Node for build, browser for app.
- **Styling:** Tailwind CSS.
- **Build:** Next.js (Turbopack in dev).
- **Routing:** App Router (app/).
- **Code organization:** src/app, src/components, src/lib; **client-side history store** (e.g. localStorage or IndexedDB) and export/import in lib or components.

---

## 3. Core Architectural Decisions

### Decision Priority Analysis

**Critical (block implementation):**

- Where cycle/phase/action logic runs (client).
- Phase model: **menstrual = days 1–periodLength** (from server-synced period_length).
- What the server stores (auth + last period + cycle length + **period length** + **onboarding_completed_at**; no history).
- Auth mechanism and sync API shape.
- **Client-only cycle history** + export/import; no server-side history.

**Important (shape architecture):**

- Database schema: add **period_length**, **onboarding_completed_at**.
- Set your cycle flow: start/end period → update last period start; persist history on client only.
- Apple Health: **fix PDF parser**; **review-and-edit** UI before adding to client history.
- Cycle timeline component (phases + current highlighted).

**Deferred (post-MVP):**

- Workout/nutrition from Health; Telegram; native iOS; multiple actions per week; A/B or personalization.

### Data Architecture

- **Server persistence:** Per user: identity (from auth), `last_period_start` (date), `cycle_length` (number), **`period_length`** (number, days), optionally `luteal_length`, **`onboarding_completed_at`** (timestamp or date). **No cycle history on server.**
- **Client state:** Full cycle context (cycle day, phase, **period length** from sync), **cycle history** (list of cycles: start/end or start+length) in client storage (e.g. localStorage, IndexedDB). Only sync fields sent to server. History updated by Set your cycle (start/end) and by import (after review-and-edit).
- **Database:** Same relational store (e.g. Supabase/Postgres) with **user_cycle_settings** (or equivalent) including **period_length**, **onboarding_completed_at**. Migrations for new columns.
- **Validation:** Validate `lastPeriodStart`, `cycleLength` (e.g. 21–45), **`periodLength`** (e.g. 1–10), optional `lutealLength`, **onboarding_completed_at** (set on first successful onboarding submit) on client and in API (e.g. Zod).

### Authentication & Security

- **Auth method:** Unchanged (Clerk or Supabase Auth).
- **Session:** Session-based or JWT; server validates session on get/set cycle params.
- **Security:** HTTPS only; no cycle dates or history in URLs or logs; API accepts only the minimal sync payload (last period, cycle length, **period length**, optional luteal, **onboarding_completed_at**). No history in API.
- **Data in transit:** Rely on provider and HTTPS.

### API & Communication Patterns

- **API style:** REST over Next.js API routes. Endpoints: e.g. `GET/PUT /api/me/cycle` for sync. Payload includes **periodLength**, **onboardingCompletedAt** (set by client when user completes onboarding for the first time).
- **API documentation:** OpenAPI/comment block; keep surface small.
- **Error handling:** Consistent JSON errors: e.g. `{ error: { code, message } }`; 401 for unauthenticated, 400 for validation.
- **No cycle logic in API:** Server does not compute phase or actions; only reads/writes sync fields. No endpoints for cycle history.

### Frontend Architecture

- **State:** React state + URL for current view. Context for "current user + cycle params" after load. **Separate client-side store or state for cycle history** (e.g. React state + persistence to localStorage/IndexedDB).
- **Cycle/action logic:** Shared TypeScript modules in `src/lib/cycle/`: **phase.ts** uses **periodLength** (menstrual = 1–periodLength); **actions.ts**; **types.ts**. No server components for logic that uses raw cycle data.
- **Components:** App Router pages + client components for: cycle view, **cycle timeline** (phases with current highlighted), onboarding **and** Set your cycle (same flow, label and entry depend on **onboarding_completed_at**), action display, file upload, **review-and-edit import** (preview parsed data, edit, confirm → write to client history), **export/import** for history.
- **Routing:** App Router: `/`, `/onboarding` or `/set-your-cycle` (or single route with conditional title), `/dashboard`, `/settings` (optional). Protected routes via auth middleware. **Set your cycle** may be same path as onboarding with flag (e.g. query or user meta) to show "Set your cycle" title.

### Infrastructure & Deployment

- Unchanged: Vercel (or similar), managed Postgres, `.env.local` / `.env.example`, CI/CD (e.g. GitHub Actions, Vercel).

### Decision Impact Analysis

**Implementation sequence (updated):**

1. Next.js app; auth (Clerk or Supabase).
2. DB schema: add **period_length**, **onboarding_completed_at**; API get/put cycle params including these.
3. Client: **phase.ts** uses **period length** (menstrual = 1–periodLength); **cycle history** store (client-only) and **export/import**.
4. Onboarding UI: last period + cycle length + **period length** (and optional Apple Health upload). On first completion set **onboarding_completed_at** via API.
5. **Set your cycle** flow: start period / end period; update last period start via API; append to client-only history. Same route as onboarding for returning users, title "Set your cycle."
6. **Cycle timeline** component on dashboard (phases, current highlighted).
7. Cycle view + one-action UI; wire to cycle module.
8. Apple Health: **fix PDF parser**; **review-and-edit** parsed data UI; confirm → add to client-only history.
9. **Export/import** UI for cycle history (backup / new device).

**Cross-component dependencies:**

- Auth → API routes and protected pages.
- **onboarding_completed_at** → Onboarding vs "Set your cycle" label and entry.
- Cycle module (with **periodLength**) → cycle view, timeline, action block, onboarding/Set your cycle.
- API sync → onboarding and Set your cycle; load after login.
- **Client history** → Set your cycle (start/end), import (after review), export/import.

---

## 4. Implementation Patterns & Consistency Rules

### Naming Patterns

- **Database:** snake_case: `last_period_start`, `cycle_length`, **`period_length`**, **`onboarding_completed_at`**. Table: e.g. `user_cycle_settings`.
- **API:** camelCase in JSON: `lastPeriodStart`, `cycleLength`, **`periodLength`**, **`onboardingCompletedAt`**. Routes: `/api/me/cycle`.
- **Code:** TypeScript/React: PascalCase components, camelCase functions/variables. Files: `CycleView.tsx`, **`CycleTimeline.tsx`**, **`SetYourCycleForm.tsx`**, **`ImportReviewEdit.tsx`**, `getPhase.ts`.

### Structure Patterns

- **Project layout:** `src/app`, `src/components`, `src/lib`. **Cycle history:** e.g. `src/lib/cycle/history.ts` (client-only read/write, export/import helpers); persistence in **localStorage** or **IndexedDB** (e.g. `src/lib/cycle/history-store.ts`).
- **Cycle logic:** `src/lib/cycle/` — **phase.ts** (signature e.g. `getPhase(cycleDay, cycleLength, periodLength)`; menstrual = 1–periodLength), **actions.ts**, **types.ts**, **apple-health.ts** (parser fix + return parsed data for review). No cycle logic in API handlers (except reading/writing sync fields).
- **API:** Handlers under `src/app/api/`; shared validation (Zod) in `src/lib/validation/` including **periodLength**, **onboardingCompletedAt**.

### Format Patterns

- **API JSON:** camelCase. Success: `{ data: { lastPeriodStart, cycleLength, periodLength, lutealLength?, onboardingCompletedAt? } }`. Error: `{ error: { code: string, message: string } }`.
- **Dates:** ISO 8601 date strings (YYYY-MM-DD) for `lastPeriodStart`.
- **Phase:** Enum or string union: `'menstrual' | 'follicular' | 'ovulatory' | 'luteal'`.
- **Client history:** e.g. array of `{ start: string, end?: string }` or `{ start: string, length?: number }`; export format (e.g. JSON) documented for import compatibility.

### Communication Patterns

- **State updates:** Immutable; set state from API response or from cycle module outputs. **History:** updates only on client (Set your cycle start/end, import confirm).
- **Errors:** User-facing message from `error.message`; no sensitive data in messages.

### Enforcement Guidelines

**All AI agents must:**

- Keep cycle/phase/action logic in `src/lib/cycle/` and call it only from client code. **Phase model:** menstrual = days 1–**periodLength** (from synced settings).
- Use the same phase model (4 phases; menstrual range from **period_length**).
- Use shared types for cycle params (including **periodLength**, **onboardingCompletedAt**) and phase in API and client.
- **Not** persist full cycle history or raw Apple Health export on the server. **Only** persist cycle history on client (localStorage/IndexedDB) with export/import for portability.
- Implement **review-and-edit** for Apple Health import before writing to client history; **fix PDF parser** so parsed data is correct.

### Pattern Examples

**Good:** `getPhase(cycleDay: number, cycleLength: number, periodLength: number): Phase` in `src/lib/cycle/phase.ts`; API returns `{ lastPeriodStart, cycleLength, periodLength, lutealLength?, onboardingCompletedAt? }`; cycle history only in client store; export/import in `src/lib/cycle/history.ts`.

**Avoid:** Storing cycle events or PDF/XML on server; using fixed 1–5 for menstrual phase; skipping review-and-edit before adding import to history; putting phase computation or history in API.

---

## 5. Project Structure & Boundaries

### Complete Project Directory Structure (updated)

```
whealth-app/
├── README.md
├── package.json
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
├── .env.local
├── .env.example
├── .gitignore
├── .eslintrc.json
├── src/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── onboarding/
│   │   │   └── page.tsx              # Onboarding (first time) or Set your cycle (returning)
│   │   ├── dashboard/
│   │   │   └── page.tsx              # cycle timeline + cycle view + one action
│   │   ├── api/
│   │   │   └── me/
│   │   │       └── cycle/
│   │   │           └── route.ts      # GET/PUT cycle params (incl. periodLength, onboardingCompletedAt)
│   │   └── (auth)/
│   │       └── sign-in/[[...sign-in]]/
│   ├── components/
│   │   ├── ui/
│   │   ├── cycle/
│   │   │   ├── CycleView.tsx
│   │   │   ├── CycleTimeline.tsx     # phases + current highlighted
│   │   │   └── OneAction.tsx
│   │   ├── onboarding/
│   │   │   ├── LastPeriodForm.tsx    # + period length; used in Onboarding & Set your cycle
│   │   │   ├── SetYourCycleForm.tsx  # start period / end period (returning)
│   │   │   ├── AppleHealthUpload.tsx
│   │   │   └── ImportReviewEdit.tsx  # review and edit parsed data → confirm → client history
│   │   └── layout/
│   ├── lib/
│   │   ├── cycle/
│   │   │   ├── types.ts
│   │   │   ├── phase.ts              # getPhase(cycleDay, cycleLength, periodLength)
│   │   │   ├── actions.ts
│   │   │   ├── apple-health.ts       # parse export (client); fix PDF; return for review
│   │   │   ├── history.ts            # client-only history + export/import
│   │   │   └── history-store.ts      # persistence (e.g. localStorage/IndexedDB)
│   │   ├── auth.ts
│   │   ├── api.ts
│   │   └── validation/
│   │       └── cycle.ts              # Zod: periodLength, onboardingCompletedAt
│   └── types/
│       └── index.ts
├── supabase/
│   └── migrations/
│       └── xxxxx_add_period_length_and_onboarding.sql
├── tests/
│   ├── lib/
│   │   └── cycle/
│   │       ├── phase.test.ts
│   │       └── actions.test.ts
│   └── e2e/
└── public/
```

### Architectural Boundaries

- **API boundary:** Only `GET/PUT /api/me/cycle` for cycle sync (including **periodLength**, **onboardingCompletedAt**). No phase or action computation; **no cycle history** endpoints.
- **Client boundary:** All cycle math, phase (with **period length**), action selection, **cycle history**, **export/import**, and Apple Health parsing (including **review-and-edit**) run in browser. Server never sees full cycle history.
- **Data boundary:** DB holds user id + last period + cycle length + **period length** + optional luteal + **onboarding_completed_at**. Client holds current cycle state, **cycle history**, and any imported data for analytics.

### Requirements to Structure Mapping

- **Setup / Onboarding & Set your cycle:** `src/app/onboarding/`, `src/components/onboarding/` (LastPeriodForm + **period length**; **SetYourCycleForm** for start/end); `src/lib/validation/`, `src/app/api/me/cycle/`. **onboarding_completed_at** from API.
- **Cycle view + timeline:** `src/lib/cycle/phase.ts` (with **periodLength**) + `src/components/cycle/CycleView.tsx`, **CycleTimeline.tsx**.
- **One action:** `src/lib/cycle/actions.ts` + `src/components/cycle/OneAction.tsx`.
- **Apple Health:** `src/lib/cycle/apple-health.ts` (client; **PDF fix**); **ImportReviewEdit.tsx** → confirm → **history-store**.
- **Cycle history:** `src/lib/cycle/history.ts`, **history-store.ts**; **export/import** in lib or settings UI.

### Integration Points

- **Internal:** Pages use cycle lib (with **periodLength**), API client, **history store**; auth wraps protected routes; **onboarding_completed_at** drives Onboarding vs Set your cycle title/entry.
- **External:** Auth provider; DB (Postgres). No history sync to server.
- **Data flow:** Login → fetch cycle params (incl. **periodLength**, **onboardingCompletedAt**) → compute phase/action in client → render. Onboarding/Set your cycle submit → validate → PUT cycle params (set **onboardingCompletedAt** on first completion) → update client history if start/end → redirect. Import → parse → **review-and-edit** → confirm → write to client history only.

---

## 6. Architecture Validation Results

### Coherence Validation

- **Decision compatibility:** Client-only cycle logic and **client-only history**, minimal server storage (with **period_length**, **onboarding_completed_at**), and Next.js + API routes are aligned. Phase model (menstrual = 1–periodLength) is consistent with brief.
- **Pattern consistency:** Naming, single place for phase/action logic, no cycle history on server, review-and-edit before import are consistent.
- **Structure alignment:** `src/lib/cycle/` (phase, history, apple-health), timeline and Set your cycle components support the updated scope.

### Requirements Coverage

- **FR1 (Setup / Onboarding / Set your cycle):** Auth + onboarding with **period length** + **onboarding_completed_at**; Set your cycle (start/end); client-only history; export/import.
- **FR2 (Cycle view + timeline):** Phase from `lib/cycle` using **periodLength**; **CycleTimeline** with current phase highlighted.
- **FR3 (One action):** `getWeeklyAction(phase)` and OneAction component.
- **FR4 (Apple Health):** Client-side parser (**PDF fix**); **review-and-edit** → confirm → client history.
- **FR5 (Cycle history):** Client-only store; export/import; no server storage.
- **NFR (Privacy):** Logic and sensitive data on client; server stores only sync fields; no server-side cycle history.

### Implementation Readiness

- **Decisions:** Documented with client vs server, phase model (period length), client-only history, onboarding vs Set your cycle, review-and-edit import.
- **Structure:** Directory tree and boundaries defined; migrations for **period_length**, **onboarding_completed_at**.
- **Patterns:** Naming, API shape, phase(periodLength), no cycle logic/history on server, review-before-add for import.

### Gap Analysis

- **Optional:** Choice of client persistence for history (localStorage vs IndexedDB) can be fixed at implementation.
- **Optional:** Exact UX for "ongoing period" (10 days vs usual period length) in Set your cycle can be refined in UI.

### Architecture Completeness Checklist

- [x] Project context analyzed; constraints and cross-cutting concerns mapped (including period length, client-only history, Set your cycle, onboarding_completed_at).
- [x] Critical decisions documented (client logic, minimal server, no server history, phase with periodLength, review-and-edit import).
- [x] Implementation patterns and consistency rules defined.
- [x] Project structure and boundaries defined; requirements mapped to locations.

### Architecture Readiness Assessment

**Overall status:** READY FOR IMPLEMENTATION

**Confidence:** High for MVP scope per brief 2026-02-11; privacy, period length, client-only history, and one action per week are supported.

**Key strengths:** Clear client/server split, phase model with period length, client-only history with export/import, review-and-edit before import, single place for cycle/action logic, minimal API surface.

**Future enhancement:** Post-MVP: Health workout/nutrition, Telegram, native iOS; same architecture can extend with more client logic; server remains no cycle history.

### Implementation Handoff

**AI agent guidelines:**

- Implement cycle and action logic only in `src/lib/cycle/`; **phase.ts** must use **periodLength** (menstrual = 1–periodLength).
- Do not add API routes that compute phase or actions or store cycle history. Store only sync fields including **period_length**, **onboarding_completed_at**.
- Implement **cycle history** only on client (e.g. history-store.ts + export/import).
- Implement **review-and-edit** for Apple Health import before writing to client history; **fix PDF parser**.
- Use **onboarding_completed_at** to distinguish Onboarding (first time) vs "Set your cycle" (returning).
- Follow the project structure and naming/format patterns above.

**First implementation priority (for this brief):** Add DB columns **period_length**, **onboarding_completed_at** and API support; update **phase.ts** to use period length; add **CycleTimeline**; implement Set your cycle (start/end) and client-only history with export/import; fix PDF parser and add **ImportReviewEdit** flow.

---

## 9. Account & Cycle Tracking (Implementation Brief 2026-02-12)

_This section extends the architecture with decisions from the Implementation Brief (Account Drawer & Cycle Tracking). Source: `implementation-brief-account-cycle-tracking-2026-02-12.md`. Single source of truth for account drawer, route rename, and registration flow so AI agents implement consistently._

### 9.1 Summary of New Decisions

- **Account surface:** Account is a **drawer (slide-over)**, not a full-page route. User opens it by tapping the **avatar** in the app header.
- **Avatar:** Replace or wrap Clerk’s `UserButton` with a **custom avatar** that opens the account drawer (C2).
- **Drawer contents:** Backup & restore, Import from Apple Health, History, Delete all data, Sign out, Delete account.
- **History in drawer:** “History” opens cycle history in a **pop-up (modal)**, not a full page or in-drawer list.
- **Delete all data:** Clears **client-side history only** (no cycle params in DB). Confirmation required (C4).
- **Delete account:** Drawer item with confirmation; backend/Clerk integration deferred until ready (C6).
- **Cycle tracking route:** Route **`/onboarding`** is replaced by **`/cycle-tracking`**. Nav label: **“Cycle tracking”** (C3, C7).
- **Registration flow:** Onboarding is **step 2 of registration**: (1) Sign up, (2) redirect to `/cycle-tracking` with the same single-page form. Returning users open the same page via “Cycle tracking” in nav (Set your cycle / start–end period behavior unchanged).
- **Form:** Single page (last period start, cycle length, period length, “Save and continue”); no change to fields or steps.

### 9.2 Routing & Navigation

| Before | After | Notes |
|--------|-------|--------|
| `/onboarding` | **`/cycle-tracking`** | Migrate route; update middleware protected list and all links (layout, redirects, CycleParamsProvider). |
| Nav link “Onboarding” | Nav link **“Cycle tracking”** | Label only; link to `/cycle-tracking`. |
| Clerk sign-up redirect | After sign-up → redirect to **`/cycle-tracking`** | New users see form as step 2 of registration. |

**Middleware:** Protect **`/cycle-tracking`** (and remove or redirect `/onboarding` to `/cycle-tracking` if desired). Same protection logic as before.

### 9.3 Component & UI Boundaries

- **App layout (`(app)/layout.tsx`):** Header contains custom **avatar** (replacing/wrapping `UserButton`) that opens the **account drawer**. Nav link to Cycle tracking: href **`/cycle-tracking`**, label **“Cycle tracking”**.
- **Account drawer:** New component (e.g. slide-over panel). Contents: Backup & restore, Import from Apple Health, History (opens pop-up), Delete all data (confirmation; client-side history only), Sign out, Delete account (confirmation; stub or “coming soon” until backend).
- **History pop-up:** Modal/overlay showing cycle history (same data as client-side history store); triggered from drawer “History” item.
- **Dashboard:** Remove **Backup & restore** and **Import from Apple Health** sections; they live only in the account drawer.
- **Cycle tracking page:** Same component as current onboarding page; route **`/cycle-tracking`** (e.g. move `app/(app)/onboarding/` to `app/(app)/cycle-tracking/` or equivalent). First-time vs returning behavior unchanged (onboarding_completed_at); form and “Set your cycle” (start/end period) unchanged.

### 9.4 Constraints (Locked)

- **C1** — Auth remains Clerk; multi-step registration = sign up then redirect to Cycle tracking.
- **C2** — Custom avatar: replace/wrap `UserButton`; avatar tap opens account drawer.
- **C3** — Nav: label “Cycle tracking”; route `/cycle-tracking` (C7).
- **C4** — “Delete all data” = client-side history only; no API/DB cycle params cleared.
- **C5** — Cycle history, Backup & restore, and Import from Apple Health remain client-side.
- **C6** — Delete account: drawer item + confirmation; backend/Clerk when ready.
- **C7** — Route is **`/cycle-tracking`**; protect and link like previous `/onboarding`.

### 9.5 Implementation Order (from Brief)

1. Add account drawer; custom avatar opens it (replace/wrap `UserButton`).
2. Move Backup & restore from dashboard into drawer.
3. Move Import from Apple Health from dashboard into drawer.
4. Add History to drawer → opens cycle history in a **pop-up** (modal).
5. Add Delete all data to drawer (confirmation; client-side history only).
6. Add Sign out to drawer.
7. Add Delete account to drawer (confirmation; implement or stub per C6).
8. Route & label: `/onboarding` → `/cycle-tracking`; nav “Cycle tracking”; update middleware and layout.
9. Registration flow: after sign-up, redirect to `/cycle-tracking`.
10. Delete all data: implement to clear only client-side history (no API/DB).

### 9.6 AI Agent Guidelines (Account & Cycle Tracking)

- **Avatar:** Do not keep Clerk `UserButton` as the primary header control; use a **custom avatar** that opens the account drawer. Sign out can live inside the drawer.
- **Routes:** Use **`/cycle-tracking`** for the cycle form page. Protect it in middleware; link from nav as “Cycle tracking”. Redirect or remove `/onboarding` as per migration strategy.
- **Dashboard:** Remove Backup & restore and Import from Apple Health from the dashboard; they exist only in the account drawer.
- **History:** When user taps “History” in the drawer, show cycle history in a **modal/pop-up**, not a full-page navigation.
- **Delete all data:** Clear only **client-side cycle history** (e.g. history-store); do not call API to clear cycle params or other server data.
- **Registration:** After Clerk sign-up, redirect to **`/cycle-tracking`** so new users complete onboarding as step 2.
- **Single source of truth:** This section (9) plus the implementation brief define account drawer, route, and registration flow; do not reintroduce `/onboarding` or put Backup & restore / Import from Apple Health back on the dashboard.
