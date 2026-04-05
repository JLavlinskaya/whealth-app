"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useCycleParams } from "@/components/providers/CycleParamsProvider";
import { getCycleState } from "@/lib/cycle/phase";
import { getWeeklyAction } from "@/lib/cycle/actions";
import { getSimpleAnalytics } from "@/lib/cycle/analytics";
import { PhaseContextRow } from "@/components/cycle/PhaseContextRow";
import { ActionCard } from "@/components/cycle/ActionCard";
import { PeriodCTAButton } from "@/components/cycle/PeriodCTAButton";
import { getMarkedDays, MARKED_DAYS_CHANGED_EVENT } from "@/lib/cycle/marked-days-store";
import { deriveCyclesFromMarkedDays } from "@/lib/cycle/derive-cycles";
import { buildParamsFromHistory } from "@/lib/cycle/params-from-history";

function formatDaysUntil(days: number): string {
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days > 0) return `In ${days} days`;
  if (days === -1) return "Yesterday";
  return `${-days} days ago`;
}

export default function DashboardPage() {
  const { params } = useCycleParams();
  const [markedDays, setMarkedDays] = useState<string[]>([]);

  useEffect(() => {
    setMarkedDays(getMarkedDays());
  }, []);

  useEffect(() => {
    const handler = () => setMarkedDays(getMarkedDays());
    window.addEventListener(MARKED_DAYS_CHANGED_EVENT, handler);
    return () => window.removeEventListener(MARKED_DAYS_CHANGED_EVENT, handler);
  }, []);

  // Use history (derived cycles from marked days) as primary; fall back to API params when no marked days.
  // Must be declared before any early return to avoid conditional hook calls.
  const derivedCycles = useMemo(
    () => deriveCyclesFromMarkedDays(markedDays),
    [markedDays]
  );
  const effectiveParams = useMemo(() => {
    if (!params) return null;
    return buildParamsFromHistory(derivedCycles, params) ?? params;
  }, [derivedCycles, params]);

  if (!effectiveParams) {
    return (
      <div className="px-5 pt-6 pb-8">
        <p className="text-gray-800">Taking you to cycle tracking…</p>
      </div>
    );
  }

  const state = getCycleState(effectiveParams);
  const action = getWeeklyAction(state.phase);
  const analytics = getSimpleAnalytics(effectiveParams);

  return (
    <div className="px-5 pt-6 pb-8">
      <section aria-label="Current phase">
        <PhaseContextRow phase={state.phase} cycleDay={state.cycleDay} />
        {state.isPastTypicalEnd && (
          <p className="mt-2 text-sm text-amber-700">
            Past typical cycle end. Has your period started?
          </p>
        )}
      </section>

      <div className="mt-4">
        <ActionCard phase={state.phase} action={action} />
      </div>

      <div className="mt-4">
        <PeriodCTAButton markedDays={markedDays} />
      </div>

      <section aria-label="Cycle insights" className="mt-6 rounded-lg border border-neutral-200 bg-white p-5">
        <h2 className="text-sm font-medium text-neutral-500">Cycle insights</h2>
        <ul className="mt-2 space-y-1 text-sm text-gray-800">
          <li>Typical cycle length: {analytics.cycleLength} days</li>
          {analytics.nextExpectedPeriod != null &&
            analytics.daysUntilNextPeriod != null && (
              <li>
                Next expected period: {analytics.nextExpectedPeriod} (
                {formatDaysUntil(analytics.daysUntilNextPeriod)})
              </li>
            )}
        </ul>
      </section>
    </div>
  );
}
