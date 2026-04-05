/**
 * Story 22.1 — PHASE_COLORS: single source of truth for phase color tokens.
 * Each entry provides a desaturated fill color, a paired dark text color,
 * and a Tailwind token reference string for documentation purposes.
 * Client-only; imported by phase-aware UI components.
 */

import type { CyclePhase } from "./types";

/**
 * Design token constant for all four cycle phases.
 * - `fill`: desaturated hex for backgrounds and SVG segment fills
 * - `text`: paired dark hex for text rendered on top of `fill` backgrounds
 * - `token`: nearest Tailwind token string (informational reference only)
 */
export const PHASE_COLORS = {
  menstrual: { fill: "#f2b3bc", text: "#9f1239", token: "rose-200" },
  follicular: { fill: "#88d5ad", text: "#14532d", token: "emerald-200" },
  ovulatory: { fill: "#f0ce6a", text: "#92400e", token: "amber-200" },
  luteal: { fill: "#b5a4ef", text: "#4c1d95", token: "violet-300" },
} as const satisfies Record<CyclePhase, { fill: string; text: string; token: string }>;

/** Inferred type for a single phase color entry. */
export type PhaseColorEntry = (typeof PHASE_COLORS)[CyclePhase];

/**
 * Story 24.1 — Plain-language phase descriptors for the ? popover.
 * One sentence explaining each phase in accessible, non-clinical language.
 */
export const PHASE_DESCRIPTORS: Record<CyclePhase, string> = {
  menstrual:
    "Your period. Your body sheds the uterine lining. Energy and iron levels may dip \u2014 rest and nourish.",
  follicular:
    "Estrogen rises after your period. Energy builds, mood lifts \u2014 a great time for new plans and workouts.",
  ovulatory:
    "Peak fertility window. Estrogen peaks, energy is highest \u2014 ideal for intense exercise and social plans.",
  luteal:
    "The second half of your cycle after ovulation. Progesterone rises, energy may dip.",
};
