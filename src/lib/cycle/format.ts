/**
 * Shared formatting for cycle/phase display. Client-only.
 * Used by dashboard and CycleTimeline so phase labels stay consistent.
 */

/** Returns human-readable phase label: "menstrual" → "Menstruation"; other phases capitalized. */
export function formatPhaseName(phase: string): string {
  if (!phase) return "";
  if (phase === "menstrual") return "Menstruation";
  return phase.charAt(0).toUpperCase() + phase.slice(1);
}
