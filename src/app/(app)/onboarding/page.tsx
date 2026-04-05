import { redirect } from "next/navigation";

/**
 * Legacy route: redirect to canonical Cycle tracking page.
 * Keeps /onboarding bookmarks and external links working.
 */
export default function OnboardingRedirect() {
  redirect("/cycle-tracking");
}
