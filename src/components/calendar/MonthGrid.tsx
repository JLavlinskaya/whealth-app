"use client";

/**
 * Calendar month grid: week start Monday, dates shown as DD (Story 12.1).
 * Day cells: click to mark/unmark; today = ring, menstrual = filled circle (Story 12.3).
 */

import React from "react";
import { getMonthWeeks, formatDayDD } from "@/lib/cycle/calendar-month";

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export type MonthGridProps = {
  year: number;
  month: number;
  className?: string;
  /** Marked (menstrual) days YYYY-MM-DD; used for filled circle styling and toggle. */
  markedDays?: string[];
  /** Today as YYYY-MM-DD; used for ring styling. */
  todayIso?: string;
  /** Called when user taps a day; receives YYYY-MM-DD. */
  onDayClick?: (date: string) => void;
};

export function MonthGrid({
  year,
  month,
  className = "",
  markedDays = [],
  todayIso,
  onDayClick,
}: MonthGridProps) {
  const weeks = getMonthWeeks(year, month);
  const markedSet = new Set(markedDays);
  const isClickable = typeof onDayClick === "function";

  return (
    <div className={className} role="grid" aria-label={`Calendar ${year}-${String(month).padStart(2, "0")}`}>
      <div className="grid grid-cols-7 gap-px" role="row">
        {WEEKDAY_LABELS.map((label) => (
          <div
            key={label}
            className="py-1 text-center text-xs font-medium text-neutral-500"
            role="columnheader"
          >
            {label}
          </div>
        ))}
      </div>
      {weeks.map((row, rowIndex) => (
        <div key={rowIndex} className="grid grid-cols-7 gap-px" role="row">
          {row.map((cell, colIndex) => {
            if (!cell) {
              return (
                <div
                  key={`empty-${rowIndex}-${colIndex}`}
                  className="min-h-9 flex items-center justify-center text-sm text-neutral-400"
                  role="gridcell"
                />
              );
            }
            const isToday = todayIso !== undefined && cell === todayIso;
            const isMarked = markedSet.has(cell);
            const label = formatDayDD(cell);
            const ringOrFill =
              isMarked ? (
                <span className="absolute inset-0 flex items-center justify-center" aria-hidden>
                  <span className="h-8 w-8 rounded-full bg-rose-500" />
                </span>
              ) : isToday ? (
                <span className="absolute inset-0 flex items-center justify-center" aria-hidden>
                  <span className="h-8 w-8 rounded-full border-2 border-rose-500 bg-transparent" />
                </span>
              ) : null;
            const content = (
              <>
                {ringOrFill}
                <span className={isMarked ? "relative z-10 text-white font-bold" : "relative z-10"}>{label}</span>
              </>
            );
            if (isClickable) {
              return (
                <div key={cell} className="min-h-9 flex items-center justify-center" role="gridcell">
                  <button
                    type="button"
                    onClick={() => onDayClick!(cell)}
                    aria-label={`${label}${isMarked ? ", marked as menstrual" : ""}${isToday ? ", today" : ""}`}
                    aria-pressed={isMarked}
                    className="relative flex min-h-9 min-w-9 items-center justify-center rounded text-sm text-neutral-900 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-rose-400"
                  >
                    {content}
                  </button>
                </div>
              );
            }
            return (
              <div
                key={cell}
                className="relative flex min-h-9 min-w-9 items-center justify-center text-sm text-neutral-900"
                role="gridcell"
              >
                {content}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
