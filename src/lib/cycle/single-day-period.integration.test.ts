/**
 * Integration tests for single-day period edge case (Story 16.1).
 * Verifies: mark single day → persist → recalc → derive one cycle.
 * Also: unmark single day → empty store → zero cycles.
 * Uses real localStorage mock to test full flow across modules.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { recalcOnMarkUnmark, type RecalcStore } from "./recalc";
import { deriveCyclesFromMarkedDays } from "./derive-cycles";
import { getMarkedDays, setMarkedDays } from "./marked-days-store";

describe("Story 16.1: Single-day period — full integration", () => {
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
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const realStore: RecalcStore = { getMarkedDays, setMarkedDays };

  it("mark single day into empty store → one cycle, correct history row", () => {
    // Mark a single day (today = 2025-03-15)
    const today = "2025-03-15";
    const result = recalcOnMarkUnmark(today, "mark", realStore);

    // Store persists exactly one date
    expect(result.newMarkedDays).toEqual([today]);
    expect(getMarkedDays()).toEqual([today]);

    // Derived cycles: one cycle with all four dates equal
    expect(result.derivedCycles).toHaveLength(1);
    expect(result.derivedCycles[0]).toEqual({
      cycleStart: today,
      cycleEnd: today,
      periodStart: today,
      periodEnd: today,
    });

    // Also verify via standalone derivation from store
    const cyclesFromStore = deriveCyclesFromMarkedDays(getMarkedDays());
    expect(cyclesFromStore).toHaveLength(1);
    expect(cyclesFromStore[0]).toEqual({
      cycleStart: today,
      cycleEnd: today,
      periodStart: today,
      periodEnd: today,
    });
  });

  it("unmark the only marked day → empty store, zero derived cycles", () => {
    // Set up: one marked day
    setMarkedDays(["2025-03-15"]);
    expect(getMarkedDays()).toEqual(["2025-03-15"]);

    // Unmark that day
    const result = recalcOnMarkUnmark("2025-03-15", "unmark", realStore);

    // Store is empty
    expect(result.newMarkedDays).toEqual([]);
    expect(getMarkedDays()).toEqual([]);

    // No derived cycles
    expect(result.derivedCycles).toEqual([]);
  });

  it("mark then unmark single day is round-trip safe", () => {
    // Mark
    recalcOnMarkUnmark("2025-03-15", "mark", realStore);
    expect(getMarkedDays()).toEqual(["2025-03-15"]);

    // Unmark
    recalcOnMarkUnmark("2025-03-15", "unmark", realStore);
    expect(getMarkedDays()).toEqual([]);
    expect(deriveCyclesFromMarkedDays(getMarkedDays())).toEqual([]);
  });

  it("single-day period among existing periods: correct cycle boundaries", () => {
    // Existing period: Jan 1-3
    setMarkedDays(["2025-01-01", "2025-01-02", "2025-01-03"]);

    // Mark a single day far away (Mar 15) — should create a second cycle
    const result = recalcOnMarkUnmark("2025-03-15", "mark", realStore);

    expect(result.derivedCycles).toHaveLength(2);
    // First cycle: Jan 1-3
    expect(result.derivedCycles[0]).toEqual({
      cycleStart: "2025-01-01",
      cycleEnd: "2025-01-03",
      periodStart: "2025-01-01",
      periodEnd: "2025-01-03",
    });
    // Second cycle: single day Mar 15
    expect(result.derivedCycles[1]).toEqual({
      cycleStart: "2025-03-15",
      cycleEnd: "2025-03-15",
      periodStart: "2025-03-15",
      periodEnd: "2025-03-15",
    });
  });
});
