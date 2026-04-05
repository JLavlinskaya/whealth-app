# Story 1.4: Basic app layout and navigation

Status: done

## Story

As a user,
I want a simple layout and navigation after sign-in,
so that I can reach onboarding, dashboard, and (later) settings.

## Acceptance Criteria

1. **Given** auth and route protection are in place **When** a user is signed in **Then** they see a consistent layout (e.g. header/nav).
2. **And** they can navigate to onboarding (if cycle not set) or dashboard (if set).
3. **And** sign-out is available.
4. **And** landing or redirect from root is defined (e.g. to sign-in or dashboard).

## Tasks / Subtasks

- [x] Add shared layout with header/nav for dashboard and onboarding (AC: 1)
- [x] Nav links: Onboarding, Dashboard (AC: 2)
- [x] Sign-out (UserButton) in layout (AC: 3)
- [x] Root redirect: signed-in → dashboard, signed-out → landing (AC: 4)

## Dev Notes

- Use a route group (e.g. (app)) for dashboard and onboarding with a shared layout. [Source: epics.md]
- Landing: / shows sign-in/sign-up when out; redirect to /dashboard when signed in.

## Dev Agent Record

### Completion Notes List

- Route group (app) with layout: src/app/(app)/layout.tsx provides header (whealth logo → /dashboard, nav links Onboarding + Dashboard, UserButton for sign-out). Dashboard and onboarding pages live under (app) so URLs stay /dashboard, /onboarding. Root page: redirect to /dashboard when signed in (auth() + redirect()), otherwise show landing with Sign in / Sign up.

### File List

- src/app/(app)/layout.tsx, src/app/(app)/dashboard/page.tsx, src/app/(app)/onboarding/page.tsx, src/app/page.tsx (redirect + landing)
