# Story 1.3: Protect app routes for signed-in users only

Status: done

## Story

As a signed-in user,
I want only authenticated users to access the app's main flows,
so that cycle data is tied to an account.

## Acceptance Criteria

1. **Given** auth is implemented **When** an unauthenticated user visits the dashboard or onboarding route **Then** they are redirected to sign-in (or landing).
2. **And** after sign-in they can reach dashboard/onboarding.
3. **And** protected routes are clearly defined (e.g. middleware or layout check).

## Tasks / Subtasks

- [x] Define protected routes (dashboard, onboarding) in middleware (AC: 1, 3)
- [x] Redirect unauthenticated users to /sign-in (AC: 1)
- [x] Add placeholder dashboard and onboarding pages so routes exist (AC: 2)
- [x] Verify after sign-in user can access protected routes (AC: 2)

## Dev Notes

- **Architecture:** Protected routes via middleware; redirect to sign-in. [Source: epics.md, architecture-whealth-app.md]
- Use Clerk createRouteMatcher + auth.protect() in middleware.

### References

- Epics: _bmad-output/planning-artifacts/epics.md (Story 1.3)
- Clerk: createRouteMatcher, clerkMiddleware(async (auth, req) => { if (isProtectedRoute(req)) await auth.protect() })

## Dev Agent Record

### Completion Notes List

- Protected routes defined in src/middleware.ts with createRouteMatcher(["/dashboard(.*)", "/onboarding(.*)"]). clerkMiddleware calls auth.protect() for those routes so unauthenticated users are redirected to Clerk sign-in. Placeholder pages added: src/app/dashboard/page.tsx, src/app/onboarding/page.tsx. After sign-in, users can navigate to /dashboard and /onboarding. Build requires Clerk env vars (same as 1.2).

### File List

- src/middleware.ts, src/app/dashboard/page.tsx, src/app/onboarding/page.tsx
