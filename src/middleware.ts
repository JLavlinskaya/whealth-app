import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

/**
 * Protected routes: require sign-in. Unauthenticated users are redirected to /sign-in.
 * - /dashboard, /dashboard/*
 * - /cycle-tracking, /cycle-tracking/*
 * - /onboarding, /onboarding/* (redirects to /cycle-tracking)
 */
export const PROTECTED_PATH_PATTERNS = [
  "/dashboard(.*)",
  "/cycle-tracking(.*)",
  "/onboarding(.*)",
] as const;

const isProtectedRoute = createRouteMatcher([...PROTECTED_PATH_PATTERNS]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) await auth.protect();
});

export const config = {
  matcher: [
    // Skip Next.js internals and static files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
