"use client";

import React from "react";
import type { CyclePhase } from "@/lib/cycle/types";
import { formatPhaseName } from "@/lib/cycle/format";

/** Display order for timeline; do not rely on TypeScript union order. */
export const PHASE_ORDER: CyclePhase[] = [
  "menstrual",
  "follicular",
  "ovulatory",
  "luteal",
];

export interface CycleTimelineProps {
  phase: CyclePhase;
  cycleDay?: number;
}

/**
 * Timeline of the four cycle phases with the current phase highlighted.
 * Client-only; no API calls. Parent passes current phase from getCycleState.
 */
export function CycleTimeline({ phase, cycleDay }: CycleTimelineProps) {
  return (
    <ul
      className="flex flex-wrap gap-2"
      role="list"
      aria-label="Cycle phases"
    >
      {PHASE_ORDER.map((p) => {
        const isCurrent = p === phase;
        return (
          <li
            key={p}
            className={
              isCurrent
                ? "rounded-md border-2 border-neutral-400 bg-neutral-100 px-3 py-1.5 text-sm font-medium text-neutral-900"
                : "rounded-md border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-sm text-neutral-500"
            }
            aria-current={isCurrent ? "true" : undefined}
            aria-label={isCurrent ? `${formatPhaseName(p)} (current)` : undefined}
          >
            {formatPhaseName(p)}
            {isCurrent && cycleDay != null && (
              <span className="ml-1.5 text-neutral-500" aria-hidden="true">
                (Day {cycleDay})
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
