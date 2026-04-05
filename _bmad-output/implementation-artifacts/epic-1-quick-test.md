# Epic 1 Quick Test — Account & app foundation

**Stories:** 1.1, 1.2, 1.3, 1.4  
**Run date:** 2026-02-10

## 1. Automated checks

| Check | Result | Notes |
|-------|--------|--------|
| `npm run lint` | ✅ Pass | No ESLint warnings or errors |
| `npm run build` | ⚠️ Needs env | Fails without Clerk keys; run with `.env.local` (see below) |
| Project structure | ✅ | `src/app`, `(app)/layout`, `(auth)/sign-in`, `(auth)/sign-up`, `middleware.ts` |
| `.env.example` | ✅ | Present |
| `.env.local` in `.gitignore` | ✅ | Present |

**Build with Clerk:** To get a green build, ensure `.env.local` has `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`, then run `npm run build`.

---

## 2. Story 1.1 — Set up Next.js project

- [x] Project has `src/app`, TypeScript, Tailwind, ESLint
- [x] `.env.example` exists; `.env.local` is gitignored
- [ ] **Manual:** Run `npm run dev`, open http://localhost:3000 — app loads (landing or redirect)

---

## 3. Story 1.2 — Authentication (sign up / sign in)

- [x] Auth provider: Clerk (per architecture)
- [x] Routes: `/sign-in`, `/sign-up` under `(auth)`
- [x] Session: ClerkProvider + clerkMiddleware in place
- [ ] **Manual:** Open `/sign-in` — Clerk sign-in page loads
- [ ] **Manual:** Open `/sign-up` — Clerk sign-up page loads
- [ ] **Manual:** Sign up or sign in — session maintained (e.g. UserButton visible)

---

## 4. Story 1.3 — Protect app routes

- [x] Protected routes defined in `middleware.ts`: `/dashboard(.*)`, `/onboarding(.*)`
- [ ] **Manual:** Signed out → visit `/dashboard` → redirected to sign-in
- [ ] **Manual:** Signed out → visit `/onboarding` → redirected to sign-in
- [ ] **Manual:** Sign in → visit `/dashboard` and `/onboarding` — both reachable

---

## 5. Story 1.4 — Basic layout and navigation

- [x] Shared layout: `(app)/layout.tsx` with header/nav
- [x] Nav: Onboarding, Dashboard; UserButton (sign-out)
- [x] Root: signed-in → redirect to `/dashboard`; signed-out → landing with Sign in / Sign up
- [ ] **Manual:** Signed in → see header with logo, Onboarding, Dashboard, UserButton
- [ ] **Manual:** Click Onboarding → `/onboarding`; click Dashboard → `/dashboard`
- [ ] **Manual:** Sign out via UserButton → back to landing

---

## 6. Quick manual test flow (≈2 min)

1. **Dev server:** `npm run dev` (already running).
2. **Landing:** Open http://localhost:3000 — see “whealth” and Sign in / Sign up (when signed out).
3. **Sign up:** Click Sign up → complete Clerk flow → should redirect to dashboard.
4. **Layout:** See header with Onboarding, Dashboard, UserButton.
5. **Nav:** Go to Onboarding, then Dashboard — both load.
6. **Protection:** Sign out → go to http://localhost:3000/dashboard — redirect to sign-in.
7. **Sign in again:** Sign in → dashboard loads.

---

## Summary

- **Automated:** Lint ✅. Build ✅ when `.env.local` has Clerk keys.
- **Manual:** Use the flow above to confirm Stories 1.2–1.4 in the browser.
