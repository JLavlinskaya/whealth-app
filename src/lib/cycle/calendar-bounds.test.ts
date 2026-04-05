import { describe, it, expect } from "vitest";
import { getCalendarBounds } from "./calendar-bounds";
import { addCalendarMonths } from "./date";

describe("getCalendarBounds (Story 11.5)", () => {
  it("no marks: past = 12 months back, future = 6 months", () => {
    const refToday = "2025-02-13";
    const result = getCalendarBounds([], refToday);
    expect(result.pastStart).toBe(addCalendarMonths(refToday, -12));
    expect(result.futureEnd).toBe(addCalendarMonths(refToday, 6));
  });

  it("first mark 18 months ago: past extends to first mark", () => {
    const refToday = "2025-02-13";
    const eighteenMonthsAgo = addCalendarMonths(refToday, -18);
    const markedDays = [eighteenMonthsAgo, "2025-01-01", "2025-02-01"];
    const result = getCalendarBounds(markedDays, refToday);
    expect(result.pastStart).toBe(eighteenMonthsAgo);
    expect(result.futureEnd).toBe(addCalendarMonths(refToday, 6));
  });

  it("future always 6 months from ref today", () => {
    const refToday = "2025-06-15";
    expect(getCalendarBounds([], refToday).futureEnd).toBe(
      addCalendarMonths(refToday, 6)
    );
    expect(
      getCalendarBounds(["2020-01-01"], refToday).futureEnd
    ).toBe(addCalendarMonths(refToday, 6));
  });

  it("first mark within 12 months: past = 12 months back", () => {
    const refToday = "2025-02-13";
    const sixMonthsAgo = addCalendarMonths(refToday, -6);
    const markedDays = [sixMonthsAgo, "2025-02-01"];
    const result = getCalendarBounds(markedDays, refToday);
    expect(result.pastStart).toBe(addCalendarMonths(refToday, -12));
    expect(result.futureEnd).toBe(addCalendarMonths(refToday, 6));
  });

  it("unsorted markedDays: pastStart uses earliest marked day", () => {
    const refToday = "2025-02-13";
    const eighteenMonthsAgo = addCalendarMonths(refToday, -18);
    const markedDays = ["2025-02-01", "2025-01-01", eighteenMonthsAgo];
    const result = getCalendarBounds(markedDays, refToday);
    expect(result.pastStart).toBe(eighteenMonthsAgo);
  });

  it("invalid refToday: falls back to actual today for bounds", () => {
    const result = getCalendarBounds([], "not-a-date");
    expect(result.pastStart).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(result.futureEnd).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(result.futureEnd > result.pastStart).toBe(true);
  });
});
