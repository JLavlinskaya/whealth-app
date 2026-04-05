/** Stories 20.1–20.2, 21.1(AC5): Tests for computePeriodDays, mergeImportedDays, findConflictDays. */
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { ImportedCycle } from "./types";
import { computePeriodDays, mergeImportedDays, findConflictDays, buildFinalDays } from "./import-merge";
import { deriveCyclesFromMarkedDays } from "./derive-cycles";

describe("computePeriodDays", () => {
  it("generates correct date range for a valid cycle", () => {
    const cycles: ImportedCycle[] = [
      { cycleStart: "2026-01-10", cycleEnd: "2026-02-06", periodLength: 3 },
    ];
    expect(computePeriodDays(cycles)).toEqual([
      "2026-01-10",
      "2026-01-11",
      "2026-01-12",
    ]);
  });

  it("generates period days for multiple cycles", () => {
    const cycles: ImportedCycle[] = [
      { cycleStart: "2026-01-01", cycleEnd: "2026-01-28", periodLength: 2 },
      { cycleStart: "2026-02-01", cycleEnd: "2026-02-25", periodLength: 2 },
    ];
    expect(computePeriodDays(cycles)).toEqual([
      "2026-01-01",
      "2026-01-02",
      "2026-02-01",
      "2026-02-02",
    ]);
  });

  it("handles ongoing cycles (cycleEnd=null)", () => {
    const cycles: ImportedCycle[] = [
      { cycleStart: "2026-03-15", cycleEnd: null, periodLength: 4 },
    ];
    expect(computePeriodDays(cycles)).toEqual([
      "2026-03-15",
      "2026-03-16",
      "2026-03-17",
      "2026-03-18",
    ]);
  });

  it("skips cycles with invalid cycleStart", () => {
    const cycles: ImportedCycle[] = [
      { cycleStart: "not-a-date", cycleEnd: "2026-01-28", periodLength: 5 },
      { cycleStart: "2026-02-01", cycleEnd: "2026-02-25", periodLength: 2 },
    ];
    expect(computePeriodDays(cycles)).toEqual(["2026-02-01", "2026-02-02"]);
  });

  it("skips cycles with periodLength < 1", () => {
    const cycles: ImportedCycle[] = [
      { cycleStart: "2026-01-01", cycleEnd: "2026-01-28", periodLength: 0 },
      { cycleStart: "2026-01-01", cycleEnd: "2026-01-28", periodLength: -1 },
      { cycleStart: "2026-02-01", cycleEnd: "2026-02-25", periodLength: 1 },
    ];
    expect(computePeriodDays(cycles)).toEqual(["2026-02-01"]);
  });

  it("skips cycles where cycleEnd < cycleStart", () => {
    const cycles: ImportedCycle[] = [
      { cycleStart: "2026-03-15", cycleEnd: "2026-03-01", periodLength: 5 },
      { cycleStart: "2026-04-01", cycleEnd: "2026-04-28", periodLength: 2 },
    ];
    expect(computePeriodDays(cycles)).toEqual(["2026-04-01", "2026-04-02"]);
  });

  it("returns sorted, deduplicated array", () => {
    // Two cycles with overlapping period days
    const cycles: ImportedCycle[] = [
      { cycleStart: "2026-01-01", cycleEnd: "2026-01-28", periodLength: 3 },
      { cycleStart: "2026-01-02", cycleEnd: "2026-01-29", periodLength: 3 },
    ];
    // First: 01-01, 01-02, 01-03. Second: 01-02, 01-03, 01-04. Merged & sorted:
    expect(computePeriodDays(cycles)).toEqual([
      "2026-01-01",
      "2026-01-02",
      "2026-01-03",
      "2026-01-04",
    ]);
  });

  it("clamps periodLength to 15 max", () => {
    const cycles: ImportedCycle[] = [
      { cycleStart: "2026-01-01", cycleEnd: "2026-01-28", periodLength: 20 },
    ];
    expect(computePeriodDays(cycles)).toHaveLength(15);
  });

  it("returns empty array for empty input", () => {
    expect(computePeriodDays([])).toEqual([]);
  });

  it("processes 24 cycles within 500ms (AC4)", () => {
    const cycles: ImportedCycle[] = Array.from({ length: 24 }, (_, i) => ({
      cycleStart: `${2020 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}-01`,
      cycleEnd: null,
      periodLength: 5,
    }));
    const start = performance.now();
    computePeriodDays(cycles);
    expect(performance.now() - start).toBeLessThan(500);
  });
});

describe("mergeImportedDays", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("merges new days with existing marked days", async () => {
    const mockGet = vi.fn(() => ["2026-01-01", "2026-01-02"]);
    const mockSet = vi.fn();

    vi.doMock("./marked-days-store", () => ({
      getMarkedDays: mockGet,
      setMarkedDays: mockSet,
    }));

    const { mergeImportedDays: merge } = await import("./import-merge");
    merge(["2026-01-02", "2026-01-03"]);

    expect(mockGet).toHaveBeenCalledOnce();
    expect(mockSet).toHaveBeenCalledWith([
      "2026-01-01",
      "2026-01-02",
      "2026-01-03",
    ]);
  });

  it("handles empty existing days", async () => {
    const mockGet = vi.fn(() => []);
    const mockSet = vi.fn();

    vi.doMock("./marked-days-store", () => ({
      getMarkedDays: mockGet,
      setMarkedDays: mockSet,
    }));

    const { mergeImportedDays: merge } = await import("./import-merge");
    merge(["2026-03-01", "2026-03-02"]);

    expect(mockSet).toHaveBeenCalledWith(["2026-03-01", "2026-03-02"]);
  });
});

/** Story 20.2: buildFinalDays — covers AC5 merge math */
describe("buildFinalDays", () => {
  it("unions existing and approved, returns sorted deduped array", () => {
    expect(
      buildFinalDays(["2026-01-01", "2026-01-03"], ["2026-01-02", "2026-01-03"])
    ).toEqual(["2026-01-01", "2026-01-02", "2026-01-03"]);
  });

  it("returns existing unchanged when no approved days", () => {
    expect(buildFinalDays(["2026-02-01", "2026-02-02"], [])).toEqual([
      "2026-02-01",
      "2026-02-02",
    ]);
  });

  it("returns approved days when existing is empty", () => {
    expect(buildFinalDays([], ["2026-03-01"])).toEqual(["2026-03-01"]);
  });

  it("returns empty array when both inputs are empty", () => {
    expect(buildFinalDays([], [])).toEqual([]);
  });
});

/** Story 21.1 (AC5): derive-cycles consistency — zero drift between import and storage */
describe("AC5 consistency: computePeriodDays → deriveCyclesFromMarkedDays", () => {
  it("derived cycle periods cover all computed period days with no drift", () => {
    const cycles: ImportedCycle[] = [
      { cycleStart: "2026-01-10", cycleEnd: "2026-02-06", periodLength: 5 },
      { cycleStart: "2026-02-20", cycleEnd: "2026-03-19", periodLength: 4 },
    ];
    const periodDays = computePeriodDays(cycles);
    const derived = deriveCyclesFromMarkedDays(periodDays);

    // Every imported period day must appear within a derived cycle's period range
    for (const day of periodDays) {
      expect(derived.some((c) => day >= c.periodStart && day <= c.periodEnd)).toBe(true);
    }
    // Each derived period boundary must be a day from computed period days (no extra days)
    const daySet = new Set(periodDays);
    for (const c of derived) {
      expect(daySet.has(c.periodStart)).toBe(true);
      expect(daySet.has(c.periodEnd)).toBe(true);
    }
  });
});

/** Story 20.2: findConflictDays */
describe("findConflictDays", () => {
  it("returns only days not in existing", () => {
    expect(
      findConflictDays(
        ["2026-01-01", "2026-01-02", "2026-01-03"],
        ["2026-01-01", "2026-01-03"]
      )
    ).toEqual(["2026-01-02"]);
  });

  it("returns empty when all days already exist (no conflicts)", () => {
    expect(
      findConflictDays(
        ["2026-01-01", "2026-01-02"],
        ["2026-01-01", "2026-01-02", "2026-01-03"]
      )
    ).toEqual([]);
  });

  it("returns all when none exist (all conflicts)", () => {
    expect(
      findConflictDays(["2026-02-01", "2026-02-02"], [])
    ).toEqual(["2026-02-01", "2026-02-02"]);
  });
});
