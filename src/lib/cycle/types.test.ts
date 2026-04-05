/** Story 18.1: ImportedCycle Data Model & PDF Text Extraction */
import { describe, it, expect } from "vitest";
import type { ImportedCycle } from "./types";

describe("ImportedCycle type", () => {
  it("can be constructed with three fields", () => {
    const cycle: ImportedCycle = {
      cycleStart: "2026-01-01",
      cycleEnd: "2026-01-28",
      periodLength: 5,
    };
    expect(cycle.cycleStart).toBe("2026-01-01");
    expect(cycle.cycleEnd).toBe("2026-01-28");
    expect(cycle.periodLength).toBe(5);
  });

  it("allows null cycleEnd for ongoing cycles", () => {
    const cycle: ImportedCycle = {
      cycleStart: "2026-03-15",
      cycleEnd: null,
      periodLength: 6,
    };
    expect(cycle.cycleEnd).toBeNull();
  });
});
