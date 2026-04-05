/**
 * Story 23.2 — Tests for ActionCard component.
 */

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect } from "vitest";
import type { CyclePhase } from "@/lib/cycle/types";
import { ActionCard } from "./ActionCard";
import { PHASE_COLORS } from "@/lib/cycle/phase-colors";

const PHASES: CyclePhase[] = ["menstrual", "follicular", "ovulatory", "luteal"];

describe("ActionCard", () => {
  it.each(PHASES)("%s: renders card background with correct PHASE_COLORS fill", (phase) => {
    const html = renderToStaticMarkup(
      React.createElement(ActionCard, { phase, action: "Test action." })
    );
    expect(html).toContain(PHASE_COLORS[phase].fill);
  });

  it.each(PHASES)('%s: renders "This week" label with correct PHASE_COLORS text color', (phase) => {
    const html = renderToStaticMarkup(
      React.createElement(ActionCard, { phase, action: "Test action." })
    );
    expect(html).toContain("This week");
    expect(html).toContain(PHASE_COLORS[phase].text);
  });

  it("renders the action text", () => {
    const action = "Add one high-intensity workout and one energizing meal.";
    const html = renderToStaticMarkup(
      React.createElement(ActionCard, { phase: "ovulatory", action })
    );
    expect(html).toContain(action);
  });

  it('has role="region" and aria-label="Weekly recommendation"', () => {
    const html = renderToStaticMarkup(
      React.createElement(ActionCard, {
        phase: "luteal",
        action: "Test action.",
      })
    );
    expect(html).toContain('role="region"');
    expect(html).toContain('aria-label="Weekly recommendation"');
  });

  it('has aria-live="polite"', () => {
    const html = renderToStaticMarkup(
      React.createElement(ActionCard, {
        phase: "luteal",
        action: "Test action.",
      })
    );
    expect(html).toContain('aria-live="polite"');
  });

  it("renders for all four phases without error", () => {
    const phases = ["menstrual", "follicular", "ovulatory", "luteal"] as const;
    for (const p of phases) {
      expect(() =>
        renderToStaticMarkup(
          React.createElement(ActionCard, { phase: p, action: "Test." })
        )
      ).not.toThrow();
    }
  });
});
