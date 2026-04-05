/**
 * Client-side cycle day and phase computation.
 * Pure functions; no server calls. Used only by client code (do not import in API routes).
 */

import type { CyclePhase, CycleState, CycleParams } from "./types";

/** Parse YYYY-MM-DD to date at midnight local; returns null if invalid. */
function parseDate(isoDate: string): Date | null {
  const parsed = new Date(isoDate + "T00:00:00");
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/** Whole calendar days between two dates (reference - start). */
function daysBetween(start: Date, reference: Date): number {
  const ms = reference.getTime() - start.getTime();
  return Math.floor(ms / (24 * 60 * 60 * 1000));
}

/** Clamp periodLength to valid range so day 1 is always menstrual; API sends 1–10 but lib defends against invalid callers. */
function clampPeriodLength(periodLength: number, cycleLength: number): number {
  const min = 1;
  const max = Math.max(min, cycleLength);
  return Math.max(min, Math.min(periodLength, max));
}

/**
 * Derives phase from cycle day using 4-phase model (per architecture/backend-logic).
 * Menstrual = days 1–periodLength; follicular = periodLength+1–13; ovulatory 14–16; luteal 17–cycleLength.
 * periodLength is clamped to 1..cycleLength so invalid values (0 or negative) still yield day 1 = menstrual.
 * @param periodLength - default 5 for backward compatibility when not yet set (Epic 5).
 */
export function getPhaseFromCycleDay(
  cycleDay: number,
  cycleLength: number,
  periodLength: number = 5
): CyclePhase {
  const safe = clampPeriodLength(periodLength, cycleLength);
  if (cycleDay <= safe) return "menstrual";
  if (cycleDay <= 13) return "follicular";
  if (cycleDay <= 16) return "ovulatory";
  return "luteal";
}

/**
 * Computes current cycle day (1-based) and phase from last period start and cycle length.
 * Pure; no server calls.
 * When lastPeriodStart is invalid or in the future, returns a default state (day 1, menstrual); periodLength is not used in that fallback.
 *
 * @param params - lastPeriodStart (YYYY-MM-DD), cycleLength, optional periodLength (menstrual = 1–periodLength; default 5), optional lutealLength, onboardingCompletedAt
 * @param referenceDate - default today; interpreted as local calendar date (start of day in local timezone)
 * @returns CycleState with cycleDay, phase, and isPastTypicalEnd (true when past typical cycle end without new period)
 */
export function getCycleState(
  params: CycleParams,
  referenceDate: Date = new Date()
): CycleState {
  const { lastPeriodStart, cycleLength } = params;
  const start = parseDate(lastPeriodStart);
  if (!start) {
    return {
      cycleDay: 1,
      phase: "menstrual",
      isPastTypicalEnd: false,
    };
  }

  const ref = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const daysSinceStart = daysBetween(start, ref);

  if (daysSinceStart < 0) {
    return { cycleDay: 1, phase: "menstrual", isPastTypicalEnd: false };
  }

  // Day 1 = start date.
  const cycleDay = (daysSinceStart % cycleLength) + 1;
  const periodLength = clampPeriodLength(params.periodLength ?? 5, cycleLength);
  const phase = getPhaseFromCycleDay(cycleDay, cycleLength, periodLength);
  const isPastTypicalEnd = daysSinceStart >= cycleLength;

  return { cycleDay, phase, isPastTypicalEnd };
}
