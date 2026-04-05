"use client";

import React, { useState, useCallback } from "react";
import type { ImportedCycle } from "@/lib/cycle/types";
import { formatDDMM, daysBetween, isValidDateString } from "@/lib/cycle/date";

export type ImportReviewEditProps = {
  /** Parsed cycle data from Apple Health import. */
  initialData: ImportedCycle[];
  /** Called when user confirms; receives the (possibly edited) cycles. */
  onConfirm: (cycles: ImportedCycle[]) => void;
  /** Called when user cancels; no data is written. */
  onCancel: () => void;
};

/**
 * Review table for imported Apple Health cycle data (Story 19.1).
 * Displays each ImportedCycle as a row with status indicators.
 * Editing and deletion added in Stories 19.2 and 19.3.
 */
export function ImportReviewEdit({
  initialData,
  onConfirm,
  onCancel,
}: ImportReviewEditProps) {
  const [cycles, setCycles] = useState<ImportedCycle[]>(initialData);

  const handlePeriodLengthChange = useCallback(
    (index: number, value: number) => {
      setCycles((prev) =>
        prev.map((c, i) => (i === index ? { ...c, periodLength: value } : c))
      );
    },
    []
  );

  const handleCycleEndChange = useCallback(
    (index: number, value: string) => {
      if (!isValidDateString(value)) return;
      setCycles((prev) => {
        const cycle = prev[index];
        if (value < cycle.cycleStart) return prev;
        // Prevent overlap: cycleEnd must not reach or cross another cycle's start
        const hasOverlap = prev.some(
          (c, j) => j !== index && c.cycleStart > cycle.cycleStart && value >= c.cycleStart
        );
        if (hasOverlap) return prev;
        return prev.map((c, j) =>
          j === index ? { ...c, cycleEnd: value } : c
        );
      });
    },
    []
  );

  const handleDelete = useCallback((index: number) => {
    setCycles((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleConfirm = useCallback(() => {
    if (cycles.length === 0) return;
    onConfirm(cycles);
  }, [cycles, onConfirm]);

  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-4">
      <h3 className="text-sm font-medium text-neutral-700">
        Review imported cycles
      </h3>
      <p className="mt-1 text-xs text-neutral-500">
        Check the parsed data below, then confirm to import.
      </p>

      {cycles.length === 0 ? (
        <p className="mt-4 text-sm text-neutral-500">No cycles to import.</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table
            className="w-full text-sm text-neutral-700 border-collapse"
            aria-label="Imported cycle data for review"
          >
            <thead>
              <tr className="border-b border-neutral-200 text-left text-neutral-500 font-medium">
                <th scope="col" className="py-2 pr-2">Start</th>
                <th scope="col" className="py-2 pr-2">Period</th>
                <th scope="col" className="py-2 pr-2">Cycle</th>
                <th scope="col" className="py-2 pr-2">End</th>
                <th scope="col" className="py-2">Status</th>
                <th scope="col" className="py-2"><span className="sr-only">Delete</span></th>
              </tr>
            </thead>
            <tbody>
              {cycles.map((cycle, i) => {
                const isOngoing = cycle.cycleEnd === null;
                const cycleLength = isOngoing
                  ? null
                  : daysBetween(cycle.cycleStart, cycle.cycleEnd!) + 1;

                return (
                  <tr
                    key={cycle.cycleStart}
                    className="border-b border-neutral-100"
                  >
                    <td className="py-2 pr-2">{formatDDMM(cycle.cycleStart)}</td>
                    <td className="py-2 pr-2">
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={cycle.periodLength}
                        onChange={(e) => {
                          const v = parseInt(e.target.value, 10);
                          if (v >= 1 && v <= 10) handlePeriodLengthChange(i, v);
                        }}
                        className="text-sm w-12 min-h-[44px] text-center border border-neutral-200 rounded"
                        aria-label={`Period length for cycle starting ${cycle.cycleStart}`}
                      />
                    </td>
                    <td className="py-2 pr-2">
                      {cycleLength !== null ? cycleLength : (
                        <span className="text-neutral-400">&mdash;</span>
                      )}
                    </td>
                    <td className="py-2 pr-2">
                      {isOngoing ? (
                        <span className="text-neutral-400">&mdash;</span>
                      ) : (
                        <input
                          type="date"
                          value={cycle.cycleEnd!}
                          onChange={(e) => handleCycleEndChange(i, e.target.value)}
                          min={cycle.cycleStart}
                          className="text-sm min-h-[44px] border border-neutral-200 rounded"
                          aria-label={`Cycle end for cycle starting ${cycle.cycleStart}`}
                        />
                      )}
                    </td>
                    <td className="py-2">
                      {isOngoing ? (
                        <span className="text-amber-600 text-xs font-medium">Ongoing</span>
                      ) : (
                        <span className="text-green-600 text-xs font-medium">Complete</span>
                      )}
                    </td>
                    <td className="py-2 pl-1">
                      <button
                        type="button"
                        aria-label="Delete row"
                        onClick={() => handleDelete(i)}
                        className="min-h-[44px] min-w-[44px] text-neutral-400 hover:text-red-500 text-lg leading-none"
                      >
                        &times;
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-4 flex flex-col gap-3">
        <button
          type="button"
          onClick={handleConfirm}
          disabled={cycles.length === 0}
          className="w-full min-h-[44px] rounded-md bg-neutral-800 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700 disabled:opacity-50 disabled:hover:bg-neutral-800"
        >
          Confirm import ({cycles.length} cycle{cycles.length !== 1 ? "s" : ""})
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="w-full min-h-[44px] rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
