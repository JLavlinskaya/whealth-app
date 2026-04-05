/**
 * Integration tests for unmark edge cases (Story 16.2).
 * Verifies full flow using real marked-days store (localStorage mocked):
 * - unmark last day of a period updates derived cycles
 * - unmark all days removes cycles (empty store → empty derived cycles)
 */
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { recalcOnMarkUnmark, type RecalcStore } from "./recalc";
import { deriveCyclesFromMarkedDays } from "./derive-cycles";
import { getMarkedDays, setMarkedDays } from "./marked-days-store";

describe("Story 16.2: Unmark edges — full integration", () => {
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
    vi.stubGlobal("window", {
      localStorage: globalThis.localStorage,
      dispatchEvent: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const realStore: RecalcStore = { getMarkedDays, setMarkedDays };

  it("5-day period → unmark last day → store and derived cycle shrink by one day (AC #1)", () => {
    setMarkedDays([
      "2025-03-01",
      "2025-03-02",
      "2025-03-03",
      "2025-03-04",
      "2025-03-05",
    ]);

    const result = recalcOnMarkUnmark("2025-03-05", "unmark", realStore);
    expect(result.newMarkedDays).toEqual([
      "2025-03-01",
      "2025-03-02",
      "2025-03-03",
      "2025-03-04",
    ]);
    expect(getMarkedDays()).toEqual(result.newMarkedDays);

    const cyclesFromStore = deriveCyclesFromMarkedDays(getMarkedDays());
    expect(cyclesFromStore).toHaveLength(1);
    expect(cyclesFromStore[0]).toEqual({
      cycleStart: "2025-03-01",
      cycleEnd: "2025-03-04",
      periodStart: "2025-03-01",
      periodEnd: "2025-03-04",
    });
  });

  it("unmark all days in a period → store empty → derived cycles empty (AC #2)", () => {
    setMarkedDays(["2025-02-01", "2025-02-02", "2025-02-03"]);
    recalcOnMarkUnmark("2025-02-01", "unmark", realStore);
    recalcOnMarkUnmark("2025-02-02", "unmark", realStore);
    const final = recalcOnMarkUnmark("2025-02-03", "unmark", realStore);

    expect(final.newMarkedDays).toEqual([]);
    expect(getMarkedDays()).toEqual([]);
    expect(deriveCyclesFromMarkedDays(getMarkedDays())).toEqual([]);
  });
});

