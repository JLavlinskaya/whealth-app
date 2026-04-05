# Story 10.1: Route and nav — /onboarding to /cycle-tracking

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a user,
I want the cycle form page to live at **`/cycle-tracking`** with nav label **"Cycle tracking"**,
so that the app reflects the product naming and I can open it from the nav.

## Acceptance Criteria

1. **Given** the app currently has `/onboarding` for the cycle form (first-time and returning "Set your cycle")  
   **When** we migrate per implementation brief (C7)  
   **Then** the cycle form page is available at **`/cycle-tracking`** (e.g. move `app/(app)/onboarding/` to `app/(app)/cycle-tracking/` or add new route and redirect)  
   **And** middleware protects **`/cycle-tracking`** (add to protected list; remove or redirect `/onboarding` to `/cycle-tracking` as chosen)  
   **And** the app layout nav link points to **`/cycle-tracking`** with label **"Cycle tracking"** (not "Onboarding")  
   **And** all internal redirects or links that pointed to `/onboarding` (e.g. CycleParamsProvider, post-login redirects) are updated to **`/cycle-tracking`**  
   **And** the same page shows first-time onboarding form or "Set your cycle" (start/end period) based on `onboardingCompletedAt` as today  
   **And** no duplicate routes remain for the same flow unless a redirect is intentional

## Tasks / Subtasks

- [x] Migrate route: move or copy `src/app/(app)/onboarding/` to `src/app/(app)/cycle-tracking/` (AC: #1)
  - [x] Ensure `page.tsx` and any layout under onboarding live under cycle-tracking
  - [x] Remove or redirect old `/onboarding` (e.g. redirect to `/cycle-tracking`) to avoid duplicate routes
- [x] Update middleware: protect `/cycle-tracking` and remove or keep `/onboarding` only as redirect (AC: #1)
- [x] Update app layout nav: change link href to `/cycle-tracking` and label to "Cycle tracking" (AC: #1)
- [x] Update CycleParamsProvider: replace all `/onboarding` references with `/cycle-tracking` (AC: #1)
- [x] Update dashboard and any other redirects/links to use `/cycle-tracking` (AC: #1)
- [x] Smoke-test: first-time and returning flows at `/cycle-tracking`; no broken links (AC: #1)

## Dev Notes

- **Architecture:** Architecture §9 and implementation brief C7 require route **`/cycle-tracking`** and nav label **"Cycle tracking"**. Single source of truth: `_bmad-output/planning-artifacts/architecture-whealth-app-2026-02-11.md` (§9), `implementation-brief-account-cycle-tracking-2026-02-12.md`.
- **Current state:** Route is `src/app/(app)/onboarding/page.tsx`; layout has `<Link href="/onboarding">Onboarding</Link>`; middleware protects `/onboarding(.*)`; CycleParamsProvider uses `router.replace("/onboarding")` and `pathname?.startsWith("/onboarding")`; dashboard has "Taking you to onboarding…".
- **Do not change:** Form fields, first-time vs returning logic (`onboardingCompletedAt`), or API contracts. Only route path, nav label, and all references to the path.

### Project Structure Notes

- App routes live under `src/app/(app)/`. Move or replicate onboarding into `cycle-tracking` and then remove or redirect onboarding.
- Alignment: Architecture §5 project structure shows `onboarding/` in tree; post–Epic 10 the canonical route is `cycle-tracking/`; update that mental model in this codebase.

### References

- [Source: _bmad-output/planning-artifacts/epics.md — Epic 10, Story 10.1]
- [Source: _bmad-output/planning-artifacts/architecture-whealth-app-2026-02-11.md — §9 Account & Cycle Tracking, 9.2 Routing & Navigation, 9.6 AI Agent Guidelines]
- [Source: _bmad-output/planning-artifacts/implementation-brief-account-cycle-tracking-2026-02-12.md — §3 Cycle Tracking, §5 C3, C7]

---

## Developer Context (for Dev Agent)

### Epic and story context

- **Epic 10:** Cycle tracking route & registration. Goal: route `/cycle-tracking`, nav "Cycle tracking", and (in Story 10.2) sign-up redirect to Cycle tracking. This story is **route and nav only**; Story 10.2 covers registration redirect.
- **Dependencies:** Epic 1 (auth), Epic 2/5 (cycle params, onboarding_completed_at). Existing onboarding page and CycleParamsProvider must keep behavior; only paths and labels change.

### Technical requirements

- **Route:** Cycle form (first-time onboarding + returning "Set your cycle") must be served at **`/cycle-tracking`**. Prefer moving `src/app/(app)/onboarding/` to `src/app/(app)/cycle-tracking/` and adding a redirect from `/onboarding` to `/cycle-tracking` so existing bookmarks/links still work.
- **Middleware:** Protect **`/cycle-tracking`** (add to `createRouteMatcher`). Either remove `/onboarding` from protected list and add a redirect from `/onboarding` to `/cycle-tracking`, or keep both protected and ensure only one canonical page (cycle-tracking).
- **Nav:** In `src/app/(app)/layout.tsx`, the link that currently goes to `/onboarding` with label "Onboarding" must point to **`/cycle-tracking`** with label **"Cycle tracking"**.
- **CycleParamsProvider:** Replace every `"/onboarding"` and `"/onboarding"`-based check (e.g. `pathname?.startsWith("/onboarding")`) with **`/cycle-tracking`** so users without params are sent to cycle-tracking and the provider does not redirect when already on cycle-tracking.
- **Dashboard and other links:** Any text or link that sends users to the cycle form (e.g. "Taking you to onboarding…", links to `/onboarding`) must use **`/cycle-tracking`** and, if wording is user-facing, "Cycle tracking" where appropriate.
- **Clerk / post-login redirect:** If any redirect after sign-in points to `/onboarding`, update it to **`/cycle-tracking`** (Story 10.2 may add sign-up→cycle-tracking; ensure no redirect still points to `/onboarding` for this story’s scope).

### Architecture compliance

- Follow Architecture §9.2 and §9.6: route **`/cycle-tracking`**, nav label **"Cycle tracking"**, middleware protection, all links/redirects updated. Do not reintroduce `/onboarding` as the primary route.
- Keep cycle/phase logic in `src/lib/cycle/`; no API or phase logic changes in this story.
- Form behavior and `onboardingCompletedAt` usage stay as-is; only URL and nav label change.

### Library / framework requirements

- **Next.js App Router:** Use existing `(app)` route group; move or add route under `src/app/(app)/cycle-tracking/`.
- **Clerk:** No change to auth; middleware already uses `createRouteMatcher`; add/update matcher for `/cycle-tracking` and handle `/onboarding` (redirect or remove from protection).

### File and reference checklist

- **Touch:** `src/app/(app)/layout.tsx` (nav link href + label), `src/middleware.ts` (protected routes, optional redirect), `src/components/providers/CycleParamsProvider.tsx` (path and pathname checks), `src/app/(app)/dashboard/page.tsx` (redirect or copy that references onboarding).
- **Move/create:** `src/app/(app)/onboarding/` → `src/app/(app)/cycle-tracking/` (or create `cycle-tracking` and redirect `onboarding`).
- **Do not change:** `src/app/api/`, `src/lib/cycle/`, form components under onboarding (only their location), validation or API contracts.

### Testing requirements

- **Manual/smoke:** Open app signed-in; nav "Cycle tracking" goes to `/cycle-tracking`; cycle form (first-time or Set your cycle) works; with no params, redirect goes to `/cycle-tracking` not `/onboarding`.
- **Unit/integration:** If redirect from `/onboarding` is implemented, add a test or E2E step that ensures `/onboarding` redirects to `/cycle-tracking`. Existing tests that assert on `/onboarding` must be updated to expect `/cycle-tracking` where applicable.
- **Regression:** Ensure protected route still requires auth for `/cycle-tracking`; ensure CycleParamsProvider still redirects when params are null and user is not on cycle-tracking.

### Previous story intelligence

- First story in Epic 10; no previous story in this epic. Epic 9 established account drawer and nav; layout already has HeaderAccount and nav links—only the cycle form link and route change here.

### Git / codebase intelligence

- Codebase currently uses: `src/app/(app)/onboarding/page.tsx`, `layout.tsx` Link to `/onboarding` "Onboarding", `middleware.ts` `/onboarding(.*)`, `CycleParamsProvider.tsx` `router.replace("/onboarding")` and `pathname?.startsWith("/onboarding")`. Update all to `/cycle-tracking` and "Cycle tracking" as above.

### Latest tech information

- Next.js App Router: moving a folder renames the route; no API change. Middleware matcher is an array; add `/cycle-tracking(.*)` and decide whether to keep `/onboarding` as redirect or remove.
- Clerk: redirect URLs (e.g. after sign-up) are configured in Clerk dashboard or env; Story 10.2 will set post-sign-up to `/cycle-tracking`; this story only needs internal app links/redirects to use `/cycle-tracking`.

### Project context reference

- No `project-context.md` found. Use epics, architecture, and implementation brief as source of truth.

---

## Dev Agent Record

### Agent Model Used

Auto (dev-story workflow)

### Debug Log References

### Completion Notes List

- Migrated cycle form to `/cycle-tracking`: added `src/app/(app)/cycle-tracking/page.tsx` (CycleTrackingPage) with same behavior as former onboarding page.
- Replaced `src/app/(app)/onboarding/page.tsx` with server-component redirect to `/cycle-tracking` so bookmarks and links still work.
- Middleware: added `/cycle-tracking(.*)` to protected routes; kept `/onboarding(.*)` so redirect route remains protected.
- Layout: nav link href → `/cycle-tracking`, label → "Cycle tracking".
- CycleParamsProvider: all `/onboarding` path checks and redirects → `/cycle-tracking`; copy "Taking you to cycle tracking…".
- Dashboard: "Taking you to onboarding…" → "Taking you to cycle tracking…".
- Added `src/app/(app)/onboarding/page.test.tsx` to assert `/onboarding` redirects to `/cycle-tracking`. All 121 tests pass; lint clean on changed files.
- **Code review fixes (2026-02-13):** First-time page heading changed from "Onboarding" to "Cycle tracking". Redirect test documented as unit-level contract test. Middleware now exports PROTECTED_PATH_PATTERNS; added middleware.test.ts asserting /cycle-tracking and /onboarding are protected. CycleParamsProvider comment clarified (omit state.params to avoid redirect loops). File List note: verify against git after first commit. All 123 tests pass.

### File List

- src/app/(app)/cycle-tracking/page.tsx (new)
- src/app/(app)/onboarding/page.tsx (modified — now redirect only)
- src/app/(app)/onboarding/page.test.tsx (new)
- src/middleware.ts (modified)
- src/middleware.test.ts (new)
- src/app/(app)/layout.tsx (modified)
- src/components/providers/CycleParamsProvider.tsx (modified)
- src/app/(app)/dashboard/page.tsx (modified)

---

## Senior Developer Review (AI)

**Review date:** 2026-02-13  
**Reviewer:** Adversarial code review (BMad code-review workflow)

**Outcome:** Approve (after fixes)

**Summary:** All acceptance criteria were implemented. Review found 2 MEDIUM and 3 LOW issues; all were fixed automatically. All 123 tests pass.

### Action Items

- [x] [AI-Review][LOW] **First-time page heading still "Onboarding"** — User clicks nav "Cycle tracking" but sees `<h1>Onboarding</h1>` on first-time form. Align with product naming: use "Cycle tracking" or "Set up your cycle" for the first-time view heading. [src/app/(app)/cycle-tracking/page.tsx:195-196]
- [x] [AI-Review][MEDIUM] **Redirect test does not verify real Next.js behavior** — Test mocks `next/navigation` and asserts mock was called; it does not assert an actual HTTP redirect (e.g. 307/308 to /cycle-tracking). Add integration test or document as unit-level contract test. [src/app/(app)/onboarding/page.test.tsx]
- [x] [AI-Review][MEDIUM] **No test that /cycle-tracking is protected** — Story requires "Ensure protected route still requires auth for `/cycle-tracking`". No test asserts unauthenticated access to /cycle-tracking is redirected. Add middleware or integration test. [src/middleware.ts]
- [x] [AI-Review][LOW] **File List not verifiable against git** — Repo has no commits; once work is committed, verify File List matches `git diff --name-only` and update story if needed. [Story File List]
- [x] [AI-Review][LOW] **Comment in CycleParamsProvider** — Effect dependency comment could note that we omit `state.params` to avoid redirect loops. [src/components/providers/CycleParamsProvider.tsx:76]
