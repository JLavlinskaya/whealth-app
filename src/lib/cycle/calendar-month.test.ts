/**
 * Tests for calendar month grid: Monday week start, DD.MM format (Story 12.1).
 */

import { describe, it, expect } from "vitest";
import {
  getMondayBasedDayOfWeek,
  formatDayDDMM,
  formatDayDD,
  getMonthWeeks,
  type WeekRow,
} from "./calendar-month";

describe("getMondayBasedDayOfWeek (Story 12.1)", () => {
  it("returns 0 for Monday", () => {
    expect(getMondayBasedDayOfWeek(new Date(2026, 1, 2))).toBe(0); // 2026-02-02 Mon
  });
  it("returns 6 for Sunday", () => {
    expect(getMondayBasedDayOfWeek(new Date(2026, 0, 4))).toBe(6); // 2026-01-04 Sun
  });
  it("returns 1 for Tuesday", () => {
    expect(getMondayBasedDayOfWeek(new Date(2026, 1, 3))).toBe(1);
  });
});

describe("formatDayDDMM (Story 12.1)", () => {
  it("formats YYYY-MM-DD as DD.MM", () => {
    expect(formatDayDDMM("2026-02-13")).toBe("13.02");
    expect(formatDayDDMM("2025-01-05")).toBe("05.01");
  });

  it("returns original string for invalid or malformed input", () => {
    expect(formatDayDDMM("")).toBe("");
    expect(formatDayDDMM("not-a-date")).toBe("not-a-date");
    expect(formatDayDDMM("2025-13-01")).toBe("2025-13-01");
  });
});

describe("formatDayDD (calendar cell display)", () => {
  it("formats YYYY-MM-DD as DD", () => {
    expect(formatDayDD("2026-02-13")).toBe("13");
    expect(formatDayDD("2025-01-05")).toBe("05");
  });

  it("returns original string for invalid or malformed input", () => {
    expect(formatDayDD("")).toBe("");
    expect(formatDayDD("not-a-date")).toBe("not-a-date");
  });
});

describe("getMonthWeeks (Story 12.1)", () => {
  it("returns 7 columns per row (week)", () => {
    const weeks = getMonthWeeks(2026, 2);
    expect(weeks.length).toBeGreaterThanOrEqual(4);
    expect(weeks.length).toBeLessThanOrEqual(6);
    weeks.forEach((row: WeekRow) => {
      expect(row).toHaveLength(7);
    });
  });

  it("first column is Monday (first day of month Feb 2026 is Sunday, so first cell is 1st)", () => {
    // 2026-02-01 is Sunday → Monday offset = 6, so row 0 has 6 nulls then "2026-02-01"
    const weeks = getMonthWeeks(2026, 2);
    expect(weeks[0][6]).toBe("2026-02-01"); // Sunday in column index 6
    expect(weeks[1][0]).toBe("2026-02-02"); // Monday in column 0
  });

  it("current month can be shown (e.g. Feb 2026)", () => {
    const weeks = getMonthWeeks(2026, 2);
    const allDates = weeks.flat().filter((c): c is string => c !== null);
    expect(allDates).toContain("2026-02-01");
    expect(allDates).toContain("2026-02-28");
    expect(allDates.length).toBe(28);
  });

  it("handles month bounds (January and December)", () => {
    const jan = getMonthWeeks(2026, 1);
    const allJan = jan.flat().filter((c): c is string => c !== null);
    expect(allJan).toContain("2026-01-01");
    expect(allJan).toContain("2026-01-31");
    expect(allJan.length).toBe(31);

    const dec = getMonthWeeks(2025, 12);
    const allDec = dec.flat().filter((c): c is string => c !== null);
    expect(allDec).toContain("2025-12-01");
    expect(allDec).toContain("2025-12-31");
    expect(allDec.length).toBe(31);
  });
});
