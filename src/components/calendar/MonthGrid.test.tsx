/**
 * Tests for MonthGrid: week start Monday, dates shown as DD (Story 12.1).
 */

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect } from "vitest";
import { MonthGrid } from "./MonthGrid";

describe("MonthGrid (Story 12.1)", () => {
  it("renders weekday row with Monday as first column", () => {
    const html = renderToStaticMarkup(
      React.createElement(MonthGrid, { year: 2026, month: 2 })
    );
    expect(html).toContain("Mon");
    expect(html).toContain("Tue");
    expect(html).toContain("Sun");
    const monIndex = html.indexOf("Mon");
    const tueIndex = html.indexOf("Tue");
    expect(monIndex).toBeLessThan(tueIndex);
  });

  it("renders dates as DD (day only)", () => {
    const html = renderToStaticMarkup(
      React.createElement(MonthGrid, { year: 2026, month: 2 })
    );
    expect(html).toContain("01");
    expect(html).toContain("28");
  });

  it("renders grid with aria-label for the month", () => {
    const html = renderToStaticMarkup(
      React.createElement(MonthGrid, { year: 2026, month: 2 })
    );
    expect(html).toContain('aria-label="Calendar 2026-02"');
  });
});

describe("MonthGrid (Story 12.3)", () => {
  it("renders today with ring (transparent circle, colored border)", () => {
    const html = renderToStaticMarkup(
      React.createElement(MonthGrid, {
        year: 2026,
        month: 2,
        todayIso: "2026-02-13",
        markedDays: [],
      })
    );
    expect(html).toContain("border-rose-500");
    expect(html).toContain("bg-transparent");
  });

  it("renders menstrual days with filled circle", () => {
    const html = renderToStaticMarkup(
      React.createElement(MonthGrid, {
        year: 2026,
        month: 2,
        markedDays: ["2026-02-01", "2026-02-02"],
        todayIso: "2026-02-15",
      })
    );
    expect(html).toContain("bg-rose-500");
  });

  it("Story 14.2: when given onboarding marked days (Feb 10-13), calendar shows exactly 4 marked days", () => {
    const onboardingMarkedDays = ["2026-02-10", "2026-02-11", "2026-02-12", "2026-02-13"];
    const html = renderToStaticMarkup(
      React.createElement(MonthGrid, {
        year: 2026,
        month: 2,
        markedDays: onboardingMarkedDays,
        todayIso: "2026-02-15",
        onDayClick: () => {},
      })
    );
    const markedCircles = (html.match(/bg-rose-500/g) || []).length;
    expect(markedCircles).toBe(onboardingMarkedDays.length);

    const markedButtons = (html.match(/aria-pressed="true"/g) || []).length;
    expect(markedButtons).toBe(onboardingMarkedDays.length);
  });

  it("renders date cells as buttons when onDayClick is provided", () => {
    const onDayClick = () => {};
    const html = renderToStaticMarkup(
      React.createElement(MonthGrid, {
        year: 2026,
        month: 2,
        onDayClick,
      })
    );
    expect(html).toContain("<button");
    expect(html).toContain('type="button"');
  });

  it("day button aria-label includes date label so click invokes onDayClick with that date", () => {
    const html = renderToStaticMarkup(
      React.createElement(MonthGrid, {
        year: 2026,
        month: 2,
        onDayClick: () => {},
      })
    );
    expect(html).toContain("01");
    expect(html).toContain('aria-label="01');
  });
});

describe("MonthGrid (Story 17.7)", () => {
  it("marked day label has text-white and font-bold in both clickable and read-only modes", () => {
    // Feb 3 2026 = Tuesday; a plain weekday that is not today and not near any default edge
    const clickable = renderToStaticMarkup(
      React.createElement(MonthGrid, {
        year: 2026,
        month: 2,
        markedDays: ["2026-02-03"],
        todayIso: "2026-02-15",
        onDayClick: () => {},
      })
    );
    expect(clickable).toContain("text-white");
    expect(clickable).toContain("font-bold");

    const readOnly = renderToStaticMarkup(
      React.createElement(MonthGrid, {
        year: 2026,
        month: 2,
        markedDays: ["2026-02-03"],
        todayIso: "2026-02-15",
      })
    );
    expect(readOnly).toContain("text-white");
    expect(readOnly).toContain("font-bold");
  });

  it("unmarked days do not receive text-white or font-bold (negative regression)", () => {
    // Only Feb 3 is marked; all other days must not have text-white / font-bold on their labels.
    // Weekday headers use font-medium (not font-bold), so font-bold count == number of marked days.
    const html = renderToStaticMarkup(
      React.createElement(MonthGrid, {
        year: 2026,
        month: 2,
        markedDays: ["2026-02-03"],
        todayIso: "2026-02-15",
      })
    );
    const whiteCount = (html.match(/text-white/g) || []).length;
    expect(whiteCount).toBe(1); // exactly one marked day

    const boldCount = (html.match(/font-bold/g) || []).length;
    expect(boldCount).toBe(1); // exactly one marked day
  });

  it("day that is both marked and today gets rose fill (not ring) and white bold label", () => {
    // isMarked branch wins in ringOrFill: bg-rose-500 shown; bg-transparent ring not shown.
    // Label: isMarked → text-white font-bold applied.
    const html = renderToStaticMarkup(
      React.createElement(MonthGrid, {
        year: 2026,
        month: 2,
        markedDays: ["2026-02-13"],
        todayIso: "2026-02-13",
      })
    );
    expect(html).toContain("bg-rose-500");      // filled circle present
    expect(html).not.toContain("bg-transparent"); // ring (today-only) NOT shown
    expect(html).toContain("text-white");
    expect(html).toContain("font-bold");
  });
});
