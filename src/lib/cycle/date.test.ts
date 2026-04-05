import { describe, it, expect } from "vitest";
import { DATE_REGEX, isValidDateString, addDaysToDateString, daysBetween, addCalendarMonths, formatDDMM, buildDateRange } from "./date";

describe("date", () => {
  it("DATE_REGEX matches YYYY-MM-DD", () => {
    expect(DATE_REGEX.test("2024-01-15")).toBe(true);
    expect(DATE_REGEX.test("2024-12-31")).toBe(true);
    expect(DATE_REGEX.test("not-a-date")).toBe(false);
    expect(DATE_REGEX.test("2024/01/15")).toBe(false);
  });

  it("isValidDateString accepts valid calendar dates", () => {
    expect(isValidDateString("2024-01-15")).toBe(true);
    expect(isValidDateString("2024-02-29")).toBe(true); // leap year
  });

  it("isValidDateString rejects invalid", () => {
    expect(isValidDateString("2024-13-01")).toBe(false);
    expect(isValidDateString("2024-01-32")).toBe(false);
    expect(isValidDateString("")).toBe(false);
  });

  it("addDaysToDateString adds days and returns YYYY-MM-DD", () => {
    expect(addDaysToDateString("2025-01-05", 1)).toBe("2025-01-06");
    expect(addDaysToDateString("2025-01-31", 1)).toBe("2025-02-01");
    expect(addDaysToDateString("2025-02-28", 1)).toBe("2025-03-01");
  });

  it("addDaysToDateString supports negative and zero days", () => {
    expect(addDaysToDateString("2025-01-05", -1)).toBe("2025-01-04");
    expect(addDaysToDateString("2025-01-05", 0)).toBe("2025-01-05");
  });

  it("addDaysToDateString throws for invalid date string", () => {
    expect(() => addDaysToDateString("not-a-date", 1)).toThrow("valid YYYY-MM-DD");
    expect(() => addDaysToDateString("", 1)).toThrow();
  });

  it("daysBetween returns calendar day difference", () => {
    expect(daysBetween("2025-01-03", "2025-01-05")).toBe(2);
    expect(daysBetween("2025-01-05", "2025-01-03")).toBe(-2);
    expect(daysBetween("2025-01-01", "2025-01-01")).toBe(0);
  });

  it("addCalendarMonths adds months and returns YYYY-MM-DD", () => {
    expect(addCalendarMonths("2025-02-13", -12)).toBe("2024-02-13");
    expect(addCalendarMonths("2025-02-13", 6)).toBe("2025-08-13");
    expect(addCalendarMonths("2025-01-15", -18)).toBe("2023-07-15");
  });

  it("addCalendarMonths throws for invalid date string", () => {
    expect(() => addCalendarMonths("not-a-date", 1)).toThrow("valid YYYY-MM-DD");
  });

  it("formatDDMM returns DD.MM for valid YYYY-MM-DD (Story 13.1)", () => {
    expect(formatDDMM("2026-01-05")).toBe("05.01");
    expect(formatDDMM("2026-12-01")).toBe("01.12");
    expect(formatDDMM("2024-02-29")).toBe("29.02");
  });

  it("formatDDMM returns input for invalid date string", () => {
    expect(formatDDMM("not-a-date")).toBe("not-a-date");
  });

  describe("buildDateRange (Story 14.1)", () => {
    it("returns [] for invalid start", () => {
      expect(buildDateRange("")).toEqual([]);
      expect(buildDateRange("not-a-date")).toEqual([]);
    });

    it("returns [start] when end is null or undefined", () => {
      expect(buildDateRange("2026-02-01")).toEqual(["2026-02-01"]);
      expect(buildDateRange("2026-02-01", null)).toEqual(["2026-02-01"]);
      expect(buildDateRange("2026-02-01", undefined)).toEqual(["2026-02-01"]);
    });

    it("returns [start] when end equals start", () => {
      expect(buildDateRange("2026-02-01", "2026-02-01")).toEqual(["2026-02-01"]);
    });

    it("returns [start] when end is before start", () => {
      expect(buildDateRange("2026-02-05", "2026-02-01")).toEqual(["2026-02-05"]);
    });

    it("builds contiguous range for multi-day period", () => {
      expect(buildDateRange("2026-02-01", "2026-02-05")).toEqual([
        "2026-02-01",
        "2026-02-02",
        "2026-02-03",
        "2026-02-04",
        "2026-02-05",
      ]);
    });

    it("handles month boundary crossing", () => {
      expect(buildDateRange("2026-01-30", "2026-02-02")).toEqual([
        "2026-01-30",
        "2026-01-31",
        "2026-02-01",
        "2026-02-02",
      ]);
    });

    it("single day range when start == end", () => {
      expect(buildDateRange("2026-02-10", "2026-02-10")).toEqual(["2026-02-10"]);
    });

    it("caps at MAX_RANGE_DAYS (400) to prevent runaway loops", () => {
      const result = buildDateRange("2020-01-01", "2022-12-31");
      expect(result.length).toBe(400);
      expect(result[0]).toBe("2020-01-01");
    });
  });
});
