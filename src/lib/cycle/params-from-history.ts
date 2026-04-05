/**
 * Builds CycleParams from derived cycles (history) for dashboard/phase.
 * Uses API params as fallback when no marked days or for cycleLength when only one cycle.
 */

import type { DerivedCycle, CycleParams } from "./types";
import { daysBetween } from "./date";

const DEFAULT_CYCLE_LENGTH = 28;
const DEFAULT_PERIOD_LENGTH = 5;

/**
 * Computes average cycle length from consecutive period starts in derived cycles.
 * Returns null if fewer than 2 cycles.
 */
function avgCycleLengthFromDerived(cycles: DerivedCycle[]): number | null {
  if (cycles.length < 2) return null;
  const lengths: number[] = [];
  for (let i = 1; i < cycles.length; i++) {
    const prev = cycles[i - 1].periodStart;
    const curr = cycles[i].periodStart;
    const len = daysBetween(prev, curr);
    if (len >= 14 && len <= 60) lengths.push(len);
  }
  if (lengths.length === 0) return null;
  return Math.round(
    lengths.reduce((s, n) => s + n, 0) / lengths.length
  );
}

/**
 * Builds CycleParams from derived cycles. Uses apiParams as fallback for cycleLength
 * when we have fewer than 2 cycles, and for onboardingCompletedAt.
 */
export function buildParamsFromHistory(
  derivedCycles: DerivedCycle[],
  apiParams: CycleParams | null
): CycleParams | null {
  if (derivedCycles.length === 0) {
    return apiParams;
  }

  const last = derivedCycles[derivedCycles.length - 1];
  const lastPeriodStart = last.periodStart;
  const periodLength =
    daysBetween(last.periodStart, last.periodEnd) + 1;
  const cycleLength =
    avgCycleLengthFromDerived(derivedCycles) ??
    apiParams?.cycleLength ??
    DEFAULT_CYCLE_LENGTH;

  return {
    lastPeriodStart,
    cycleLength,
    periodLength: Math.max(1, Math.min(10, periodLength)),
    lutealLength: apiParams?.lutealLength,
    onboardingCompletedAt: apiParams?.onboardingCompletedAt,
  };
}
