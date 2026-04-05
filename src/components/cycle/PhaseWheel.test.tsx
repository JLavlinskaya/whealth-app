/**
 * Tests for PhaseWheel: segment constants, rotation computation, render structure.
 * Vitest only; no React Testing Library.
 */

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect } from "vitest";
import {
  PhaseWheel,
  PHASE_WHEEL_DAYS,
  computeRotationDeg,
  getWheelTransition,
} from "./PhaseWheel";

describe("PHASE_WHEEL_DAYS", () => {
  it("has exactly 4 phases", () => {
    expect(Object.keys(PHASE_WHEEL_DAYS)).toHaveLength(4);
  });

  it("sums to 28 days", () => {
    const total = Object.values(PHASE_WHEEL_DAYS).reduce((a, b) => a + b, 0);
    expect(total).toBe(28);
  });

  it("has the expected per-phase durations", () => {
    expect(PHASE_WHEEL_DAYS.menstrual).toBe(5);
    expect(PHASE_WHEEL_DAYS.follicular).toBe(9);
    expect(PHASE_WHEEL_DAYS.ovulatory).toBe(5);
    expect(PHASE_WHEEL_DAYS.luteal).toBe(9);
  });
});

describe("computeRotationDeg", () => {
  // menstrual: 0° → 64.286°, mid ≈ 32.143° → rotation ≈ -32.14°
  it("returns approx -32 for menstrual (mid of first segment)", () => {
    expect(computeRotationDeg("menstrual")).toBeCloseTo(-32.14, 0);
  });

  // follicular: 64.286° → 180°, mid ≈ 122.143° → rotation ≈ -122.14°
  it("returns approx -122 for follicular", () => {
    expect(computeRotationDeg("follicular")).toBeCloseTo(-122.14, 0);
  });

  // ovulatory: 180° → 244.286°, mid ≈ 212.143° → rotation ≈ -212.14°
  it("returns approx -212 for ovulatory", () => {
    expect(computeRotationDeg("ovulatory")).toBeCloseTo(-212.14, 0);
  });

  // luteal: 244.286° → 360°, mid ≈ 302.143° → rotation ≈ -302.14°
  it("returns approx -302 for luteal", () => {
    expect(computeRotationDeg("luteal")).toBeCloseTo(-302.14, 0);
  });
});

describe("getWheelTransition", () => {
  it("returns animation transition when motion is allowed", () => {
    expect(getWheelTransition(false)).toBe("transform 0.6s ease-in-out");
  });

  it("returns none when reduced-motion is enabled", () => {
    expect(getWheelTransition(true)).toBe("none");
  });
});

describe("PhaseWheel render", () => {
  it("renders with role=img", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseWheel, { phase: "follicular", cycleDay: 8 })
    );
    expect(html).toContain('role="img"');
  });

  it("aria-label contains 'Cycle phase wheel' and the current phase name", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseWheel, { phase: "follicular", cycleDay: 8 })
    );
    expect(html).toContain("Cycle phase wheel");
    expect(html).toContain("Follicular");
  });

  it("aria-label includes day number when cycleDay is provided", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseWheel, { phase: "menstrual", cycleDay: 3 })
    );
    expect(html).toContain("Day 3");
  });

  it("aria-label does not include 'Day' when cycleDay is omitted", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseWheel, { phase: "menstrual" })
    );
    expect(html).not.toContain("Day");
  });

  it("renders exactly 4 arc path elements (one per phase segment)", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseWheel, { phase: "luteal" })
    );
    const pathCount = (html.match(/<path /g) ?? []).length;
    expect(pathCount).toBe(4);
  });

  it("contains all 4 phase labels in the SVG text elements", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseWheel, { phase: "ovulatory" })
    );
    expect(html).toContain("Menstruation");
    expect(html).toContain("Follicular");
    expect(html).toContain("Ovulatory");
    expect(html).toContain("Luteal");
  });

  it("renders one active segment and three inactive segments", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseWheel, { phase: "ovulatory" })
    );
    const activeStrokeCount = (html.match(/stroke-width="2"/g) ?? []).length;
    const inactiveStrokeCount = (html.match(/stroke-width="1"/g) ?? []).length;
    expect(activeStrokeCount).toBe(1);
    expect(inactiveStrokeCount).toBe(3);
  });

  it("renders for each of the 4 phases without error", () => {
    const phases = ["menstrual", "follicular", "ovulatory", "luteal"] as const;
    for (const p of phases) {
      expect(() =>
        renderToStaticMarkup(
          React.createElement(PhaseWheel, { phase: p, cycleDay: 5 })
        )
      ).not.toThrow();
    }
  });
});

/** Story 22.2 — size, showNumber, desaturated props */

describe("PhaseWheel size prop", () => {
  it("defaults to 150x150 when no size prop is given", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseWheel, { phase: "luteal" })
    );
    expect(html).toContain('width="150"');
    expect(html).toContain('height="150"');
  });

  it("renders at custom size when size prop is provided", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseWheel, { phase: "luteal", size: 52 })
    );
    expect(html).toContain('width="52"');
    expect(html).toContain('height="52"');
  });

  it("preserves viewBox at 0 0 150 150 regardless of size", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseWheel, { phase: "luteal", size: 52 })
    );
    expect(html).toContain('viewBox="0 0 150 150"');
  });
});

describe("PhaseWheel showNumber prop", () => {
  it("renders center day number when showNumber is true and cycleDay is given", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseWheel, {
        phase: "follicular",
        cycleDay: 8,
        showNumber: true,
      })
    );
    // The center number text element should contain the day number
    expect(html).toContain(">8<");
  });

  it("does not render center day number when showNumber is false", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseWheel, {
        phase: "follicular",
        cycleDay: 8,
        showNumber: false,
      })
    );
    // Should not have a standalone "8" text element in the center
    expect(html).not.toContain(">8<");
  });

  it("defaults to showing center day number when showNumber is omitted and cycleDay is given", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseWheel, {
        phase: "menstrual",
        cycleDay: 3,
      })
    );
    expect(html).toContain(">3<");
  });

  it("does not render center day number when cycleDay is omitted even with showNumber true", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseWheel, {
        phase: "menstrual",
        showNumber: true,
      })
    );
    // No cycleDay means no center number, regardless of showNumber
    // Should still have 4 phase label text elements but no extra number text
    const textCount = (html.match(/<text /g) ?? []).length;
    expect(textCount).toBe(4); // only phase labels
  });
});

describe("PhaseWheel desaturated prop", () => {
  it("uses neutral fills when desaturated is false (default)", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseWheel, { phase: "ovulatory" })
    );
    // Active segment: #f5f5f5, inactive: #fafafa
    expect(html).toContain('fill="#f5f5f5"');
    expect(html).toContain('fill="#fafafa"');
  });

  it("uses PHASE_COLORS fill for active segment when desaturated is true", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseWheel, {
        phase: "luteal",
        desaturated: true,
      })
    );
    // Active segment should use luteal fill #b5a4ef
    expect(html).toContain("#b5a4ef");
  });

  it("applies 0.55 opacity to inactive segments when desaturated is true", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseWheel, {
        phase: "luteal",
        desaturated: true,
      })
    );
    expect(html).toContain("0.55");
  });

  it("does not use PHASE_COLORS fills when desaturated is false", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseWheel, {
        phase: "luteal",
        desaturated: false,
      })
    );
    // Should not contain any of the phase color fills
    expect(html).not.toContain("#f2b3bc");
    expect(html).not.toContain("#88d5ad");
    expect(html).not.toContain("#f0ce6a");
    expect(html).not.toContain("#b5a4ef");
  });

  it("renders all 4 segments with phase-specific fills when desaturated is true", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseWheel, {
        phase: "menstrual",
        desaturated: true,
      })
    );
    // All four PHASE_COLORS fills should appear
    expect(html).toContain("#f2b3bc");
    expect(html).toContain("#88d5ad");
    expect(html).toContain("#f0ce6a");
    expect(html).toContain("#b5a4ef");
  });
});
