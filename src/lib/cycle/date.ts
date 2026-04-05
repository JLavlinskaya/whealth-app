/**
 * Shared date utilities (YYYY-MM-DD).
 * Used by backup, import-merge, and ImportReviewEdit.
 */

export const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function isValidDateString(s: string): boolean {
  return DATE_REGEX.test(s) && !Number.isNaN(Date.parse(s));
}

/**
 * Returns today's date in YYYY-MM-DD (local timezone). Shared by set-your-cycle and calendar-bounds.
 */
export function todayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Adds N days to a YYYY-MM-DD string and returns YYYY-MM-DD.
 * Supports positive and negative days. Invalid dateStr produces invalid output; validate with isValidDateString first.
 *
 * @param dateStr - YYYY-MM-DD (must be valid for correct result)
 * @param days - Number of days to add (can be negative or zero)
 */
export function addDaysToDateString(dateStr: string, days: number): string {
  if (!isValidDateString(dateStr)) {
    throw new Error("addDaysToDateString requires a valid YYYY-MM-DD string");
  }
  const d = new Date(dateStr + "T12:00:00");
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Formats YYYY-MM-DD as DD.MM (Story 13.1 history list). No year.
 */
export function formatDDMM(iso: string): string {
  if (!isValidDateString(iso)) return iso;
  const [, m, d] = iso.split("-");
  return `${d}.${m}`;
}

/**
 * Returns the number of calendar days from start to end (end - start).
 * Used for gap rules in cycle derivation (Epic 11).
 */
export function daysBetween(start: string, end: string): number {
  const a = new Date(start + "T12:00:00").getTime();
  const b = new Date(end + "T12:00:00").getTime();
  return Math.round((b - a) / (24 * 60 * 60 * 1000));
}

/**
 * Builds an array of YYYY-MM-DD strings from start to end (inclusive).
 * Returns [] if start is invalid, [start] if end is absent or same as start.
 * Used by onboarding calendar picker (Story 14.1) and anywhere a contiguous date range is needed.
 */
export function buildDateRange(start: string, end?: string | null): string[] {
  if (!isValidDateString(start)) return [];
  if (!end || !isValidDateString(end) || end <= start) return [start];
  const MAX_RANGE_DAYS = 400;
  const dates: string[] = [];
  let d = start;
  while (d <= end && dates.length < MAX_RANGE_DAYS) {
    dates.push(d);
    d = addDaysToDateString(d, 1);
  }
  return dates;
}

/**
 * Adds N calendar months to a YYYY-MM-DD string. Used for calendar bounds (Story 11.5).
 * Invalid dateStr throws; validate with isValidDateString first.
 */
export function addCalendarMonths(dateStr: string, months: number): string {
  if (!isValidDateString(dateStr)) {
    throw new Error("addCalendarMonths requires a valid YYYY-MM-DD string");
  }
  const d = new Date(dateStr + "T12:00:00");
  d.setMonth(d.getMonth() + months);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
