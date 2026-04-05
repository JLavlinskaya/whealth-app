/**
 * Integration test: onboarding submit → marked days persisted → calendar sees them → history derives correct cycle.
 * Covers the full Story 14.1 + 14.2 data flow in one place.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { submitFirstPeriodOnboarding } from "./first-period-submit";
import { deriveCyclesFromMarkedDays } from "./derive-cycles";
import { MonthGrid } from "@/components/calendar/MonthGrid";

describe("Onboarding → Calendar → History integration (Story 14.1 + 14.2)", () => {
  let persistedMarkedDays: string[] = [];

  beforeEach(() => {
    persistedMarkedDays = [];
  });

  it("full flow: onboarding submit persists days, calendar renders them, history derives one cycle", async () => {
    const selectedRange = ["2026-02-10", "2026-02-11", "2026-02-12", "2026-02-13"];
    const persistMarkedDays = vi.fn((dates: string[]) => {
      persistedMarkedDays = dates;
    });
    const saveCycleParams = vi.fn().mockResolvedValue({ ok: true });

    // Step 1: Submit onboarding
    const result = await submitFirstPeriodOnboarding({
      selectedRange,
      cycleLength: 30,
      hasOnboardingCompletedAt: false,
      periodLengthMax: 10,
      persistMarkedDays,
      saveCycleParams,
    });

    expect(result).toEqual({ ok: true });
    expect(persistMarkedDays).toHaveBeenCalledWith(selectedRange);

    // Step 2: Calendar renders the persisted days as marked
    const html = renderToStaticMarkup(
      React.createElement(MonthGrid, {
        year: 2026,
        month: 2,
        markedDays: persistedMarkedDays,
        todayIso: "2026-02-15",
        onDayClick: () => {},
      })
    );

    const markedCircles = (html.match(/bg-rose-500/g) || []).length;
    expect(markedCircles).toBe(selectedRange.length);

    const pressedButtons = (html.match(/aria-pressed="true"/g) || []).length;
    expect(pressedButtons).toBe(selectedRange.length);

    // Step 3: History derives one cycle from the same marked days
    const derived = deriveCyclesFromMarkedDays(persistedMarkedDays);
    expect(derived).toHaveLength(1);
    expect(derived[0]).toMatchObject({
      periodStart: "2026-02-10",
      periodEnd: "2026-02-13",
      cycleStart: "2026-02-10",
      cycleEnd: "2026-02-13",
    });
  });

  it("failed API save prevents downstream data: no marked days, no history", async () => {
    const selectedRange = ["2026-02-10", "2026-02-11"];
    const persistMarkedDays = vi.fn((dates: string[]) => {
      persistedMarkedDays = dates;
    });
    const saveCycleParams = vi.fn().mockResolvedValue({ ok: false, message: "fail" });

    const result = await submitFirstPeriodOnboarding({
      selectedRange,
      cycleLength: 28,
      hasOnboardingCompletedAt: false,
      periodLengthMax: 10,
      persistMarkedDays,
      saveCycleParams,
    });

    expect(result.ok).toBe(false);
    expect(persistMarkedDays).not.toHaveBeenCalled();
    expect(persistedMarkedDays).toEqual([]);

    // No data → no derived cycles
    const derived = deriveCyclesFromMarkedDays(persistedMarkedDays);
    expect(derived).toHaveLength(0);
  });
});
