/**
 * Phase-based weekly action (diet + exercise in one line).
 * Client-side only; static rules in MVP. Used only by client code (do not import in API routes).
 */

import type { CyclePhase } from "./types";

/** One concrete action per week per phase (diet + exercise in one line). */
const PHASE_ACTIONS: Record<CyclePhase, string> = {
  menstrual:
    "Add one iron-rich meal and one full rest day.",
  follicular:
    "Add one strength session and one protein-rich meal.",
  ovulatory:
    "Add one high-intensity workout and one energizing meal.",
  luteal:
    "Add one rest day and magnesium-rich foods.",
};

/**
 * Returns the one weekly action (diet + exercise in one line) for the given phase.
 * Static phase-to-action mapping; no server calls.
 */
export function getWeeklyAction(phase: CyclePhase): string {
  return PHASE_ACTIONS[phase];
}
