import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { deriveCyclesFromMarkedDays } from "./derive-cycles";
import { getMarkedDays, setMarkedDays } from "./marked-days-store";

describe("deriveCyclesFromMarkedDays", () => {
  it("returns empty array when no marked days", () => {
    expect(deriveCyclesFromMarkedDays([])).toEqual([]);
    expect(deriveCyclesFromMarkedDays(new Set())).toEqual([]);
  });

  it("returns one cycle for a single marked day", () => {
    const result = deriveCyclesFromMarkedDays(["2025-01-15"]);
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      cycleStart: "2025-01-15",
      cycleEnd: "2025-01-15",
      periodStart: "2025-01-15",
      periodEnd: "2025-01-15",
    });
  });

  it("returns one cycle for a single streak (consecutive marked days)", () => {
    const marked = ["2025-01-01", "2025-01-02", "2025-01-03", "2025-01-04", "2025-01-05"];
    const result = deriveCyclesFromMarkedDays(marked);
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      cycleStart: "2025-01-01",
      cycleEnd: "2025-01-05",
      periodStart: "2025-01-01",
      periodEnd: "2025-01-05",
    });
  });

  it("cycle starts on first day of period (two streaks)", () => {
    // Period 1: Jan 1–5; period 2: Feb 1–4. Cycle 2 starts Feb 1.
    const marked = [
      "2025-01-01",
      "2025-01-02",
      "2025-01-03",
      "2025-01-04",
      "2025-01-05",
      "2025-02-01",
      "2025-02-02",
      "2025-02-03",
      "2025-02-04",
    ];
    const result = deriveCyclesFromMarkedDays(marked);
    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({
      cycleStart: "2025-01-01",
      cycleEnd: "2025-01-05",
      periodStart: "2025-01-01",
      periodEnd: "2025-01-05",
    });
    expect(result[1]).toEqual({
      cycleStart: "2025-02-01",
      cycleEnd: "2025-02-04",
      periodStart: "2025-02-01",
      periodEnd: "2025-02-04",
    });
  });

  it("accepts Set input and dedupes", () => {
    const set = new Set(["2025-01-01", "2025-01-02", "2025-01-01"]);
    const result = deriveCyclesFromMarkedDays(set);
    expect(result).toHaveLength(1);
    expect(result[0].periodStart).toBe("2025-01-01");
    expect(result[0].periodEnd).toBe("2025-01-02");
  });

  it("filters out invalid date strings", () => {
    const marked = ["2025-01-01", "not-a-date", "2025-01-02", ""];
    const result = deriveCyclesFromMarkedDays(marked);
    expect(result).toHaveLength(1);
    expect(result[0].periodStart).toBe("2025-01-01");
    expect(result[0].periodEnd).toBe("2025-01-02");
  });

  it("sorts input so streaks are built correctly regardless of order", () => {
    const marked = ["2025-01-03", "2025-01-01", "2025-01-02"];
    const result = deriveCyclesFromMarkedDays(marked);
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      cycleStart: "2025-01-01",
      cycleEnd: "2025-01-03",
      periodStart: "2025-01-01",
      periodEnd: "2025-01-03",
    });
  });

  it("three streaks produce three cycles with correct boundaries", () => {
    const marked = [
      "2025-01-01",
      "2025-01-02",
      "2025-02-10",
      "2025-02-11",
      "2025-03-20",
    ];
    const result = deriveCyclesFromMarkedDays(marked);
    expect(result).toHaveLength(3);
    expect(result[0].cycleEnd).toBe("2025-01-02");
    expect(result[1].cycleStart).toBe("2025-02-10");
    expect(result[1].cycleEnd).toBe("2025-02-11");
    expect(result[2].cycleStart).toBe("2025-03-20");
    expect(result[2].cycleEnd).toBe("2025-03-20");
  });

  it("one period with a gap (Tree 2): gap < 7 days merges into one cycle", () => {
    // Unmark day 4: marked = Jan 1,2,3,5,6 → one cycle, period 1–6
    const marked = ["2025-01-01", "2025-01-02", "2025-01-03", "2025-01-05", "2025-01-06"];
    const result = deriveCyclesFromMarkedDays(marked);
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      cycleStart: "2025-01-01",
      cycleEnd: "2025-01-06",
      periodStart: "2025-01-01",
      periodEnd: "2025-01-06",
    });
  });

  it("gap >= 7 days does not merge: two cycles", () => {
    // Jan 1–3 and Jan 11–12: 7 days between 3 and 11 → two cycles
    const marked = ["2025-01-01", "2025-01-02", "2025-01-03", "2025-01-11", "2025-01-12"];
    const result = deriveCyclesFromMarkedDays(marked);
    expect(result).toHaveLength(2);
    expect(result[0].periodEnd).toBe("2025-01-03");
    expect(result[1].periodStart).toBe("2025-01-11");
    expect(result[1].cycleStart).toBe("2025-01-11");
  });

  it("unmark last day of a period: derived periodEnd/cycleEnd move to previous marked day (Story 16.2)", () => {
    const markedAfterUnmark = [
      "2025-03-01",
      "2025-03-02",
      "2025-03-03",
      "2025-03-04",
      // 2025-03-05 removed
    ];
    const result = deriveCyclesFromMarkedDays(markedAfterUnmark);
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      cycleStart: "2025-03-01",
      cycleEnd: "2025-03-04",
      periodStart: "2025-03-01",
      periodEnd: "2025-03-04",
    });
  });

  it("two cycles: removing last day of first period shifts second cycleStart (Story 16.2)", () => {
    // Period 1 after unmark: Jan 1–4; Period 2: Jan 20–23
    const markedAfterUnmark = [
      "2025-01-01",
      "2025-01-02",
      "2025-01-03",
      "2025-01-04",
      "2025-01-20",
      "2025-01-21",
      "2025-01-22",
      "2025-01-23",
    ];
    const result = deriveCyclesFromMarkedDays(markedAfterUnmark);
    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({
      cycleStart: "2025-01-01",
      cycleEnd: "2025-01-04",
      periodStart: "2025-01-01",
      periodEnd: "2025-01-04",
    });
    expect(result[1]).toEqual({
      cycleStart: "2025-01-20",
      cycleEnd: "2025-01-23",
      periodStart: "2025-01-20",
      periodEnd: "2025-01-23",
    });
  });
});

describe("deriveCyclesFromMarkedDays + getMarkedDays integration", () => {
  let localStorageMock: Record<string, string>;

  beforeEach(() => {
    localStorageMock = {};
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => localStorageMock[key] ?? null,
      setItem: (key: string, value: string) => {
        localStorageMock[key] = value;
      },
      removeItem: (key: string) => {
        delete localStorageMock[key];
      },
      clear: () => {
        localStorageMock = {};
      },
      length: 0,
      key: () => null,
    });
    vi.stubGlobal("window", { localStorage: globalThis.localStorage });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("deriveCyclesFromMarkedDays(getMarkedDays()) returns cycles from store data", () => {
    setMarkedDays(["2025-01-01", "2025-01-02", "2025-01-03"]);
    const marked = getMarkedDays();
    const cycles = deriveCyclesFromMarkedDays(marked);
    expect(cycles).toHaveLength(1);
    expect(cycles[0].periodStart).toBe("2025-01-01");
    expect(cycles[0].periodEnd).toBe("2025-01-03");
  });
});
