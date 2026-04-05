import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  recalcOnMarkUnmark,
  applyMarkUnmarkToMarkedDays,
  getAffectedAndNeighboringIndices,
} from "./recalc";

describe("recalc (Story 11.3)", () => {
  describe("applyMarkUnmarkToMarkedDays", () => {
    it("mark adds date to empty list", () => {
      expect(applyMarkUnmarkToMarkedDays([], "2025-01-15", "mark")).toEqual([
        "2025-01-15",
      ]);
    });

    it("mark adds date and keeps sorted", () => {
      const current = ["2025-01-01", "2025-01-02"];
      expect(applyMarkUnmarkToMarkedDays(current, "2025-01-05", "mark")).toEqual(
        ["2025-01-01", "2025-01-02", "2025-01-05"]
      );
    });

    it("mark is idempotent if date already marked", () => {
      const current = ["2025-01-01", "2025-01-02"];
      expect(applyMarkUnmarkToMarkedDays(current, "2025-01-02", "mark")).toEqual(
        ["2025-01-01", "2025-01-02"]
      );
    });

    it("unmark removes date", () => {
      const current = ["2025-01-01", "2025-01-02", "2025-01-03"];
      expect(
        applyMarkUnmarkToMarkedDays(current, "2025-01-02", "unmark")
      ).toEqual(["2025-01-01", "2025-01-03"]);
    });

    it("unmark is idempotent if date not marked", () => {
      const current = ["2025-01-01", "2025-01-03"];
      expect(
        applyMarkUnmarkToMarkedDays(current, "2025-01-02", "unmark")
      ).toEqual(["2025-01-01", "2025-01-03"]);
    });
  });

  describe("getAffectedAndNeighboringIndices", () => {
    it("returns index of cycle containing changed date", () => {
      const cycles = [
        { cycleStart: "2025-01-01", cycleEnd: "2025-01-05", periodStart: "2025-01-01", periodEnd: "2025-01-05" },
        { cycleStart: "2025-02-01", cycleEnd: "2025-02-04", periodStart: "2025-02-01", periodEnd: "2025-02-04" },
      ];
      expect(getAffectedAndNeighboringIndices(cycles, "2025-01-03")).toEqual([
        0,
      ]);
      expect(getAffectedAndNeighboringIndices(cycles, "2025-02-02")).toEqual([
        1,
      ]);
    });

    it("includes neighboring indices when cycles would overlap", () => {
      const cycles = [
        { cycleStart: "2025-01-01", cycleEnd: "2025-01-10", periodStart: "2025-01-01", periodEnd: "2025-01-10" },
        { cycleStart: "2025-01-08", cycleEnd: "2025-02-05", periodStart: "2025-01-08", periodEnd: "2025-02-05" },
      ];
      expect(getAffectedAndNeighboringIndices(cycles, "2025-01-09")).toEqual([
        0, 1,
      ]);
    });

    it("extends scope by typicalCycleLength for past edits", () => {
      const cycles = [
        { cycleStart: "2025-01-01", cycleEnd: "2025-01-05", periodStart: "2025-01-01", periodEnd: "2025-01-05" },
        { cycleStart: "2025-02-01", cycleEnd: "2025-02-04", periodStart: "2025-02-01", periodEnd: "2025-02-04" },
      ];
      expect(
        getAffectedAndNeighboringIndices(cycles, "2025-02-02", 28)
      ).toContain(1);
    });
  });

  describe("recalcOnMarkUnmark", () => {
    let getMarkedDays: () => string[];
    let setMarkedDays: (dates: string[]) => void;

    beforeEach(() => {
      getMarkedDays = vi.fn(() => []);
      setMarkedDays = vi.fn();
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it("mark: adds date, applies gap auto-fill (11.4), derives cycles, persists new state only (overwrite)", () => {
      getMarkedDays = vi.fn(() => ["2025-01-01", "2025-01-02"]);
      const result = recalcOnMarkUnmark(
        "2025-01-05",
        "mark",
        { getMarkedDays, setMarkedDays }
      );
      expect(getMarkedDays).toHaveBeenCalled();
      expect(setMarkedDays).toHaveBeenCalledWith([
        "2025-01-01",
        "2025-01-02",
        "2025-01-03",
        "2025-01-04",
        "2025-01-05",
      ]);
      expect(result.newMarkedDays).toEqual([
        "2025-01-01",
        "2025-01-02",
        "2025-01-03",
        "2025-01-04",
        "2025-01-05",
      ]);
      expect(result.derivedCycles).toHaveLength(1);
      expect(result.derivedCycles[0].periodStart).toBe("2025-01-01");
      expect(result.derivedCycles[0].periodEnd).toBe("2025-01-05");
      expect(result.affectedIndices).toContain(0);
    });

    it("unmark: removes date, derives, overwrites store", () => {
      getMarkedDays = vi.fn(() => [
        "2025-01-01",
        "2025-01-02",
        "2025-01-03",
        "2025-02-01",
        "2025-02-02",
      ]);
      const result = recalcOnMarkUnmark(
        "2025-01-02",
        "unmark",
        { getMarkedDays, setMarkedDays }
      );
      expect(setMarkedDays).toHaveBeenCalledWith([
        "2025-01-01",
        "2025-01-03",
        "2025-02-01",
        "2025-02-02",
      ]);
      expect(result.newMarkedDays).toEqual([
        "2025-01-01",
        "2025-01-03",
        "2025-02-01",
        "2025-02-02",
      ]);
      expect(result.derivedCycles.length).toBeGreaterThanOrEqual(2);
    });

    it("change a day asserts affected and overlapping neighbors updated, store overwritten", () => {
      getMarkedDays = vi.fn(() => [
        "2025-01-01",
        "2025-01-02",
        "2025-01-03",
        "2025-02-01",
        "2025-02-02",
      ]);
      const result = recalcOnMarkUnmark(
        "2025-01-03",
        "unmark",
        { getMarkedDays, setMarkedDays }
      );
      expect(result.derivedCycles.length).toBeGreaterThanOrEqual(1);
      expect(result.affectedIndices.length).toBeGreaterThanOrEqual(1);
      expect(setMarkedDays).toHaveBeenCalledTimes(1);
      expect(setMarkedDays).toHaveBeenCalledWith(result.newMarkedDays);
    });

    it("mark single day into empty store: one cycle with all dates equal (Story 16.1)", () => {
      getMarkedDays = vi.fn(() => []);
      const result = recalcOnMarkUnmark(
        "2025-03-15",
        "mark",
        { getMarkedDays, setMarkedDays }
      );
      expect(setMarkedDays).toHaveBeenCalledWith(["2025-03-15"]);
      expect(result.newMarkedDays).toEqual(["2025-03-15"]);
      expect(result.derivedCycles).toHaveLength(1);
      expect(result.derivedCycles[0]).toEqual({
        cycleStart: "2025-03-15",
        cycleEnd: "2025-03-15",
        periodStart: "2025-03-15",
        periodEnd: "2025-03-15",
      });
      expect(result.affectedIndices).toEqual([0]);
    });

    it("mark single day into empty store: gap auto-fill is no-op (Story 16.1)", () => {
      getMarkedDays = vi.fn(() => []);
      const result = recalcOnMarkUnmark(
        "2025-03-15",
        "mark",
        { getMarkedDays, setMarkedDays }
      );
      // Only the one marked day; no auto-fill since there's no second stretch
      expect(result.newMarkedDays).toEqual(["2025-03-15"]);
      expect(result.newMarkedDays).toHaveLength(1);
    });

    it("invalid date: no change applied, setMarkedDays not called", () => {
      getMarkedDays = vi.fn(() => ["2025-01-01", "2025-01-02"]);
      const result = recalcOnMarkUnmark(
        "not-a-date",
        "mark",
        { getMarkedDays, setMarkedDays }
      );
      expect(result.newMarkedDays).toEqual(["2025-01-01", "2025-01-02"]);
      expect(result.affectedIndices).toEqual([]);
      expect(setMarkedDays).not.toHaveBeenCalled();
    });

    it("options.typicalCycleLength extends affectedIndices window", () => {
      getMarkedDays = vi.fn(() => [
        "2025-01-01",
        "2025-01-02",
        "2025-02-10",
        "2025-02-11",
      ]);
      const resultWithout = recalcOnMarkUnmark(
        "2025-02-10",
        "mark",
        { getMarkedDays, setMarkedDays }
      );
      getMarkedDays = vi.fn(() => [
        "2025-01-01",
        "2025-01-02",
        "2025-02-10",
        "2025-02-11",
      ]);
      const resultWith = recalcOnMarkUnmark(
        "2025-02-10",
        "mark",
        { getMarkedDays, setMarkedDays },
        { typicalCycleLength: 28 }
      );
      expect(resultWith.affectedIndices.length).toBeGreaterThanOrEqual(
        resultWithout.affectedIndices.length
      );
      expect(resultWith.affectedIndices).toContain(1);
    });

    it("mark creating 3-day gap: 3 days auto-filled (Story 11.4)", () => {
      getMarkedDays = vi.fn(() => ["2025-01-01", "2025-01-02", "2025-01-06"]);
      const result = recalcOnMarkUnmark(
        "2025-01-06",
        "mark",
        { getMarkedDays, setMarkedDays }
      );
      expect(result.newMarkedDays).toEqual([
        "2025-01-01",
        "2025-01-02",
        "2025-01-03",
        "2025-01-04",
        "2025-01-05",
        "2025-01-06",
      ]);
      expect(setMarkedDays).toHaveBeenCalledWith(result.newMarkedDays);
      expect(result.derivedCycles).toHaveLength(1);
      expect(result.derivedCycles[0].periodStart).toBe("2025-01-01");
      expect(result.derivedCycles[0].periodEnd).toBe("2025-01-06");
    });

    it("unmark middle day: one period with gap, one cycle (Story 11.4)", () => {
      getMarkedDays = vi.fn(() => [
        "2025-01-01",
        "2025-01-02",
        "2025-01-03",
        "2025-01-04",
        "2025-01-05",
      ]);
      const result = recalcOnMarkUnmark(
        "2025-01-03",
        "unmark",
        { getMarkedDays, setMarkedDays }
      );
      expect(result.newMarkedDays).toEqual([
        "2025-01-01",
        "2025-01-02",
        "2025-01-04",
        "2025-01-05",
      ]);
      expect(result.derivedCycles).toHaveLength(1);
      expect(result.derivedCycles[0].periodStart).toBe("2025-01-01");
      expect(result.derivedCycles[0].periodEnd).toBe("2025-01-05");
      expect(result.derivedCycles[0].cycleStart).toBe("2025-01-01");
      expect(result.derivedCycles[0].cycleEnd).toBe("2025-01-05");
    });

    it("unmark last day of 5-day period: periodEnd/cycleEnd become previous marked day (Story 16.2)", () => {
      getMarkedDays = vi.fn(() => [
        "2025-03-01",
        "2025-03-02",
        "2025-03-03",
        "2025-03-04",
        "2025-03-05",
      ]);
      const result = recalcOnMarkUnmark(
        "2025-03-05",
        "unmark",
        { getMarkedDays, setMarkedDays }
      );
      expect(result.newMarkedDays).toEqual([
        "2025-03-01",
        "2025-03-02",
        "2025-03-03",
        "2025-03-04",
      ]);
      expect(setMarkedDays).toHaveBeenCalledWith(result.newMarkedDays);
      expect(result.derivedCycles).toHaveLength(1);
      expect(result.derivedCycles[0]).toEqual({
        cycleStart: "2025-03-01",
        cycleEnd: "2025-03-04",
        periodStart: "2025-03-01",
        periodEnd: "2025-03-04",
      });
    });

    it("unmark last day of first period in two-period scenario: second cycleStart stays at second periodStart (Story 16.2)", () => {
      // Period 1: Jan 1–5; period 2: Jan 20–23 (gap >= 7 days, separate cycles)
      getMarkedDays = vi.fn(() => [
        "2025-01-01",
        "2025-01-02",
        "2025-01-03",
        "2025-01-04",
        "2025-01-05",
        "2025-01-20",
        "2025-01-21",
        "2025-01-22",
        "2025-01-23",
      ]);
      const result = recalcOnMarkUnmark(
        "2025-01-05",
        "unmark",
        { getMarkedDays, setMarkedDays }
      );
      expect(result.derivedCycles).toHaveLength(2);
      // First cycle shrinks by one day
      expect(result.derivedCycles[0]).toEqual({
        cycleStart: "2025-01-01",
        cycleEnd: "2025-01-04",
        periodStart: "2025-01-01",
        periodEnd: "2025-01-04",
      });
      // Second cycleStart is always the start of the second period
      expect(result.derivedCycles[1]).toEqual({
        cycleStart: "2025-01-20",
        cycleEnd: "2025-01-23",
        periodStart: "2025-01-20",
        periodEnd: "2025-01-23",
      });
    });

    it("progressively unmark all days in one period: store becomes empty, cycles disappear (Story 16.2)", () => {
      let storeState = ["2025-02-01", "2025-02-02", "2025-02-03"];
      getMarkedDays = vi.fn(() => storeState);
      setMarkedDays = vi.fn((dates: string[]) => {
        storeState = dates;
      });

      const r1 = recalcOnMarkUnmark("2025-02-01", "unmark", { getMarkedDays, setMarkedDays });
      expect(r1.newMarkedDays).toEqual(["2025-02-02", "2025-02-03"]);
      expect(r1.derivedCycles).toHaveLength(1);

      const r2 = recalcOnMarkUnmark("2025-02-02", "unmark", { getMarkedDays, setMarkedDays });
      expect(r2.newMarkedDays).toEqual(["2025-02-03"]);
      expect(r2.derivedCycles).toHaveLength(1);

      const r3 = recalcOnMarkUnmark("2025-02-03", "unmark", { getMarkedDays, setMarkedDays });
      expect(r3.newMarkedDays).toEqual([]);
      expect(r3.derivedCycles).toEqual([]);
      expect(storeState).toEqual([]);
    });

    it("unmark all days in second period of two-period scenario: second cycle disappears; first remains (Story 16.2)", () => {
      let storeState = [
        "2025-01-01",
        "2025-01-02",
        "2025-01-03",
        "2025-01-04",
        "2025-01-05",
        "2025-01-20",
        "2025-01-21",
        "2025-01-22",
        "2025-01-23",
      ];
      getMarkedDays = vi.fn(() => storeState);
      setMarkedDays = vi.fn((dates: string[]) => {
        storeState = dates;
      });

      recalcOnMarkUnmark("2025-01-20", "unmark", { getMarkedDays, setMarkedDays });
      recalcOnMarkUnmark("2025-01-21", "unmark", { getMarkedDays, setMarkedDays });
      recalcOnMarkUnmark("2025-01-22", "unmark", { getMarkedDays, setMarkedDays });
      const finalResult = recalcOnMarkUnmark("2025-01-23", "unmark", { getMarkedDays, setMarkedDays });

      expect(finalResult.newMarkedDays).toEqual([
        "2025-01-01",
        "2025-01-02",
        "2025-01-03",
        "2025-01-04",
        "2025-01-05",
      ]);
      expect(finalResult.derivedCycles).toHaveLength(1);
      expect(finalResult.derivedCycles[0]).toEqual({
        cycleStart: "2025-01-01",
        cycleEnd: "2025-01-05",
        periodStart: "2025-01-01",
        periodEnd: "2025-01-05",
      });
    });
  });
});
