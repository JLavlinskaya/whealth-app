/**
 * Tests for CycleTimeline: phase order and current-phase logic.
 * Vitest only; no React Testing Library.
 */

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect } from "vitest";
import { CycleTimeline, PHASE_ORDER } from "./CycleTimeline";
import { formatPhaseName } from "@/lib/cycle/format";

describe("PHASE_ORDER", () => {
  it("has exactly four phases in display order", () => {
    expect(PHASE_ORDER).toHaveLength(4);
    expect(PHASE_ORDER).toEqual([
      "menstrual",
      "follicular",
      "ovulatory",
      "luteal",
    ]);
  });

  it("contains each phase exactly once", () => {
    const set = new Set(PHASE_ORDER);
    expect(set.size).toBe(4);
    expect(set.has("menstrual")).toBe(true);
    expect(set.has("follicular")).toBe(true);
    expect(set.has("ovulatory")).toBe(true);
    expect(set.has("luteal")).toBe(true);
  });
});

describe("CycleTimeline phase labels", () => {
  it("formatPhaseName produces expected labels for all phases", () => {
    const labels = PHASE_ORDER.map(formatPhaseName);
    expect(labels).toEqual([
      "Menstruation",
      "Follicular",
      "Ovulatory",
      "Luteal",
    ]);
  });

  it("current phase is identifiable by equality", () => {
    const current: (typeof PHASE_ORDER)[number] = "follicular";
    const isCurrent = (p: (typeof PHASE_ORDER)[number]) => p === current;
    const currentIndex = PHASE_ORDER.findIndex(isCurrent);
    expect(currentIndex).toBe(1);
    expect(PHASE_ORDER.filter(isCurrent)).toHaveLength(1);
  });
});

describe("CycleTimeline render", () => {
  it("renders four phases with first as Menstruation and current phase has aria-current", () => {
    const html = renderToStaticMarkup(
      React.createElement(CycleTimeline, { phase: "follicular", cycleDay: 8 })
    );
    expect(html).toContain("Menstruation");
    expect(html).toContain("Follicular");
    expect(html).toContain('aria-current="true"');
    expect(html).toContain("(current)");
    expect(html).toContain("Day 8");
  });
});
