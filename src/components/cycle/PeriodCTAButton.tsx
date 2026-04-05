"use client";

/**
 * Story 23.3 — PeriodCTAButton: start/end period from the dashboard.
 * Checks if today is a marked day to determine label and action.
 */

import React from "react";
import { todayISO } from "@/lib/cycle/date";
import { recalcOnMarkUnmarkWithStore } from "@/lib/cycle/recalc";

export interface PeriodCTAButtonProps {
  markedDays: string[];
}

export function PeriodCTAButton({ markedDays }: PeriodCTAButtonProps) {
  const today = todayISO();
  const periodActive = markedDays.includes(today);

  const label = periodActive ? "End period" : "Start period";
  const ariaLabel = periodActive ? "End period today" : "Start period today";

  function handleClick() {
    recalcOnMarkUnmarkWithStore(today, periodActive ? "unmark" : "mark");
  }

  return (
    <button
      type="button"
      className="bg-neutral-50 border border-neutral-200 rounded-xl py-3 min-h-[44px] text-sm text-neutral-600 w-full hover:bg-neutral-100"
      aria-label={ariaLabel}
      onClick={handleClick}
    >
      {label}
    </button>
  );
}
