/**
 * Story 22.1 — Tests for PHASE_COLORS constant.
 */

import { describe, it, expect } from "vitest";
import { PHASE_COLORS, PHASE_DESCRIPTORS } from "./phase-colors";
import type { CyclePhase } from "./types";

const PHASES: CyclePhase[] = ["menstrual", "follicular", "ovulatory", "luteal"];

describe("PHASE_COLORS", () => {
  it("has exactly 4 phase keys", () => {
    expect(Object.keys(PHASE_COLORS)).toHaveLength(4);
  });

  it("has entries for all four cycle phases", () => {
    for (const phase of PHASES) {
      expect(PHASE_COLORS).toHaveProperty(phase);
    }
  });

  it.each(PHASES)("%s entry has fill, text, and token string properties", (phase) => {
    const entry = PHASE_COLORS[phase];
    expect(typeof entry.fill).toBe("string");
    expect(typeof entry.text).toBe("string");
    expect(typeof entry.token).toBe("string");
  });

  it("menstrual fill is #f2b3bc", () => {
    expect(PHASE_COLORS.menstrual.fill).toBe("#f2b3bc");
  });

  it("follicular fill is #88d5ad", () => {
    expect(PHASE_COLORS.follicular.fill).toBe("#88d5ad");
  });

  it("ovulatory fill is #f0ce6a", () => {
    expect(PHASE_COLORS.ovulatory.fill).toBe("#f0ce6a");
  });

  it("luteal fill is #b5a4ef", () => {
    expect(PHASE_COLORS.luteal.fill).toBe("#b5a4ef");
  });

  it.each(PHASES)("%s fill is a valid lowercase hex color", (phase) => {
    expect(PHASE_COLORS[phase].fill).toMatch(/^#[0-9a-f]{6}$/);
  });

  it.each(PHASES)("%s text is a valid lowercase hex color", (phase) => {
    expect(PHASE_COLORS[phase].text).toMatch(/^#[0-9a-f]{6}$/);
  });

  it("menstrual text is #9f1239", () => {
    expect(PHASE_COLORS.menstrual.text).toBe("#9f1239");
  });

  it("follicular text is #14532d", () => {
    expect(PHASE_COLORS.follicular.text).toBe("#14532d");
  });

  it("ovulatory text is #92400e", () => {
    expect(PHASE_COLORS.ovulatory.text).toBe("#92400e");
  });

  it("luteal text is #4c1d95", () => {
    expect(PHASE_COLORS.luteal.text).toBe("#4c1d95");
  });

  it("menstrual token is rose-200", () => {
    expect(PHASE_COLORS.menstrual.token).toBe("rose-200");
  });

  it("follicular token is emerald-200", () => {
    expect(PHASE_COLORS.follicular.token).toBe("emerald-200");
  });

  it("ovulatory token is amber-200", () => {
    expect(PHASE_COLORS.ovulatory.token).toBe("amber-200");
  });

  it("luteal token is violet-300", () => {
    expect(PHASE_COLORS.luteal.token).toBe("violet-300");
  });
});

/** Story 24.1 — PHASE_DESCRIPTORS */
describe("PHASE_DESCRIPTORS", () => {
  it("has exactly 4 phase keys", () => {
    expect(Object.keys(PHASE_DESCRIPTORS)).toHaveLength(4);
  });

  it.each(PHASES)("%s descriptor is a non-empty string", (phase) => {
    expect(typeof PHASE_DESCRIPTORS[phase]).toBe("string");
    expect(PHASE_DESCRIPTORS[phase].length).toBeGreaterThan(10);
  });

  it.each([
    ["menstrual", "uterine lining"],
    ["follicular", "Estrogen rises"],
    ["ovulatory", "Peak fertility"],
    ["luteal", "Progesterone rises"],
  ] as const)("%s descriptor contains expected key phrase", (phase, phrase) => {
    expect(PHASE_DESCRIPTORS[phase]).toContain(phrase);
  });
});
