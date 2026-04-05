/**
 * Gap rules for mark/unmark (Story 11.4).
 * On mark: if new mark creates a gap < 7 days between two marked stretches, auto-fill all days in the gap (silent).
 * On unmark: remove only that day; derivation (11.2) already represents one period with a gap.
 */

import type { MarkedDays } from "./types";
import { isValidDateString, addDaysToDateString, daysBetween } from "./date";
import { groupIntoStreaks, MAX_GAP_DAYS_ONE_PERIOD } from "./derive-cycles";

/**
 * After a mark, if two adjacent marked stretches are separated by a gap of 1–6 days,
 * adds all days in the gap to marked days (auto-fill). Silent; no UI message.
 * Gap of exactly 7 days is not filled (product rule).
 * Invalid date strings in markedDays are filtered out (not thrown).
 *
 * @param markedDays - Marked days (e.g. after applying one mark); invalid entries are filtered out
 * @returns Marked days with gaps < 7 days filled in, sorted
 */
export function applyGapAutoFillOnMark(markedDays: MarkedDays): MarkedDays {
  const sorted = [...new Set(markedDays)]
    .filter(isValidDateString)
    .sort();
  if (sorted.length === 0) return [];
  const streaks = groupIntoStreaks(sorted);
  if (streaks.length <= 1) return [...sorted];
  const result = new Set<string>(sorted);
  for (let i = 0; i < streaks.length - 1; i++) {
    const prevLast = streaks[i][streaks[i].length - 1];
    const nextFirst = streaks[i + 1][0];
    const days = daysBetween(prevLast, nextFirst);
    const gapDays = days - 1;
    if (gapDays >= 1 && gapDays <= MAX_GAP_DAYS_ONE_PERIOD) {
      for (let d = 1; d <= gapDays; d++) {
        result.add(addDaysToDateString(prevLast, d));
      }
    }
  }
  return [...result].sort();
}
