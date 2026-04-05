/**
 * Helpers for Set your cycle flow (Story 5.4).
 * Builds API body for Start period; used by onboarding page.
 */

import type { CycleParams } from "./types";
import { todayISO } from "./date";

export { todayISO };

/**
 * Returns the request body for PUT /api/me/cycle when user taps "Start period"
 * (last period start = date, keep existing cycleLength, periodLength, onboardingCompletedAt).
 */
export function getStartPeriodRequestBody(
  params: CycleParams,
  lastPeriodStart: string
): Record<string, unknown> {
  return {
    lastPeriodStart,
    cycleLength: params.cycleLength,
    ...(params.lutealLength != null && { lutealLength: params.lutealLength }),
    ...(params.periodLength != null && { periodLength: params.periodLength }),
    ...(params.onboardingCompletedAt != null && {
      onboardingCompletedAt: params.onboardingCompletedAt,
    }),
  };
}
