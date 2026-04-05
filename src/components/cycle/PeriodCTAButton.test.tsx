/**
 * Story 23.3 — Tests for PeriodCTAButton component.
 */

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { PeriodCTAButton } from "./PeriodCTAButton";

// Mock todayISO to return a fixed date
vi.mock("@/lib/cycle/date", () => ({
  todayISO: () => "2026-04-05",
}));

describe("PeriodCTAButton", () => {
  it('renders "Start period" when today is NOT in markedDays', () => {
    const html = renderToStaticMarkup(
      React.createElement(PeriodCTAButton, { markedDays: [] })
    );
    expect(html).toContain("Start period");
    expect(html).toContain('aria-label="Start period today"');
  });

  it('renders "End period" when today IS in markedDays', () => {
    const html = renderToStaticMarkup(
      React.createElement(PeriodCTAButton, {
        markedDays: ["2026-04-04", "2026-04-05"],
      })
    );
    expect(html).toContain("End period");
    expect(html).toContain('aria-label="End period today"');
  });

  it("has correct ghost/CTA styling classes", () => {
    const html = renderToStaticMarkup(
      React.createElement(PeriodCTAButton, { markedDays: [] })
    );
    expect(html).toContain("bg-neutral-50");
    expect(html).toContain("border-neutral-200");
    expect(html).toContain("rounded-xl");
    expect(html).toContain("min-h-[44px]");
    expect(html).toContain("w-full");
  });

  it('renders "Start period" when markedDays has dates but NOT today', () => {
    const html = renderToStaticMarkup(
      React.createElement(PeriodCTAButton, {
        markedDays: ["2026-04-01", "2026-04-02"],
      })
    );
    expect(html).toContain("Start period");
  });
});
