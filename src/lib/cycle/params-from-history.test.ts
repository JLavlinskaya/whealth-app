import { describe, it, expect } from "vitest";
import { buildParamsFromHistory } from "./params-from-history";
import type { DerivedCycle } from "./types";

describe("buildParamsFromHistory", () => {
  it("returns apiParams when no derived cycles", () => {
    const apiParams = {
      lastPeriodStart: "2026-01-01",
      cycleLength: 28,
      periodLength: 5,
    };
    expect(buildParamsFromHistory([], apiParams)).toEqual(apiParams);
  });

  it("returns apiParams when apiParams is null and no cycles", () => {
    expect(buildParamsFromHistory([], null)).toBeNull();
  });

  it("builds params from single derived cycle using api cycleLength", () => {
    const cycles: DerivedCycle[] = [
      {
        cycleStart: "2026-01-01",
        cycleEnd: "2026-01-05",
        periodStart: "2026-01-01",
        periodEnd: "2026-01-05",
      },
    ];
    const apiParams = {
      lastPeriodStart: "2025-12-01",
      cycleLength: 28,
      periodLength: 5,
    };
    const result = buildParamsFromHistory(cycles, apiParams);
    expect(result).not.toBeNull();
    expect(result!.lastPeriodStart).toBe("2026-01-01");
    expect(result!.cycleLength).toBe(28);
    expect(result!.periodLength).toBe(5);
  });

  it("computes cycle length from multiple derived cycles", () => {
    const cycles: DerivedCycle[] = [
      {
        cycleStart: "2026-01-01",
        cycleEnd: "2026-01-05",
        periodStart: "2026-01-01",
        periodEnd: "2026-01-05",
      },
      {
        cycleStart: "2026-02-01",
        cycleEnd: "2026-02-02",
        periodStart: "2026-02-01",
        periodEnd: "2026-02-02",
      },
    ];
    const apiParams = {
      lastPeriodStart: "2026-01-01",
      cycleLength: 28,
      periodLength: 5,
    };
    const result = buildParamsFromHistory(cycles, apiParams);
    expect(result).not.toBeNull();
    expect(result!.lastPeriodStart).toBe("2026-02-01");
    expect(result!.cycleLength).toBe(31);
    expect(result!.periodLength).toBe(2);
  });
});
