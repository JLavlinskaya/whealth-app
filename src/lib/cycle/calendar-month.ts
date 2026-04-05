/**
 * Calendar month grid: week start Monday, DD.MM format (Story 12.1).
 * Pure helpers for building a month view; no UI.
 */

import { isValidDateString } from "./date";

/** 0 = Monday, 1 = Tuesday, ... 6 = Sunday. */
export function getMondayBasedDayOfWeek(date: Date): number {
  return (date.getDay() + 6) % 7;
}

/**
 * Format YYYY-MM-DD as DD.MM for display (Story 12.1).
 * Returns the original string unchanged if not a valid date (defensive).
 */
export function formatDayDDMM(isoDate: string): string {
  if (!isValidDateString(isoDate)) return isoDate;
  const [, m, d] = isoDate.split("-");
  if (!d || !m) return isoDate;
  return `${d}.${m}`;
}

/**
 * Format YYYY-MM-DD as DD (day only) for calendar cell display.
 * Returns the original string unchanged if not a valid date (defensive).
 */
export function formatDayDD(isoDate: string): string {
  if (!isValidDateString(isoDate)) return isoDate;
  const d = isoDate.slice(8, 10);
  return d || isoDate;
}

/**
 * First day of month (1-indexed) as JS month (0-indexed).
 */
function firstDayOfMonth(year: number, month1: number): Date {
  return new Date(year, month1 - 1, 1);
}

/**
 * Last day of month (date number).
 */
function lastDateOfMonth(year: number, month1: number): number {
  return new Date(year, month1, 0).getDate();
}

export type MonthCell = string | null;
/** One week = 7 cells (Mon–Sun). null = padding before/after month. */
export type WeekRow = MonthCell[];

/**
 * Builds weeks for a month: 7 columns, week start Monday.
 * Returns 4–6 rows of 7 cells each. Cell = "YYYY-MM-DD" or null for padding.
 *
 * @param year - Full year
 * @param month - Month 1–12
 */
export function getMonthWeeks(year: number, month: number): WeekRow[] {
  const first = firstDayOfMonth(year, month);
  const mondayOffset = getMondayBasedDayOfWeek(first);
  const lastDay = lastDateOfMonth(year, month);

  const cells: MonthCell[] = [];
  for (let i = 0; i < mondayOffset; i++) cells.push(null);
  for (let d = 1; d <= lastDay; d++) {
    const mm = String(month).padStart(2, "0");
    const dd = String(d).padStart(2, "0");
    cells.push(`${year}-${mm}-${dd}`);
  }
  const remainder = cells.length % 7;
  if (remainder !== 0) {
    for (let i = 0; i < 7 - remainder; i++) cells.push(null);
  }

  const weeks: WeekRow[] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}
