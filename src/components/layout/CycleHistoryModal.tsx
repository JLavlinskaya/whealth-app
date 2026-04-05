"use client";

import React, { useEffect, useRef, useState } from "react";
import { getMarkedDays, getHistoryDepth, setHistoryDepth, MARKED_DAYS_CHANGED_EVENT } from "@/lib/cycle/marked-days-store";
import { deriveCyclesFromMarkedDays } from "@/lib/cycle/derive-cycles";
import { formatDDMM } from "@/lib/cycle/date";

/** History depth options for user setting (Story 13.3). null = show all. */
const DEPTH_OPTIONS: { value: number | null; label: string }[] = [
  { value: null, label: "All" },
  { value: 6, label: "6 months" },
  { value: 12, label: "12 months" },
];

type CycleHistoryModalProps = {
  isOpen: boolean;
  onClose: () => void;
  /** Optional: element to return focus to when modal closes (e.g. History button). */
  returnFocusRef?: React.RefObject<HTMLButtonElement | null>;
};

/**
 * Modal showing cycle history as one row per cycle (Story 13.1). Data from derived cycles (Epic 11), not stored history.
 * Pop-up from account drawer (Epic 9). Refreshes when modal opens and when marked days change (Story 13.2).
 * History depth user setting (Story 13.3): show All / 6 / 12 months; getMarkedDays already filters by depth.
 * No data sent to server.
 */
export function CycleHistoryModal({ isOpen, onClose, returnFocusRef }: CycleHistoryModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  /** Incremented when marked days change so we re-read and re-render (Story 13.2). */
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
      returnFocusRef?.current?.focus();
    };
  }, [isOpen, onClose, returnFocusRef]);

  // Subscribe to marked-days changes when modal is open so history view refreshes (Story 13.2).
  useEffect(() => {
    if (!isOpen) return;
    const handleMarkedDaysChanged = () => setRefreshTrigger((k) => k + 1);
    window.addEventListener(MARKED_DAYS_CHANGED_EVENT, handleMarkedDaysChanged);
    return () => window.removeEventListener(MARKED_DAYS_CHANGED_EVENT, handleMarkedDaysChanged);
  }, [isOpen]);

  if (!isOpen) return null;

  // Re-read on every render when open (fresh on open) and when refreshTrigger updates (reactive to store changes).
  const markedDays = getMarkedDays();
  const derivedCycles = deriveCyclesFromMarkedDays(markedDays);
  // Story 17.5: display most recent cycle first (UI only; keep derivation logic chronological for other consumers).
  // Avoid sorting work for 0–1 rows, and keep ordering deterministic with a tie-breaker.
  const cyclesForDisplay =
    derivedCycles.length <= 1
      ? derivedCycles
      : [...derivedCycles].sort((a, b) => {
          const byStart = b.cycleStart.localeCompare(a.cycleStart);
          if (byStart !== 0) return byStart;
          return b.cycleEnd.localeCompare(a.cycleEnd);
        });
  const currentDepth = getHistoryDepth();
  /** Normalize to allowed option so select never shows a value with no matching option (e.g. stale 24). */
  const depthForSelect: number | null = currentDepth === 6 || currentDepth === 12 ? currentDepth : null;

  function handleDepthChange(value: number | null) {
    setHistoryDepth(value);
    setRefreshTrigger((k) => k + 1);
  }

  return (
    <>
      <button
        type="button"
        aria-label="Close cycle history"
        className="fixed inset-0 z-[60] bg-black/40"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-label="Cycle history"
        className="fixed left-1/2 top-1/2 z-[70] w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white p-5 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
          <h2 className="text-lg font-semibold text-neutral-900">Cycle history</h2>
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close"
            className="p-2 rounded-md text-neutral-600 hover:bg-neutral-100"
            onClick={onClose}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="mt-3 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="history-depth" className="text-sm font-medium text-neutral-700">
              Show:
            </label>
            <select
              id="history-depth"
              value={depthForSelect ?? ""}
              onChange={(e) => {
                const v = e.target.value;
                handleDepthChange(v === "" ? null : Number(v));
              }}
              className="rounded-md border border-neutral-300 bg-white px-2 py-1 text-sm text-neutral-800"
              aria-label="How far back to show history"
            >
              {DEPTH_OPTIONS.map((opt) => (
                <option key={opt.label} value={opt.value ?? ""}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-2 max-h-64 overflow-y-auto">
          {derivedCycles.length === 0 ? (
            <p className="text-sm text-neutral-500">No cycle history yet. Mark days on the calendar or import from Apple Health to add data.</p>
          ) : (
            <table className="w-full text-sm text-neutral-700 border-collapse" aria-label="Cycle history: one row per cycle with start and end dates">
              <thead>
                <tr className="border-b border-neutral-200 text-left text-neutral-500 font-medium">
                  <th scope="col" className="py-2 pr-2">Cycle start</th>
                  <th scope="col" className="py-2 pr-2">Cycle end</th>
                  <th scope="col" className="py-2 pr-2">Period start</th>
                  <th scope="col" className="py-2">Period end</th>
                </tr>
              </thead>
              <tbody>
                {cyclesForDisplay.map((cycle, i) => (
                  <tr key={`${cycle.cycleStart}-${cycle.cycleEnd}-${i}`} className="border-b border-neutral-100">
                    <td className="py-2 pr-2">{formatDDMM(cycle.cycleStart)}</td>
                    <td className="py-2 pr-2">{formatDDMM(cycle.cycleEnd)}</td>
                    <td className="py-2 pr-2">{formatDDMM(cycle.periodStart)}</td>
                    <td className="py-2">{formatDDMM(cycle.periodEnd)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
