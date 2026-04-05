/**
 * Recalc: on mark/unmark, recompute affected cycle(s) + neighboring if overlap;
 * persist new state only (overwrite). Story 11.3.
 * Gap rules (11.4): on mark, auto-fill gaps < 7 days before derive.
 */

import type { DerivedCycle, MarkedDays } from "./types";
import { deriveCyclesFromMarkedDays } from "./derive-cycles";
import { applyGapAutoFillOnMark } from "./gap-rules";
import { isValidDateString, addDaysToDateString } from "./date";
import { getMarkedDays, setMarkedDays } from "./marked-days-store";

export type RecalcOptions = {
  /** Typical cycle length (days); used to extend recalc scope for past edits. */
  typicalCycleLength?: number;
};

export type RecalcStore = {
  getMarkedDays: () => MarkedDays;
  setMarkedDays: (dates: MarkedDays) => void;
};

export type RecalcResult = {
  newMarkedDays: MarkedDays;
  derivedCycles: DerivedCycle[];
  affectedIndices: number[];
};

/**
 * Applies a single mark or unmark to a copy of marked days. Pure function.
 */
export function applyMarkUnmarkToMarkedDays(
  current: MarkedDays,
  date: string,
  action: "mark" | "unmark"
): MarkedDays {
  if (!isValidDateString(date)) return [...current];
  const set = new Set(current);
  if (action === "mark") {
    set.add(date);
  } else {
    set.delete(date);
  }
  return [...set].filter(isValidDateString).sort();
}

/**
 * Returns indices of cycles that are affected by the change (contain the date)
 * or that overlap with an affected cycle (cycleEnd >= next.cycleStart).
 * When typicalCycleLength is set, extends the "in scope" window for past edits.
 */
export function getAffectedAndNeighboringIndices(
  cycles: DerivedCycle[],
  changedDate: string,
  typicalCycleLength?: number
): number[] {
  if (cycles.length === 0) return [];
  const indices = new Set<number>();

  const inRange = (d: string, start: string, end: string) =>
    d >= start && d <= end;

  for (let i = 0; i < cycles.length; i++) {
    const c = cycles[i];
    if (inRange(changedDate, c.cycleStart, c.cycleEnd)) {
      indices.add(i);
    }
  }

  // When unmarking, the changedDate may no longer fall inside any derived range.
  // Still consider it affecting the closest cycle by periodStart so callers can
  // identify at least one impacted cycle for UI/refresh purposes.
  if (indices.size === 0) {
    let candidate = -1;
    for (let i = 0; i < cycles.length; i++) {
      if (cycles[i].periodStart <= changedDate) candidate = i;
    }
    indices.add(candidate >= 0 ? candidate : 0);
  }

  for (let i = 0; i < cycles.length - 1; i++) {
    if (cycles[i].cycleEnd >= cycles[i + 1].cycleStart) {
      indices.add(i);
      indices.add(i + 1);
    }
  }

  if (typicalCycleLength != null && typicalCycleLength > 0) {
    const windowStart = addDaysToDateString(changedDate, -typicalCycleLength);
    const windowEnd = addDaysToDateString(changedDate, typicalCycleLength);
    for (let i = 0; i < cycles.length; i++) {
      const c = cycles[i];
      if (c.cycleEnd >= windowStart && c.cycleStart <= windowEnd) {
        indices.add(i);
      }
    }
  }

  return [...indices].sort((a, b) => a - b);
}

/**
 * Runs recalc after a mark or unmark: applies change, derives cycles,
 * identifies affected + overlapping neighbors, persists new marked days only (overwrite).
 * Integrates with 11.1 store and 11.2 derivation.
 * Always derives from the full new marked set; scoped derivation may be considered for very large history.
 * Note: getMarkedDays/setMarkedDays may throw (e.g. localStorage quota); callers may catch.
 *
 * @param date - YYYY-MM-DD; if invalid, no change is applied and setMarkedDays is not called
 */
export function recalcOnMarkUnmark(
  date: string,
  action: "mark" | "unmark",
  store: RecalcStore,
  options?: RecalcOptions
): RecalcResult {
  if (!isValidDateString(date)) {
    const current = store.getMarkedDays();
    const derivedCycles = deriveCyclesFromMarkedDays(current);
    return {
      newMarkedDays: current,
      derivedCycles,
      affectedIndices: [],
    };
  }
  const current = store.getMarkedDays();
  let newMarkedDays = applyMarkUnmarkToMarkedDays(current, date, action);
  if (action === "mark") {
    newMarkedDays = applyGapAutoFillOnMark(newMarkedDays);
  }
  const derivedCycles = deriveCyclesFromMarkedDays(newMarkedDays);
  const affectedIndices = getAffectedAndNeighboringIndices(
    derivedCycles,
    date,
    options?.typicalCycleLength
  );
  store.setMarkedDays(newMarkedDays);
  return { newMarkedDays, derivedCycles, affectedIndices };
}

const defaultStore: RecalcStore = {
  getMarkedDays,
  setMarkedDays,
};

/**
 * Runs recalc using the 11.1 marked-days store (device-only). Use this from UI or API.
 * After any mark/unmark, call this to persist new state only (overwrite); no version history.
 * Client-only: uses localStorage; in SSR getMarkedDays returns [], setMarkedDays is no-op.
 */
export function recalcOnMarkUnmarkWithStore(
  date: string,
  action: "mark" | "unmark",
  options?: RecalcOptions
): RecalcResult {
  return recalcOnMarkUnmark(date, action, defaultStore, options);
}
