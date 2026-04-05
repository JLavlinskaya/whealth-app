/**
 * Client-only marked days persistence (localStorage).
 * Stores only the set of marked dates (YYYY-MM-DD). No data is sent to the API.
 * Optional history depth limits how far back data is kept/returned.
 */

import type { MarkedDays } from "./types";
import { isValidDateString } from "./date";

/** Storage key for marked days (exported for tests). */
export const STORAGE_KEY_MARKED_DAYS = "whealth-marked-days";
/** Storage key for history depth in months (exported for tests). */
export const STORAGE_KEY_HISTORY_DEPTH = "whealth-marked-days-history-depth";

/** Custom event name dispatched when marked days are updated (Story 13.2: history refresh). */
export const MARKED_DAYS_CHANGED_EVENT = "whealth-marked-days-changed";

function isClient(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

/**
 * Returns the cutoff date (YYYY-MM-DD): first day of the month that is N months ago.
 * Avoids day rollover (e.g. Mar 31 minus 1 month) by using the 1st of the month.
 */
function cutoffDateForDepthMonths(months: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() - months);
  d.setDate(1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Reads marked days from client storage. Returns [] if not in browser or empty.
 * When history depth is set, returns only dates within that window (new data overwrites old; no version history).
 */
export function getMarkedDays(): MarkedDays {
  if (!isClient()) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_MARKED_DAYS);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    let dates = parsed.filter(
      (item): item is string =>
        typeof item === "string" && isValidDateString(item)
    );
    const depth = getHistoryDepth();
    if (depth !== null && depth > 0) {
      const cutoff = cutoffDateForDepthMonths(depth);
      dates = dates.filter((d) => d >= cutoff);
    }
    return [...new Set(dates)].sort();
  } catch {
    return [];
  }
}

/**
 * Writes marked days to client storage. Overwrites previous state (no version history).
 * No-op if not in browser.
 */
export function setMarkedDays(dates: MarkedDays): void {
  if (!isClient()) return;
  try {
    const valid = [...new Set(dates)].filter(isValidDateString).sort();
    localStorage.setItem(STORAGE_KEY_MARKED_DAYS, JSON.stringify(valid));
    if (typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
      window.dispatchEvent(new CustomEvent(MARKED_DAYS_CHANGED_EVENT));
    }
  } catch {
    // ignore quota or other errors
  }
}

/**
 * Optional history depth: number of months to keep/show, or null for "all".
 * Device-only; not synced to server.
 */
export function getHistoryDepth(): number | null {
  if (!isClient()) return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_HISTORY_DEPTH);
    if (raw === null || raw === "") return null;
    const n = Number(raw);
    return Number.isInteger(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

/**
 * Sets optional history depth (months). Use null to show all history.
 * Invalid values (non-integer, <= 0) are ignored.
 * When setting a valid depth, stored marked days are trimmed to that window (data outside is removed).
 */
export function setHistoryDepth(months: number | null): void {
  if (!isClient()) return;
  try {
    if (months === null) {
      localStorage.removeItem(STORAGE_KEY_HISTORY_DEPTH);
      return;
    }
    if (!Number.isInteger(months) || months <= 0) return;
    localStorage.setItem(STORAGE_KEY_HISTORY_DEPTH, String(months));
    // Trim stored marked days to the new depth so "how far back to keep" is enforced in storage
    const raw = localStorage.getItem(STORAGE_KEY_MARKED_DAYS);
    if (!raw) return;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return;
    const cutoff = cutoffDateForDepthMonths(months);
    const trimmed = [...new Set(parsed)]
      .filter(
        (item): item is string =>
          typeof item === "string" && isValidDateString(item) && item >= cutoff
      )
      .sort();
    localStorage.setItem(STORAGE_KEY_MARKED_DAYS, JSON.stringify(trimmed));
    if (typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
      window.dispatchEvent(new CustomEvent(MARKED_DAYS_CHANGED_EVENT));
    }
  } catch {
    // ignore
  }
}
