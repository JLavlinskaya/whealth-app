"use client";

/**
 * Story 23.1 + 24.1 — PhaseContextRow: compact phase indicator for the dashboard.
 * Shows a 52px desaturated PhaseWheel, phase name, day number, and a ? button
 * with a popover showing a plain-language phase descriptor.
 */

import React, { useState, useRef, useEffect } from "react";
import type { CyclePhase } from "@/lib/cycle/types";
import { formatPhaseName } from "@/lib/cycle/format";
import { PHASE_DESCRIPTORS } from "@/lib/cycle/phase-colors";
import { PhaseWheel } from "./PhaseWheel";

export interface PhaseContextRowProps {
  phase: CyclePhase;
  cycleDay: number;
}

export function PhaseContextRow({ phase, cycleDay }: PhaseContextRowProps) {
  const phaseName = formatPhaseName(phase);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Click-outside and Escape dismiss popover
  useEffect(() => {
    if (!popoverOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target as Node)
      ) {
        setPopoverOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setPopoverOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [popoverOpen]);

  return (
    <div
      role="region"
      className="flex items-center gap-3"
      aria-label={`Current phase: ${phaseName}, day ${cycleDay}`}
    >
      <PhaseWheel
        phase={phase}
        cycleDay={cycleDay}
        size={52}
        showNumber={false}
        desaturated
      />
      <div className="flex-1 min-w-0">
        <p className="text-base font-semibold text-neutral-800">{phaseName}</p>
        <p className="text-xs text-neutral-400">Day {cycleDay}</p>
      </div>
      <div className="relative">
        <button
          ref={buttonRef}
          type="button"
          className="flex h-7 w-7 items-center justify-center rounded-full border border-neutral-200 text-sm text-neutral-400 hover:bg-neutral-50"
          aria-label={`What is ${phaseName} phase?`}
          aria-expanded={popoverOpen}
          aria-controls="phase-descriptor-popover"
          onClick={() => setPopoverOpen((o) => !o)}
        >
          ?
        </button>
        {popoverOpen && (
          <div
            ref={popoverRef}
            id="phase-descriptor-popover"
            className="absolute right-0 top-full mt-2 w-64 rounded-lg border border-neutral-200 bg-white p-3 text-sm text-gray-800 shadow-md z-10"
          >
            {PHASE_DESCRIPTORS[phase]}
          </div>
        )}
      </div>
    </div>
  );
}
