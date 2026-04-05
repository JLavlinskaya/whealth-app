import { describe, it, expect } from "vitest";
import { applyGapAutoFillOnMark } from "./gap-rules";

describe("gap-rules (Story 11.4)", () => {
  it("mark creating 1-day gap: fills the gap", () => {
    const marked = ["2025-01-01", "2025-01-02", "2025-01-04"];
    expect(applyGapAutoFillOnMark(marked)).toEqual([
      "2025-01-01",
      "2025-01-02",
      "2025-01-03",
      "2025-01-04",
    ]);
  });

  it("mark creating 3-day gap: fills all 3 days", () => {
    const marked = ["2025-01-01", "2025-01-02", "2025-01-06"];
    expect(applyGapAutoFillOnMark(marked)).toEqual([
      "2025-01-01",
      "2025-01-02",
      "2025-01-03",
      "2025-01-04",
      "2025-01-05",
      "2025-01-06",
    ]);
  });

  it("mark creating 6-day gap: fills all 6 days (gap < 7)", () => {
    const marked = ["2025-01-01", "2025-01-08"];
    expect(applyGapAutoFillOnMark(marked)).toEqual([
      "2025-01-01",
      "2025-01-02",
      "2025-01-03",
      "2025-01-04",
      "2025-01-05",
      "2025-01-06",
      "2025-01-07",
      "2025-01-08",
    ]);
  });

  it("mark creating 7-day gap: no fill (gap not < 7)", () => {
    const marked = ["2025-01-01", "2025-01-09"];
    expect(applyGapAutoFillOnMark(marked)).toEqual(["2025-01-01", "2025-01-09"]);
  });

  it("no gap: returns copy unchanged", () => {
    const marked = ["2025-01-01", "2025-01-02", "2025-01-03"];
    expect(applyGapAutoFillOnMark(marked)).toEqual(marked);
  });

  it("single stretch: returns copy unchanged", () => {
    const marked = ["2025-01-01"];
    expect(applyGapAutoFillOnMark(marked)).toEqual(["2025-01-01"]);
  });

  it("empty: returns empty", () => {
    expect(applyGapAutoFillOnMark([])).toEqual([]);
  });

  it("multiple gaps: fills all gaps < 7 in one call", () => {
    const marked = ["2025-01-01", "2025-01-02", "2025-01-05", "2025-01-10", "2025-01-11"];
    expect(applyGapAutoFillOnMark(marked)).toEqual([
      "2025-01-01",
      "2025-01-02",
      "2025-01-03",
      "2025-01-04",
      "2025-01-05",
      "2025-01-06",
      "2025-01-07",
      "2025-01-08",
      "2025-01-09",
      "2025-01-10",
      "2025-01-11",
    ]);
  });

  it("filters invalid date strings from input", () => {
    const marked = ["2025-01-01", "not-a-date", "2025-01-02", "2025-01-05", ""];
    expect(applyGapAutoFillOnMark(marked)).toEqual([
      "2025-01-01",
      "2025-01-02",
      "2025-01-03",
      "2025-01-04",
      "2025-01-05",
    ]);
  });
});
