/**
 * Tests for client-side phase logic (getPhaseFromCycleDay, getCycleState).
 * Story 6.1: menstrual = days 1–periodLength; periodLength as third argument.
 */

import { describe, it, expect } from "vitest";
import {
  getPhaseFromCycleDay,
  getCycleState,
} from "./phase";

describe("getPhaseFromCycleDay", () => {
  const cycleLength = 28;

  describe("with default periodLength (5)", () => {
    it("returns menstrual for days 1–5", () => {
      expect(getPhaseFromCycleDay(1, cycleLength)).toBe("menstrual");
      expect(getPhaseFromCycleDay(5, cycleLength)).toBe("menstrual");
    });
    it("returns follicular for days 6–13", () => {
      expect(getPhaseFromCycleDay(6, cycleLength)).toBe("follicular");
      expect(getPhaseFromCycleDay(13, cycleLength)).toBe("follicular");
    });
    it("returns ovulatory for days 14–16", () => {
      expect(getPhaseFromCycleDay(14, cycleLength)).toBe("ovulatory");
      expect(getPhaseFromCycleDay(16, cycleLength)).toBe("ovulatory");
    });
    it("returns luteal for days 17–28", () => {
      expect(getPhaseFromCycleDay(17, cycleLength)).toBe("luteal");
      expect(getPhaseFromCycleDay(28, cycleLength)).toBe("luteal");
    });
  });

  describe("with periodLength 7 (menstrual = 1–7)", () => {
    it("returns menstrual for days 1–7", () => {
      expect(getPhaseFromCycleDay(1, cycleLength, 7)).toBe("menstrual");
      expect(getPhaseFromCycleDay(7, cycleLength, 7)).toBe("menstrual");
    });
    it("returns follicular for days 8–13", () => {
      expect(getPhaseFromCycleDay(8, cycleLength, 7)).toBe("follicular");
      expect(getPhaseFromCycleDay(13, cycleLength, 7)).toBe("follicular");
    });
    it("returns ovulatory for days 14–16, luteal 17–28", () => {
      expect(getPhaseFromCycleDay(14, cycleLength, 7)).toBe("ovulatory");
      expect(getPhaseFromCycleDay(16, cycleLength, 7)).toBe("ovulatory");
      expect(getPhaseFromCycleDay(17, cycleLength, 7)).toBe("luteal");
      expect(getPhaseFromCycleDay(28, cycleLength, 7)).toBe("luteal");
    });
  });

  describe("with periodLength 3", () => {
    it("returns menstrual for days 1–3 only", () => {
      expect(getPhaseFromCycleDay(1, cycleLength, 3)).toBe("menstrual");
      expect(getPhaseFromCycleDay(3, cycleLength, 3)).toBe("menstrual");
      expect(getPhaseFromCycleDay(4, cycleLength, 3)).toBe("follicular");
    });
  });
});

describe("getCycleState", () => {
  it("shows day 1 on the period start date", () => {
    const params = {
      lastPeriodStart: "2026-01-01",
      cycleLength: 28,
      periodLength: 5,
    };
    const stateDay1 = getCycleState(params, new Date(2026, 0, 1));
    expect(stateDay1.cycleDay).toBe(1);
    expect(stateDay1.phase).toBe("menstrual");
  });

  it("uses periodLength from params for phase when provided", () => {
    const params = {
      lastPeriodStart: "2026-01-01",
      cycleLength: 28,
      periodLength: 7,
    };
    // Explicit local date (year, monthIndex, day): Jan 7 = day 7, Jan 8 = day 8
    const stateDay7 = getCycleState(params, new Date(2026, 0, 7));
    expect(stateDay7.cycleDay).toBe(7);
    expect(stateDay7.phase).toBe("menstrual");

    const stateDay8 = getCycleState(params, new Date(2026, 0, 8));
    expect(stateDay8.cycleDay).toBe(8);
    expect(stateDay8.phase).toBe("follicular");
  });

  it("defaults periodLength when not in params (backward compatibility)", () => {
    const params = {
      lastPeriodStart: "2026-01-01",
      cycleLength: 28,
    };
    const stateDay5 = getCycleState(params, new Date(2026, 0, 5));
    expect(stateDay5.phase).toBe("menstrual");
    const stateDay6 = getCycleState(params, new Date(2026, 0, 6));
    expect(stateDay6.phase).toBe("follicular");
  });
});

describe("getPhaseFromCycleDay with invalid periodLength (clamped)", () => {
  const cycleLength = 28;

  it("clamps periodLength 0 to 1 so day 1 is menstrual", () => {
    expect(getPhaseFromCycleDay(1, cycleLength, 0)).toBe("menstrual");
    expect(getPhaseFromCycleDay(2, cycleLength, 0)).toBe("follicular");
  });

  it("clamps negative periodLength to 1", () => {
    expect(getPhaseFromCycleDay(1, cycleLength, -1)).toBe("menstrual");
  });

  it("clamps periodLength > cycleLength to cycleLength", () => {
    expect(getPhaseFromCycleDay(1, cycleLength, 50)).toBe("menstrual");
    expect(getPhaseFromCycleDay(28, cycleLength, 50)).toBe("menstrual");
  });
});
