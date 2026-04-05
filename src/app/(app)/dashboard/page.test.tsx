/**
 * Dashboard page tests: Direction D layout — PhaseContextRow, ActionCard, PeriodCTAButton,
 * Cycle insights. No heading, px-5 padding, no text-neutral-900.
 * Updated for Story 23.4.
 */

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { useCycleParams } from "@/components/providers/CycleParamsProvider";
import * as analyticsModule from "@/lib/cycle/analytics";
import DashboardPage from "./page";

// Use yesterday as lastPeriodStart so getCycleState always returns menstrual phase (day 2).
// periodLength=5 means days 1–5 are menstrual; anchoring to yesterday keeps tests stable.
const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
const mockParams = {
  lastPeriodStart: yesterday,
  cycleLength: 28,
  periodLength: 5,
};

vi.mock("@/components/providers/CycleParamsProvider", () => ({
  useCycleParams: vi.fn(),
}));

describe("Dashboard page", () => {
  beforeEach(() => {
    vi.mocked(useCycleParams).mockReturnValue({ params: mockParams });
  });

  it("uses px-5 horizontal padding (Direction D layout)", () => {
    const html = renderToStaticMarkup(React.createElement(DashboardPage));
    expect(html).toContain("px-5");
  });

  it("does not render a Dashboard heading (Direction D: phase is the hero)", () => {
    const html = renderToStaticMarkup(React.createElement(DashboardPage));
    expect(html).not.toContain("<h1");
    expect(html).not.toContain("Dashboard");
  });

  it("renders PhaseContextRow with phase name, day number, and PhaseWheel", () => {
    const html = renderToStaticMarkup(React.createElement(DashboardPage));
    expect(html).toMatch(/Current phase: Menstruation, day \d+/);
    expect(html).toContain("Menstruation");
    expect(html).toMatch(/Day \d+/);
    expect(html).toContain('role="img"');
    expect(html).toContain('width="52"');
    expect(html).toContain('height="52"');
  });

  it("renders ? button in PhaseContextRow", () => {
    const html = renderToStaticMarkup(React.createElement(DashboardPage));
    expect(html).toContain("What is Menstruation phase?");
  });

  it("renders Current phase section with aria-label", () => {
    const html = renderToStaticMarkup(React.createElement(DashboardPage));
    expect(html).toContain('aria-label="Current phase"');
  });

  it("renders ActionCard with phase-colored background and weekly action", () => {
    const html = renderToStaticMarkup(React.createElement(DashboardPage));
    expect(html).toContain("This week");
    expect(html).toMatch(/Add one .+ and .+/);
    expect(html).toContain('aria-label="Weekly recommendation"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain("#f2b3bc");
  });

  it("renders PeriodCTAButton", () => {
    const html = renderToStaticMarkup(React.createElement(DashboardPage));
    expect(html).toContain("Start period");
    expect(html).toContain('aria-label="Start period today"');
  });

  it("renders PeriodCTAButton after ActionCard in DOM order (AC #2)", () => {
    const html = renderToStaticMarkup(React.createElement(DashboardPage));
    const actionCardPos = html.indexOf("This week");
    const ctaPos = html.indexOf("Start period");
    expect(actionCardPos).toBeGreaterThan(-1);
    expect(ctaPos).toBeGreaterThan(actionCardPos);
  });

  it("does not render CycleTimeline phase chips (AC #3)", () => {
    const html = renderToStaticMarkup(React.createElement(DashboardPage));
    expect(html).not.toContain('aria-label="Cycle phases"');
  });

  it("renders Cycle insights section with typical cycle length", () => {
    const html = renderToStaticMarkup(React.createElement(DashboardPage));
    expect(html).toContain("Cycle insights");
    expect(html).toContain("Typical cycle length: 28 days");
  });

  it("does not contain text-neutral-900 or #1a1a1a (Story 23.4 AC #4 — explicit prohibitions)", () => {
    // AC #4 prohibits neutral-900 and #1a1a1a. amber-700 (warning) and neutral-500 (label)
    // are intentional design choices not covered by this prohibition.
    const html = renderToStaticMarkup(React.createElement(DashboardPage));
    expect(html).not.toContain("neutral-900");
    expect(html).not.toContain("#1a1a1a");
  });

  it("shows past-typical-end warning when cycle exceeds expected length", () => {
    const thirtyFiveDaysAgo = new Date(Date.now() - 35 * 86400000).toISOString().slice(0, 10);
    vi.mocked(useCycleParams).mockReturnValue({
      params: { lastPeriodStart: thirtyFiveDaysAgo, cycleLength: 28, periodLength: 5 },
    });
    const html = renderToStaticMarkup(React.createElement(DashboardPage));
    expect(html).toContain("Past typical cycle end");
    expect(html).toContain("text-amber-700");
  });

  it("does not show From your import analytics line (Story 17.4)", () => {
    const analyticsSpy = vi
      .spyOn(analyticsModule, "getSimpleAnalytics")
      .mockReturnValue({
      cycleLength: 28,
      nextExpectedPeriod: null,
      daysUntilNextPeriod: null,
      imported: {
        avgCycleLength: 30,
        minCycleLength: 25,
        maxCycleLength: 35,
        cycleCount: 4,
      },
    });
    const html = renderToStaticMarkup(React.createElement(DashboardPage));
    expect(html).not.toContain("From your import");
    analyticsSpy.mockRestore();
  });

  it("shows redirect message when params are null", () => {
    vi.mocked(useCycleParams).mockReturnValue({ params: null });
    const html = renderToStaticMarkup(React.createElement(DashboardPage));
    expect(html).toContain("Taking you to cycle tracking");
    expect(html).not.toContain("Day ");
  });
});
