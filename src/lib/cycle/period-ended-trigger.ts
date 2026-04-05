/**
 * Period-ended modal trigger (Story 15.1).
 * Show "Has your period ended?" when: 1–2 days in current streak AND 5+ days since last marked.
 * Pure function; no side effects. Story 15.2 consumes this.
 */

import { groupIntoStreaks } from "./derive-cycles";
import { todayISO, daysBetween, isValidDateString } from "./date";

const MIN_DAYS_SINCE_LAST_MARKED = 5;
const MIN_STREAK_LENGTH = 1;
const MAX_STREAK_LENGTH = 2;

/**
 * Returns whether the "Has your period ended?" modal should be shown.
 * Trigger: exactly 1 or 2 days in the current streak (most recent consecutive block)
 * AND 5+ days have passed since the last marked day.
 *
 * Single day = today does not trigger (days since = 0).
 *
 * @param markedDays - Sorted array of YYYY-MM-DD marked dates (e.g. from getMarkedDays())
 * @param todayOverride - Optional YYYY-MM-DD for testing; uses todayISO() when omitted
 */
export function shouldShowPeriodEndedModal(
  markedDays: string[],
  todayOverride?: string
): boolean {
  if (markedDays.length === 0) return false;

  const today = todayOverride ?? todayISO();
  if (!isValidDateString(today)) return false;

  const validDates = markedDays.filter(isValidDateString);
  if (validDates.length === 0) return false;

  const streaks = groupIntoStreaks([...validDates].sort());
  const currentStreak = streaks[streaks.length - 1];
  if (!currentStreak || currentStreak.length === 0) return false;

  const streakLength = currentStreak.length;
  const lastMarkedDate = currentStreak[currentStreak.length - 1];
  const daysSinceLastMarked = daysBetween(lastMarkedDate, today);

  if (!Number.isFinite(daysSinceLastMarked) || daysSinceLastMarked < 0) return false;
  if (streakLength < MIN_STREAK_LENGTH || streakLength > MAX_STREAK_LENGTH) return false;
  if (daysSinceLastMarked < MIN_DAYS_SINCE_LAST_MARKED) return false;

  return true;
}
