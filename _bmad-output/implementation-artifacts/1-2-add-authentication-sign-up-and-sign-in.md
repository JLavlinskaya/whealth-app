# Story 1.2: Add authentication (sign up and sign in)

Status: done

## Story

As a user,
I want to create an account and sign in,
so that my cycle data can be associated with me and synced across devices.

## Acceptance Criteria

1. **Given** the Next.js app is set up **When** I choose an auth provider (Clerk or Supabase Auth) per architecture **Then** users can sign up (e.g. email+password or OAuth) and sign in.
2. **And** sign-in/sign-up routes are available (e.g. under `(auth)` or provider's routes).
3. **And** session is maintained and available to the app (e.g. middleware or provider SDK).
4. **And** no cycle data is stored by auth; only identity/session.

## Tasks / Subtasks

- [x] Install auth package (Clerk or Supabase) (AC: 1)
- [x] Add provider to root layout; session available to app (AC: 3)
- [x] Add middleware for Clerk/Supabase (AC: 3)
- [x] Create sign-in and sign-up routes/pages (AC: 2)
- [x] Update .env.example with auth env vars (AC: 1, 4)
- [x] Verify no cycle data in auth (AC: 4)

## Dev Notes

- **Architecture:** [Source: architecture-whealth-app.md] Clerk or Supabase Auth; only identity/session; no cycle data stored by auth.
- **Structure:** Auth routes under `src/app/(auth)/sign-in`, `src/app/(auth)/sign-up`; middleware at root.

### References

- Epics: _bmad-output/planning-artifacts/epics.md (Story 1.2)
- Architecture: _bmad-output/planning-artifacts/architecture-whealth-app.md

## Dev Agent Record

### Completion Notes List

- Chose Clerk per architecture. Added @clerk/nextjs, ClerkProvider in root layout, clerkMiddleware in src/middleware.ts, sign-in at (auth)/sign-in/[[...sign-in]], sign-up at (auth)/sign-up/[[...sign-up]]. Home page shows Sign in/Sign up when signed out and UserButton when signed in. Session is available app-wide via Clerk. No cycle data stored by auth. Build requires .env.local with NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY (see README and .env.example).

### File List

- src/app/layout.tsx, src/app/page.tsx, src/middleware.ts, src/app/(auth)/sign-in/[[...sign-in]]/page.tsx, src/app/(auth)/sign-up/[[...sign-up]]/page.tsx, .env.example, README.md
