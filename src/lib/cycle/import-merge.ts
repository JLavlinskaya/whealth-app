/** Stories 20.1–20.2: Compute period days, merge into storage, detect conflicts. */

import type { ImportedCycle } from "./types";
import { addDaysToDateString, isValidDateString } from "./date";
import { getMarkedDays, setMarkedDays } from "./marked-days-store";

/**
 * Computes the set of period days from confirmed ImportedCycle rows.
 * Validates each cycle and skips invalid ones. Returns sorted, deduplicated YYYY-MM-DD array.
 */
export function computePeriodDays(cycles: ImportedCycle[]): string[] {
  const days: string[] = [];
  for (const cycle of cycles) {
    if (!isValidDateString(cycle.cycleStart)) continue;
    if (cycle.periodLength < 1) continue;
    if (cycle.cycleEnd !== null && cycle.cycleEnd < cycle.cycleStart) continue;
    const len = Math.min(cycle.periodLength, 15); // defensive clamp
    for (let d = 0; d < len; d++) {
      days.push(addDaysToDateString(cycle.cycleStart, d));
    }
  }
  return [...new Set(days)].sort();
}

/**
 * Merges new period days into existing marked days (add-only).
 * Reads current marked days, unions with newDays, writes back.
 * setMarkedDays handles dedup, sort, validation, and event dispatch.
 */
export function mergeImportedDays(newDays: string[]): void {
  const existing = getMarkedDays();
  const merged = [...new Set([...existing, ...newDays])].sort();
  setMarkedDays(merged);
}

/**
 * Returns imported days that are NOT in existing marked days (= conflicts needing user confirmation).
 * Story 20.2: Conflict detection.
 */
export function findConflictDays(newDays: string[], existingDays: string[]): string[] {
  const existingSet = new Set(existingDays);
  return newDays.filter((d) => !existingSet.has(d));
}

/**
 * Builds the final set of days after conflict resolution: existing days union approved new days.
 * Pure function — used by finishImport for the atomic write. Story 20.2.
 */
export function buildFinalDays(existing: string[], approved: string[]): string[] {
  return [...new Set([...existing, ...approved])].sort();
}
