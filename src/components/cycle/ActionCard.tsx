/**
 * Story 23.2 — ActionCard: phase-colored weekly recommendation card.
 * Background uses PHASE_COLORS[phase].fill; "This week" label uses the paired dark text color.
 * Client-only display component; parent passes phase and action string.
 */

import React from "react";
import type { CyclePhase } from "@/lib/cycle/types";
import { PHASE_COLORS } from "@/lib/cycle/phase-colors";

export interface ActionCardProps {
  phase: CyclePhase;
  action: string;
}

export function ActionCard({ phase, action }: ActionCardProps) {
  const colors = PHASE_COLORS[phase];

  return (
    <div
      role="region"
      aria-label="Weekly recommendation"
      aria-live="polite"
      className="rounded-2xl p-5"
      style={{ backgroundColor: colors.fill }}
    >
      <p
        className="text-xs font-medium uppercase tracking-wide"
        style={{ color: colors.text }}
      >
        This week
      </p>
      <p className="mt-1 text-lg text-neutral-800 leading-relaxed">{action}</p>
    </div>
  );
}
