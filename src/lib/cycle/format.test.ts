import { describe, it, expect } from "vitest";
import { formatPhaseName } from "./format";

describe("formatPhaseName", () => {
  it("returns Menstruation for menstrual, capitalizes others", () => {
    expect(formatPhaseName("menstrual")).toBe("Menstruation");
    expect(formatPhaseName("follicular")).toBe("Follicular");
    expect(formatPhaseName("ovulatory")).toBe("Ovulatory");
    expect(formatPhaseName("luteal")).toBe("Luteal");
  });

  it("handles single character", () => {
    expect(formatPhaseName("x")).toBe("X");
  });

  it("returns empty string for empty input", () => {
    expect(formatPhaseName("")).toBe("");
  });
});
