/**
 * Tests for cycle-tracking page: calendar rendering (Story 12.1),
 * onboarding calendar picker for first period (Story 14.1),
 * and post-onboarding no first-use UI (Story 14.2).
 * Calendar display of marked days is tested in MonthGrid.test.tsx (Story 14.2).
 */

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, vi, beforeEach } from "vitest";

const mockUseCycleParams = vi.fn(() => ({ params: null, refetch: vi.fn() }));

vi.mock("@/components/providers/CycleParamsProvider", () => ({
  useCycleParams: () => mockUseCycleParams(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

describe("Cycle tracking page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseCycleParams.mockReturnValue({ params: null, refetch: vi.fn() });
  });

  it("renders calendar month grid with Monday as first weekday (Story 12.1)", async () => {
    const { default: CycleTrackingPage } = await import("./page");
    const html = renderToStaticMarkup(React.createElement(CycleTrackingPage));
    expect(html).toContain("Mon");
    expect(html).toContain("Calendar");
  });

  it("renders 'Set up cycle tracking' heading for new users (Story 14.1)", async () => {
    const { default: CycleTrackingPage } = await import("./page");
    const html = renderToStaticMarkup(React.createElement(CycleTrackingPage));
    expect(html).toContain("Set up cycle tracking");
  });

  it("renders Today button and month navigation (Story 12.2)", async () => {
    const { default: CycleTrackingPage } = await import("./page");
    const html = renderToStaticMarkup(React.createElement(CycleTrackingPage));
    expect(html).toContain("Today");
    expect(html).toContain("Go to current month");
    expect(html).toContain("Previous month");
    expect(html).toContain("Next month");
  });

  it("renders calendar with clickable day cells for mark/unmark (Story 12.3)", async () => {
    const { default: CycleTrackingPage } = await import("./page");
    const html = renderToStaticMarkup(React.createElement(CycleTrackingPage));
    expect(html).toContain("<button");
    expect(html).toContain("01");
  });

  it("renders month-in-view indicator (Story 12.4)", async () => {
    const { default: CycleTrackingPage } = await import("./page");
    const html = renderToStaticMarkup(React.createElement(CycleTrackingPage));
    expect(html).toMatch(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}\b/);
  });

  it("month-in-view indicator shows current month by default (Story 12.4)", async () => {
    const now = new Date();
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const expected = `${monthNames[now.getMonth()]} ${now.getFullYear()}`;
    const { default: CycleTrackingPage } = await import("./page");
    const html = renderToStaticMarkup(React.createElement(CycleTrackingPage));
    expect(html).toContain(expected);
  });

  it("for returning users, shows Cycle tracking (not Set your cycle) and calendar-only flow", async () => {
    mockUseCycleParams.mockReturnValueOnce({
      params: {
        lastPeriodStart: "2026-01-01",
        cycleLength: 28,
        periodLength: 5,
        onboardingCompletedAt: "2026-01-01",
      },
      refetch: vi.fn(),
    });
    const { default: CycleTrackingPage } = await import("./page");
    const html = renderToStaticMarkup(React.createElement(CycleTrackingPage));
    expect(html).toContain("Cycle tracking");
    expect(html).toContain("Mark days on the calendar");
    expect(html).not.toContain("Set your cycle");
    expect(html).not.toContain("Start period");
    expect(html).not.toContain("End period");
  });

  describe("Story 14.1: calendar picker for first period", () => {
    it("new user sees calendar picker guidance instead of date input", async () => {
      const { default: CycleTrackingPage } = await import("./page");
      const html = renderToStaticMarkup(React.createElement(CycleTrackingPage));
      expect(html).toContain("When was your last period?");
      expect(html).toContain("Tap the first day, then the last day");
      expect(html).toContain("No dates selected");
      expect(html).not.toContain('type="date"');
    });

    it("new user sees cycle length input but not separate period length input", async () => {
      const { default: CycleTrackingPage } = await import("./page");
      const html = renderToStaticMarkup(React.createElement(CycleTrackingPage));
      expect(html).toContain("Usual cycle length");
      expect(html).not.toContain("Usual period length");
      expect(html).not.toContain("Last period start date");
    });

    it("new user form has disabled submit button when no dates selected", async () => {
      const { default: CycleTrackingPage } = await import("./page");
      const html = renderToStaticMarkup(React.createElement(CycleTrackingPage));
      expect(html).toContain("Save and continue");
      expect(html).toMatch(/disabled=""/);
    });

    it("returning user does NOT see onboarding calendar picker guidance (AC: no Set your cycle)", async () => {
      mockUseCycleParams.mockReturnValueOnce({
        params: {
          lastPeriodStart: "2026-01-01",
          cycleLength: 28,
          periodLength: 5,
          onboardingCompletedAt: "2026-01-01",
        },
        refetch: vi.fn(),
      });
      const { default: CycleTrackingPage } = await import("./page");
      const html = renderToStaticMarkup(React.createElement(CycleTrackingPage));
      expect(html).not.toContain("When was your last period?");
      expect(html).not.toContain("No dates selected");
      expect(html).not.toContain("Set up cycle tracking");
      expect(html).not.toContain("Set your cycle");
    });

    it("Story 14.2: returning user view shows no first-use modal copy", async () => {
      mockUseCycleParams.mockReturnValueOnce({
        params: {
          lastPeriodStart: "2026-02-10",
          cycleLength: 28,
          periodLength: 4,
          onboardingCompletedAt: "2026-02-14T10:00:00.000Z",
        },
        refetch: vi.fn(),
      });
      const { default: CycleTrackingPage } = await import("./page");
      const html = renderToStaticMarkup(React.createElement(CycleTrackingPage));
      expect(html).toContain("Cycle tracking");
      expect(html).not.toContain("Set your cycle");
      expect(html).not.toContain("Has your period ended?");
    });

  });
});
