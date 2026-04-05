/**
 * Calendar month navigation within bounds (Story 12.2).
 * Converts date bounds to year/month range and clamps navigation.
 */

import type { CalendarBounds } from "./calendar-bounds";
import { addCalendarMonths, isValidDateString } from "./date";

export type YearMonth = { year: number; month: number };

/**
 * Parse YYYY-MM-DD to year and month (month 1–12).
 * Throws if the string is not a valid date (defensive).
 */
export function parseYearMonth(isoDate: string): YearMonth {
  if (!isValidDateString(isoDate)) {
    throw new Error("parseYearMonth requires a valid YYYY-MM-DD string");
  }
  const y = parseInt(isoDate.slice(0, 4), 10);
  const m = parseInt(isoDate.slice(5, 7), 10);
  return { year: y, month: m };
}

/** Bounds as year/month range (inclusive). */
export function boundsToYearMonthRange(bounds: CalendarBounds): {
  start: YearMonth;
  end: YearMonth;
} {
  return {
    start: parseYearMonth(bounds.pastStart),
    end: parseYearMonth(bounds.futureEnd),
  };
}

/** Add delta months to a year/month. Returns month 1–12. */
export function addMonthToYearMonth(
  year: number,
  month: number,
  delta: number
): YearMonth {
  const firstOfMonth = `${year}-${String(month).padStart(2, "0")}-01`;
  const next = addCalendarMonths(firstOfMonth, delta);
  return parseYearMonth(next);
}

/**
 * Compare two year/months. Returns -1 if a < b, 0 if equal, 1 if a > b.
 */
export function compareYearMonth(a: YearMonth, b: YearMonth): number {
  if (a.year !== b.year) return a.year < b.year ? -1 : 1;
  if (a.month !== b.month) return a.month < b.month ? -1 : 1;
  return 0;
}

/**
 * Clamp value to [start, end] (inclusive). Returns a new YearMonth.
 */
export function clampYearMonthToBounds(
  value: YearMonth,
  start: YearMonth,
  end: YearMonth
): YearMonth {
  if (compareYearMonth(value, start) < 0) return { ...start };
  if (compareYearMonth(value, end) > 0) return { ...end };
  return { ...value };
}
