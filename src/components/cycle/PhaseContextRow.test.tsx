/**
 * Story 23.1 — Tests for PhaseContextRow component.
 */

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect } from "vitest";
import { PhaseContextRow } from "./PhaseContextRow";

describe("PhaseContextRow", () => {
  it("renders a 52px PhaseWheel with desaturated and showNumber=false", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseContextRow, { phase: "luteal", cycleDay: 18 })
    );
    // PhaseWheel should render as an SVG with width/height 52
    expect(html).toContain('width="52"');
    expect(html).toContain('height="52"');
    // desaturated mode uses PHASE_COLORS fills — luteal active = #b5a4ef
    expect(html).toContain("#b5a4ef");
    // showNumber=false: cycleDay number must NOT appear as a center text element inside the SVG
    expect(html).not.toContain(">18<");
  });

  it("renders the formatted phase name", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseContextRow, { phase: "menstrual", cycleDay: 3 })
    );
    expect(html).toContain("Menstruation");
  });

  it("renders the phase name for non-menstrual phases with correct formatting", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseContextRow, { phase: "follicular", cycleDay: 8 })
    );
    expect(html).toContain("Follicular");
  });

  it('renders "Day N" label', () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseContextRow, { phase: "ovulatory", cycleDay: 14 })
    );
    expect(html).toContain("Day 14");
  });

  it("renders ? button with correct aria-label", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseContextRow, { phase: "luteal", cycleDay: 18 })
    );
    expect(html).toContain("?");
    expect(html).toContain('aria-label="What is Luteal phase?"');
  });

  it("renders ? button with correct aria-label for menstrual phase", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseContextRow, { phase: "menstrual", cycleDay: 2 })
    );
    expect(html).toContain('aria-label="What is Menstruation phase?"');
  });

  it("has container aria-label with phase name and day number", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseContextRow, { phase: "luteal", cycleDay: 18 })
    );
    expect(html).toContain('aria-label="Current phase: Luteal, day 18"');
  });

  it("has container aria-label for menstrual phase", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseContextRow, { phase: "menstrual", cycleDay: 1 })
    );
    expect(html).toContain(
      'aria-label="Current phase: Menstruation, day 1"'
    );
  });

  it("renders for all four phases without error", () => {
    const phases = ["menstrual", "follicular", "ovulatory", "luteal"] as const;
    for (const p of phases) {
      expect(() =>
        renderToStaticMarkup(
          React.createElement(PhaseContextRow, { phase: p, cycleDay: 5 })
        )
      ).not.toThrow();
    }
  });

  /** Story 24.1 — popover */
  it("renders ? button with aria-expanded=false by default", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseContextRow, { phase: "luteal", cycleDay: 18 })
    );
    expect(html).toContain('aria-expanded="false"');
  });

  it("renders ? button with aria-expanded=false for all phases (SSR default)", () => {
    const phases = ["menstrual", "follicular", "ovulatory", "luteal"] as const;
    for (const p of phases) {
      const html = renderToStaticMarkup(
        React.createElement(PhaseContextRow, { phase: p, cycleDay: 5 })
      );
      expect(html).toContain('aria-expanded="false"');
    }
  });

  it("? button has aria-controls pointing to popover id", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseContextRow, { phase: "luteal", cycleDay: 18 })
    );
    expect(html).toContain('aria-controls="phase-descriptor-popover"');
  });

  it("does not render popover content by default (SSR)", () => {
    const html = renderToStaticMarkup(
      React.createElement(PhaseContextRow, { phase: "luteal", cycleDay: 18 })
    );
    // The descriptor text should NOT be in the initial SSR output (popoverOpen starts false).
    // AC2 (click-outside dismiss) and open-state content cannot be tested with renderToStaticMarkup.
    // Content accuracy is covered by phase-colors.test.ts PHASE_DESCRIPTORS content tests.
    expect(html).not.toContain("Progesterone rises");
  });
});
