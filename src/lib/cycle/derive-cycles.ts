/**
 * Derive cycle boundaries from marked days (Story 11.2).
 * Cycle starts on the first day of menstruation (periodStart).
 * Marked days represent menstruation days; consecutive/merged stretches represent one menstruation episode.
 *
 * NOTE: We keep persistence unchanged (marked days are the only stored source of truth).
 * "Cycle" here is derived on read; no derived fields are persisted.
 * Derived on read / after each change; not persisted as source of truth.
 */

import type { DerivedCycle } from "./types";
import { isValidDateString, addDaysToDateString, daysBetween } from "./date";

/** Gap between stretches that is still "one period with a gap" (Tree 2). Strictly less than 7 days. Shared with gap-rules (11.4). */
export const MAX_GAP_DAYS_ONE_PERIOD = 6;

/**
 * Converts marked days (array or set) to sorted, deduped array of valid YYYY-MM-DD strings.
 */
function normalizeMarkedDays(markedDays: string[] | Set<string>): string[] {
  const arr = Array.isArray(markedDays) ? markedDays : [...markedDays];
  return [...new Set(arr)].filter(isValidDateString).sort();
}

/**
 * Groups consecutive dates into streaks (each streak = consecutive marked days).
 * Exported for use by gap-rules (11.4).
 */
export function groupIntoStreaks(dates: string[]): string[][] {
  if (dates.length === 0) return [];
  const streaks: string[][] = [];
  let current: string[] = [dates[0]];
  for (let i = 1; i < dates.length; i++) {
    const prev = dates[i - 1];
    const next = dates[i];
    const prevNextDay = addDaysToDateString(prev, 1);
    if (next === prevNextDay) {
      current.push(next);
    } else {
      streaks.push(current);
      current = [next];
    }
  }
  streaks.push(current);
  return streaks;
}

/**
 * Merges adjacent streaks when the gap between them is < 7 days (one period with a gap, Tree 2).
 * Returns merged streaks: each is a sorted array of dates spanning one period (possibly with a gap).
 */
function mergeStreaksWithSmallGaps(streaks: string[][]): string[][] {
  if (streaks.length <= 1) return streaks;
  const merged: string[][] = [streaks[0].slice()];
  for (let i = 1; i < streaks.length; i++) {
    const prevLast = merged[merged.length - 1][merged[merged.length - 1].length - 1];
    const nextFirst = streaks[i][0];
    const days = daysBetween(prevLast, nextFirst);
    const gapDays = days - 1;
    if (gapDays >= 1 && gapDays <= MAX_GAP_DAYS_ONE_PERIOD) {
      merged[merged.length - 1].push(...streaks[i]);
    } else {
      merged.push(streaks[i].slice());
    }
  }
  return merged;
}

/**
 * Derives cycles from marked days. Each marked day is treated as a menstrual day.
 * Rule: first menstrual day of an episode = first day of that cycle (day 1).
 * Streaks with a gap < 7 days are merged into one period with a gap (Tree 2).
 *
 * @param markedDays - Set or array of YYYY-MM-DD dates (menstrual days)
 * @returns Derived cycles (cycleStart, cycleEnd, periodStart, periodEnd); empty if no marked days
 */
export function deriveCyclesFromMarkedDays(
  markedDays: string[] | Set<string>
): DerivedCycle[] {
  const sorted = normalizeMarkedDays(markedDays);
  if (sorted.length === 0) return [];

  const streaks = groupIntoStreaks(sorted);
  const merged = mergeStreaksWithSmallGaps(streaks);
  const result: DerivedCycle[] = [];

  for (let i = 0; i < merged.length; i++) {
    const period = merged[i];
    const periodStart = period[0];
    const periodEnd = period[period.length - 1];
    const cycleStart = periodStart;
    const cycleEnd = periodEnd;

    result.push({
      cycleStart,
      cycleEnd,
      periodStart,
      periodEnd,
    });
  }

  return result;
}
