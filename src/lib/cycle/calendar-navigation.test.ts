/**
 * Tests for calendar navigation within bounds (Story 12.2).
 */

import { describe, it, expect } from "vitest";
import {
  parseYearMonth,
  boundsToYearMonthRange,
  addMonthToYearMonth,
  compareYearMonth,
  clampYearMonthToBounds,
} from "./calendar-navigation";

describe("parseYearMonth (Story 12.2)", () => {
  it("parses YYYY-MM-DD to year and month 1-12", () => {
    expect(parseYearMonth("2026-02-15")).toEqual({ year: 2026, month: 2 });
    expect(parseYearMonth("2025-12-01")).toEqual({ year: 2025, month: 12 });
    expect(parseYearMonth("2024-01-31")).toEqual({ year: 2024, month: 1 });
  });

  it("throws for invalid or malformed input", () => {
    expect(() => parseYearMonth("")).toThrow("valid YYYY-MM-DD");
    expect(() => parseYearMonth("not-a-date")).toThrow("valid YYYY-MM-DD");
    expect(() => parseYearMonth("2025-13-01")).toThrow("valid YYYY-MM-DD");
  });
});

describe("boundsToYearMonthRange (Story 12.2)", () => {
  it("converts calendar bounds to start and end year/month", () => {
    const range = boundsToYearMonthRange({
      pastStart: "2025-02-01",
      futureEnd: "2026-07-31",
    });
    expect(range.start).toEqual({ year: 2025, month: 2 });
    expect(range.end).toEqual({ year: 2026, month: 7 });
  });
});

describe("addMonthToYearMonth (Story 12.2)", () => {
  it("adds delta months", () => {
    expect(addMonthToYearMonth(2026, 2, 1)).toEqual({ year: 2026, month: 3 });
    expect(addMonthToYearMonth(2026, 12, 1)).toEqual({ year: 2027, month: 1 });
    expect(addMonthToYearMonth(2026, 3, -1)).toEqual({ year: 2026, month: 2 });
  });
});

describe("compareYearMonth (Story 12.2)", () => {
  it("returns -1 when a < b, 0 when equal, 1 when a > b", () => {
    expect(compareYearMonth({ year: 2025, month: 6 }, { year: 2026, month: 1 })).toBe(-1);
    expect(compareYearMonth({ year: 2026, month: 1 }, { year: 2025, month: 6 })).toBe(1);
    expect(compareYearMonth({ year: 2026, month: 2 }, { year: 2026, month: 2 })).toBe(0);
    expect(compareYearMonth({ year: 2026, month: 1 }, { year: 2026, month: 2 })).toBe(-1);
  });
});

describe("clampYearMonthToBounds (Story 12.2)", () => {
  const start = { year: 2025, month: 6 };
  const end = { year: 2026, month: 6 };

  it("returns value when within bounds", () => {
    expect(clampYearMonthToBounds({ year: 2026, month: 1 }, start, end)).toEqual({
      year: 2026,
      month: 1,
    });
  });

  it("returns start when value is before start", () => {
    expect(clampYearMonthToBounds({ year: 2025, month: 1 }, start, end)).toEqual(start);
  });

  it("returns end when value is after end", () => {
    expect(clampYearMonthToBounds({ year: 2027, month: 1 }, start, end)).toEqual(end);
  });

  it("returns current month when within bounds (Today button behavior)", () => {
    const current = { year: 2026, month: 1 };
    expect(clampYearMonthToBounds(current, start, end)).toEqual(current);
  });

  it("returns start when current is before start (Today at past edge)", () => {
    const current = { year: 2025, month: 1 };
    expect(clampYearMonthToBounds(current, start, end)).toEqual(start);
  });
});
