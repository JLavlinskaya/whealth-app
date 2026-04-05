/**
 * Calendar bounds: past and future date range for the calendar (Story 11.5).
 * Past = from the earlier of (today − 12 months) or (user's first marked day).
 * Future = today + 6 months.
 */

import type { MarkedDays } from "./types";
import { addCalendarMonths, todayISO, isValidDateString } from "./date";

/** Default past range: 12 months back. */
const PAST_MONTHS_DEFAULT = 12;
/** Future range: 6 months ahead for planning. */
const FUTURE_MONTHS = 6;

export type CalendarBounds = {
  /** Start of scrollable past range (YYYY-MM-DD). */
  pastStart: string;
  /** End of scrollable future range (YYYY-MM-DD). */
  futureEnd: string;
};

/**
 * Returns the calendar's past and future bounds for the given marked days.
 * Past start = earlier of (refToday − 12 months) or (earliest marked day); if no marks, 12 months back.
 * Future end = refToday + 6 months.
 * Works with unsorted markedDays (earliest date is used). If refToday is invalid, falls back to actual today.
 *
 * @param markedDays - Marked days (e.g. from getMarkedDays); need not be sorted
 * @param refToday - Reference "today" as YYYY-MM-DD (for tests); must be valid or falls back to todayISO()
 */
export function getCalendarBounds(
  markedDays: MarkedDays,
  refToday?: string
): CalendarBounds {
  const today =
    refToday != null && isValidDateString(refToday) ? refToday : todayISO();
  const today12MonthsAgo = addCalendarMonths(today, -PAST_MONTHS_DEFAULT);
  const firstMarked =
    markedDays.length > 0
      ? [...markedDays].sort()[0]
      : null;
  const pastStart =
    firstMarked && firstMarked < today12MonthsAgo
      ? firstMarked
      : today12MonthsAgo;
  const futureEnd = addCalendarMonths(today, FUTURE_MONTHS);
  return { pastStart, futureEnd };
}
