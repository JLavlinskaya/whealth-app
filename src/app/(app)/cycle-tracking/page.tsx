"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useCycleParams } from "@/components/providers/CycleParamsProvider";
import { todayISO, buildDateRange, formatDDMM } from "@/lib/cycle/date";
import { getMarkedDays, setMarkedDays, MARKED_DAYS_CHANGED_EVENT } from "@/lib/cycle/marked-days-store";
import { getCalendarBounds } from "@/lib/cycle/calendar-bounds";
import { recalcOnMarkUnmarkWithStore } from "@/lib/cycle/recalc";
import { submitFirstPeriodOnboarding } from "@/lib/cycle/first-period-submit";
import {
  boundsToYearMonthRange,
  clampYearMonthToBounds,
  addMonthToYearMonth,
  compareYearMonth,
  type YearMonth,
} from "@/lib/cycle/calendar-navigation";
import { MonthGrid } from "@/components/calendar/MonthGrid";

const CYCLE_LENGTH_MIN = 21;
const CYCLE_LENGTH_MAX = 45;
const PERIOD_LENGTH_MAX = 10;

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** Month 1–12; out-of-range yields "?" for defensive display. */
function formatMonthYear(year: number, month: number): string {
  const name = month >= 1 && month <= 12 ? MONTH_NAMES[month - 1] : "?";
  return `${name} ${year}`;
}

function currentYearMonth(): YearMonth {
  const d = new Date();
  return { year: d.getFullYear(), month: d.getMonth() + 1 };
}

export default function CycleTrackingPage() {
  const router = useRouter();
  const { params, refetch } = useCycleParams();
  const [displayMonth, setDisplayMonth] = useState(currentYearMonth);
  const [boundsRange, setBoundsRange] = useState<{
    start: YearMonth;
    end: YearMonth;
  } | null>(null);
  const [markedDays, setMarkedDaysState] = useState<string[]>([]);
  const [periodStart, setPeriodStart] = useState<string | null>(null);
  const [periodEnd, setPeriodEnd] = useState<string | null>(null);
  const [cycleLength, setCycleLength] = useState<number | "">("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const isReturningUser = Boolean(params?.onboardingCompletedAt);

  // Load marked days on mount and when calendar/history refresh (Story 12.3).
  useEffect(() => {
    setMarkedDaysState(getMarkedDays());
  }, []);

  // When marked days or history depth change (e.g. from History modal), refresh so calendar bounds stay consistent (Story 13.3).
  useEffect(() => {
    const handler = () => setMarkedDaysState(getMarkedDays());
    window.addEventListener(MARKED_DAYS_CHANGED_EVENT, handler);
    return () => window.removeEventListener(MARKED_DAYS_CHANGED_EVENT, handler);
  }, []);

  // Calendar bounds from Epic 11 (Story 12.2). Re-run when marked days change so bounds can expand. Only set state when range actually changes.
  useEffect(() => {
    const next = boundsToYearMonthRange(getCalendarBounds(markedDays));
    setBoundsRange((prev) => {
      if (
        !prev ||
        compareYearMonth(prev.start, next.start) !== 0 ||
        compareYearMonth(prev.end, next.end) !== 0
      ) {
        return next;
      }
      return prev;
    });
  }, [markedDays]);

  // Clamp displayMonth when bounds load (once); omit displayMonth from deps to avoid re-clamping on every navigation.
  useEffect(() => {
    if (!boundsRange) return;
    const clamped = clampYearMonthToBounds(
      displayMonth,
      boundsRange.start,
      boundsRange.end
    );
    if (
      compareYearMonth(displayMonth, clamped) !== 0
    ) {
      setDisplayMonth(clamped);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- Clamp only when bounds load, not when displayMonth changes.
  }, [boundsRange]);

  const canGoPrev =
    boundsRange &&
    compareYearMonth(displayMonth, boundsRange.start) > 0;
  const canGoNext =
    boundsRange &&
    compareYearMonth(displayMonth, boundsRange.end) < 0;

  function goToToday() {
    const current = currentYearMonth();
    if (boundsRange) {
      setDisplayMonth(
        clampYearMonthToBounds(current, boundsRange.start, boundsRange.end)
      );
    } else {
      setDisplayMonth(current);
    }
  }

  function goToPrevMonth() {
    if (!boundsRange) return;
    const prev = addMonthToYearMonth(
      displayMonth.year,
      displayMonth.month,
      -1
    );
    setDisplayMonth(
      clampYearMonthToBounds(prev, boundsRange.start, boundsRange.end)
    );
  }

  function goToNextMonth() {
    if (!boundsRange) return;
    const next = addMonthToYearMonth(
      displayMonth.year,
      displayMonth.month,
      1
    );
    setDisplayMonth(
      clampYearMonthToBounds(next, boundsRange.start, boundsRange.end)
    );
  }

  const todayIso = useMemo(() => todayISO(), []);

  const selectedRange = useMemo(
    () => (periodStart ? buildDateRange(periodStart, periodEnd) : []),
    [periodStart, periodEnd]
  );

  function handleOnboardingDayClick(date: string) {
    setError(null);
    if (date > todayIso) return;
    if (!periodStart || (periodStart && periodEnd)) {
      setPeriodStart(date);
      setPeriodEnd(null);
    } else {
      if (date >= periodStart) {
        setPeriodEnd(date);
      } else {
        setPeriodStart(date);
        setPeriodEnd(null);
      }
    }
  }

  function handleDayClick(date: string) {
    const isMarked = markedDays.includes(date);
    setError(null);
    try {
      recalcOnMarkUnmarkWithStore(date, isMarked ? "unmark" : "mark");
      setMarkedDaysState(getMarkedDays());
    } catch {
      setError("Could not save. Try again.");
    }
  }

  const calendarSection = (
    <section className="mb-6" aria-label="Calendar month">
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 rounded-t-lg border border-b-0 border-neutral-200 bg-neutral-50 px-3 py-2">
        <button
          type="button"
          onClick={goToPrevMonth}
          disabled={!canGoPrev}
          aria-label="Previous month"
          className="rounded px-2 py-1 text-sm font-medium text-neutral-700 hover:bg-neutral-200 disabled:opacity-40 disabled:hover:bg-transparent"
        >
          ←
        </button>
        <span className="min-w-[8rem] text-center text-sm font-medium text-neutral-800" aria-live="polite">
          {formatMonthYear(displayMonth.year, displayMonth.month)}
        </span>
        <button
          type="button"
          onClick={goToToday}
          aria-label="Go to current month"
          className="rounded px-2 py-1 text-sm font-medium text-neutral-900 hover:bg-neutral-200"
        >
          Today
        </button>
        <button
          type="button"
          onClick={goToNextMonth}
          disabled={!canGoNext}
          aria-label="Next month"
          className="rounded px-2 py-1 text-sm font-medium text-neutral-700 hover:bg-neutral-200 disabled:opacity-40 disabled:hover:bg-transparent"
        >
          →
        </button>
      </div>
      <MonthGrid
        year={displayMonth.year}
        month={displayMonth.month}
        markedDays={isReturningUser ? markedDays : selectedRange}
        todayIso={todayIso}
        onDayClick={isReturningUser ? handleDayClick : handleOnboardingDayClick}
        className="rounded-b-lg border border-neutral-200 bg-white p-3"
      />
    </section>
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    setSubmitting(true);
    try {
      const result = await submitFirstPeriodOnboarding({
        selectedRange,
        cycleLength,
        hasOnboardingCompletedAt: Boolean(params?.onboardingCompletedAt),
        periodLengthMax: PERIOD_LENGTH_MAX,
        persistMarkedDays: setMarkedDays,
        saveCycleParams: async (body) => {
          const res = await fetch("/api/me/cycle", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          });
          const data = await res.json().catch(() => ({}));
          return {
            ok: res.ok,
            message: data?.error?.message,
          };
        },
      });
      if (!result.ok) {
        setError(result.message);
        return;
      }

      await refetch();
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (isReturningUser && params) {
    return (
      <div className="mx-auto max-w-md p-8">
        {calendarSection}
        <h1 className="text-xl font-semibold text-neutral-900">
          Cycle tracking
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Mark days on the calendar to track your period. Your data stays private and is only used on your devices.
        </p>
        <p className="mt-4 text-sm text-neutral-700">
          Tap a day to mark or unmark it as a period day. View your cycle history in the account menu.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md p-8">
      {calendarSection}
      <h1 className="text-xl font-semibold text-neutral-900">
        Set up cycle tracking
      </h1>
      <p className="mt-1 text-sm text-neutral-600">
        Select your most recent period on the calendar, then enter your usual cycle length. Your data stays private and on this device only.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <p className="text-sm font-medium text-neutral-700">
            When was your last period?
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            Tap the first day, then the last day of your most recent period on the calendar above.
          </p>
          <div className="mt-2 flex items-center gap-2">
            {!periodStart && (
              <span className="text-sm text-neutral-400">No dates selected</span>
            )}
            {periodStart && !periodEnd && (
              <span className="text-sm text-neutral-600">
                Start: {formatDDMM(periodStart)} — now tap the last day
              </span>
            )}
            {periodStart && periodEnd && (
              <span className="text-sm font-medium text-neutral-900">
                {formatDDMM(periodStart)} – {formatDDMM(periodEnd)} ({selectedRange.length}{" "}
                {selectedRange.length === 1 ? "day" : "days"})
              </span>
            )}
            {periodStart && (
              <button
                type="button"
                onClick={() => {
                  setPeriodStart(null);
                  setPeriodEnd(null);
                }}
                className="text-xs text-neutral-500 underline hover:text-neutral-700"
              >
                Clear
              </button>
            )}
          </div>
          {selectedRange.length > PERIOD_LENGTH_MAX && (
            <p className="mt-2 text-xs font-medium text-amber-700" role="status">
              Selected period is {selectedRange.length} days — maximum allowed is {PERIOD_LENGTH_MAX}.
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="cycleLength"
            className="block text-sm font-medium text-neutral-700"
          >
            Usual cycle length (days)
          </label>
          <input
            id="cycleLength"
            type="number"
            min={CYCLE_LENGTH_MIN}
            max={CYCLE_LENGTH_MAX}
            required
            placeholder={`e.g. 28`}
            value={cycleLength}
            onChange={(e) => {
              const v = e.target.value;
              if (v === "") { setCycleLength(""); return; }
              const parsed = parseInt(v, 10);
              setCycleLength(Number.isNaN(parsed) ? "" : parsed);
            }}
            className="mt-1 block w-full rounded-md border border-neutral-300 px-3 py-2 text-neutral-900 shadow-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
          />
          <p className="mt-1 text-xs text-neutral-500">
            Between {CYCLE_LENGTH_MIN} and {CYCLE_LENGTH_MAX} days
          </p>
        </div>

        {error && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || selectedRange.length === 0}
          className="w-full rounded-md bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
        >
          {submitting ? "Saving…" : "Save and continue"}
        </button>
      </form>
    </div>
  );
}
