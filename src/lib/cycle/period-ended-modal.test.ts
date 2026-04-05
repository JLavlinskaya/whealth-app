import { describe, it, expect } from "vitest";
import {
  getCurrentStreak,
  resolvePeriodEndDate,
  getPeriodEndedMarkRange,
} from "./period-ended-modal";

describe("period-ended-modal helpers", () => {
  describe("getCurrentStreak", () => {
    it("returns most recent consecutive block", () => {
      const streak = getCurrentStreak([
        "2026-02-01",
        "2026-02-02",
        "2026-02-10",
        "2026-02-11",
      ]);
      expect(streak).toEqual(["2026-02-10", "2026-02-11"]);
    });

    it("returns single-day streak for single input", () => {
      expect(getCurrentStreak(["2026-02-05"])).toEqual(["2026-02-05"]);
    });

    it("deduplicates input dates", () => {
      expect(getCurrentStreak(["2026-02-01", "2026-02-01", "2026-02-02"])).toEqual([
        "2026-02-01",
        "2026-02-02",
      ]);
    });

    it("handles unsorted input", () => {
      expect(getCurrentStreak(["2026-02-03", "2026-02-01", "2026-02-02"])).toEqual([
        "2026-02-01",
        "2026-02-02",
        "2026-02-03",
      ]);
    });

    it("filters out invalid dates", () => {
      expect(getCurrentStreak(["bad", "2026-02-01", "nope"])).toEqual(["2026-02-01"]);
    });

    it("returns [] for empty or all-invalid input", () => {
      expect(getCurrentStreak([])).toEqual([]);
      expect(getCurrentStreak(["bad", "nope"])).toEqual([]);
    });
  });

  describe("resolvePeriodEndDate", () => {
    it("uses today when input missing/invalid", () => {
      expect(resolvePeriodEndDate("", "2026-02-02", "2026-02-17")).toBe("2026-02-17");
      expect(resolvePeriodEndDate("invalid", "2026-02-02", "2026-02-17")).toBe("2026-02-17");
    });

    it("caps end date before last marked to lastMarked", () => {
      expect(resolvePeriodEndDate("2026-02-01", "2026-02-03", "2026-02-17")).toBe("2026-02-03");
    });

    it("accepts end date equal to last marked", () => {
      expect(resolvePeriodEndDate("2026-02-03", "2026-02-03", "2026-02-17")).toBe("2026-02-03");
    });

    it("accepts end date after last marked and before today", () => {
      expect(resolvePeriodEndDate("2026-02-05", "2026-02-03", "2026-02-17")).toBe("2026-02-05");
    });

    it("caps future end date to today", () => {
      expect(resolvePeriodEndDate("2026-03-15", "2026-02-03", "2026-02-17")).toBe("2026-02-17");
    });

    it("skips lower-bound cap when lastMarked is invalid", () => {
      expect(resolvePeriodEndDate("2026-02-05", "", "2026-02-17")).toBe("2026-02-05");
      expect(resolvePeriodEndDate("2026-02-05", "invalid", "2026-02-17")).toBe("2026-02-05");
    });

    it("still caps to today when lastMarked is invalid and endDate is future", () => {
      expect(resolvePeriodEndDate("2026-03-15", "garbage", "2026-02-17")).toBe("2026-02-17");
    });
  });

  describe("getPeriodEndedMarkRange", () => {
    it("returns first-through-today when no end date", () => {
      expect(getPeriodEndedMarkRange(["2026-02-01"], "", "2026-02-03")).toEqual([
        "2026-02-01",
        "2026-02-02",
        "2026-02-03",
      ]);
    });

    it("returns first-through-provided end date", () => {
      expect(getPeriodEndedMarkRange(["2026-02-01", "2026-02-02"], "2026-02-04", "2026-02-17")).toEqual([
        "2026-02-01",
        "2026-02-02",
        "2026-02-03",
        "2026-02-04",
      ]);
    });

    it("never shortens when end date is before last marked", () => {
      expect(
        getPeriodEndedMarkRange(["2026-02-01", "2026-02-02", "2026-02-03"], "2026-02-02", "2026-02-17")
      ).toEqual(["2026-02-01", "2026-02-02", "2026-02-03"]);
    });

    it("returns single date for single-day streak with cap", () => {
      expect(
        getPeriodEndedMarkRange(["2026-02-05"], "2026-02-03", "2026-02-17")
      ).toEqual(["2026-02-05"]);
    });

    it("returns [] when no valid streak", () => {
      expect(getPeriodEndedMarkRange([], "", "2026-02-17")).toEqual([]);
      expect(getPeriodEndedMarkRange(["bad-date"], "", "2026-02-17")).toEqual([]);
    });
  });
});
