"use client";

import { groupIntoStreaks } from "./derive-cycles";
import { buildDateRange, isValidDateString, todayISO } from "./date";

/**
 * Returns the current streak (most recent consecutive block) from marked days.
 * Invalid dates are ignored.
 */
export function getCurrentStreak(markedDays: string[]): string[] {
  const valid = [...new Set(markedDays)].filter(isValidDateString).sort();
  if (valid.length === 0) return [];
  const streaks = groupIntoStreaks(valid);
  return streaks[streaks.length - 1] ?? [];
}

/**
 * Resolves final end date for period-ended confirmation.
 *
 * Resolution order:
 * 1. If `endDateInput` is missing/invalid → returns today.
 * 2. If `lastMarked` is valid and `endDateInput < lastMarked` → caps to `lastMarked`.
 * 3. If resolved date is in the future (> today) → caps to today.
 * 4. Otherwise returns `endDateInput` unchanged.
 *
 * When `lastMarked` is invalid the lower-bound cap is skipped but the
 * upper-bound (today) cap still applies, preventing future-date marking.
 */
export function resolvePeriodEndDate(
  endDateInput: string,
  lastMarked: string,
  todayOverride?: string
): string {
  const today = todayOverride ?? todayISO();
  if (!isValidDateString(endDateInput)) return today;
  let resolved = endDateInput;
  if (isValidDateString(lastMarked) && resolved < lastMarked) {
    resolved = lastMarked;
  }
  if (resolved > today) {
    resolved = today;
  }
  return resolved;
}

/**
 * Builds inclusive range to mark for "period ended" action.
 * Range starts at first day of current streak and ends at resolved end date.
 */
export function getPeriodEndedMarkRange(
  markedDays: string[],
  endDateInput: string,
  todayOverride?: string
): string[] {
  const streak = getCurrentStreak(markedDays);
  if (streak.length === 0) return [];
  const firstMarked = streak[0];
  const lastMarked = streak[streak.length - 1];
  const endDate = resolvePeriodEndDate(endDateInput, lastMarked, todayOverride);
  return buildDateRange(firstMarked, endDate);
}
