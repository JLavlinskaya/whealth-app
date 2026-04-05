import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  getMarkedDays,
  setMarkedDays,
  getHistoryDepth,
  setHistoryDepth,
  STORAGE_KEY_MARKED_DAYS,
  STORAGE_KEY_HISTORY_DEPTH,
  MARKED_DAYS_CHANGED_EVENT,
} from "./marked-days-store";

describe("marked-days-store", () => {
  let localStorageMock: Record<string, string>;

  beforeEach(() => {
    localStorageMock = {};
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-02-13"));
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
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  describe("getMarkedDays / setMarkedDays", () => {
    it("returns [] when storage is empty", () => {
      expect(getMarkedDays()).toEqual([]);
    });

    it("returns [] when storage has invalid JSON", () => {
      localStorage.setItem(STORAGE_KEY_MARKED_DAYS, "not json");
      expect(getMarkedDays()).toEqual([]);
    });

    it("returns [] when stored value is not an array", () => {
      localStorage.setItem(STORAGE_KEY_MARKED_DAYS, "{}");
      expect(getMarkedDays()).toEqual([]);
    });

    it("reads and filters valid YYYY-MM-DD entries", () => {
      const dates = ["2025-01-01", "2025-02-15", "2026-01-10"];
      localStorage.setItem(STORAGE_KEY_MARKED_DAYS, JSON.stringify(dates));
      expect(getMarkedDays()).toEqual(["2025-01-01", "2025-02-15", "2026-01-10"]);
    });

    it("filters out invalid date strings", () => {
      localStorage.setItem(
        STORAGE_KEY_MARKED_DAYS,
        JSON.stringify(["2025-01-01", "not-a-date", "2025-02-01"])
      );
      expect(getMarkedDays()).toEqual(["2025-01-01", "2025-02-01"]);
    });

    it("writes marked days and overwrites previous state", () => {
      setMarkedDays(["2025-01-01", "2025-02-01"]);
      expect(localStorage.getItem(STORAGE_KEY_MARKED_DAYS)).toBe(
        JSON.stringify(["2025-01-01", "2025-02-01"])
      );
      setMarkedDays(["2025-03-01"]);
      expect(localStorage.getItem(STORAGE_KEY_MARKED_DAYS)).toBe(
        JSON.stringify(["2025-03-01"])
      );
    });

    it("deduplicates and sorts stored dates", () => {
      setMarkedDays(["2025-02-01", "2025-01-01", "2025-01-01"]);
      expect(getMarkedDays()).toEqual(["2025-01-01", "2025-02-01"]);
    });

    it("setMarkedDays([]) clears storage", () => {
      setMarkedDays(["2025-01-01", "2025-02-01"]);
      setMarkedDays([]);
      expect(localStorage.getItem(STORAGE_KEY_MARKED_DAYS)).toBe("[]");
      expect(getMarkedDays()).toEqual([]);
    });

    it("setMarkedDays dispatches MARKED_DAYS_CHANGED_EVENT when window.dispatchEvent exists (Story 13.2)", () => {
      const dispatchSpy = vi.fn();
      vi.stubGlobal("window", {
        ...globalThis.window,
        localStorage: globalThis.localStorage,
        dispatchEvent: dispatchSpy,
      });
      setMarkedDays(["2025-01-01"]);
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      const event = dispatchSpy.mock.calls[0][0];
      expect(event?.type).toBe(MARKED_DAYS_CHANGED_EVENT);
      expect(event).toBeInstanceOf(CustomEvent);
    });

    it("setMarkedDays swallows setItem errors (e.g. quota)", () => {
      const throwingStorage = {
        getItem: (key: string) => localStorageMock[key] ?? null,
        setItem: () => {
          throw new Error("QuotaExceeded");
        },
        removeItem: (key: string) => {
          delete localStorageMock[key];
        },
        clear: () => {
          localStorageMock = {};
        },
        length: 0,
        key: () => null,
      };
      vi.stubGlobal("localStorage", throwingStorage);
      vi.stubGlobal("window", { localStorage: throwingStorage });
      expect(() => setMarkedDays(["2025-01-01"])).not.toThrow();
    });
  });

  describe("history depth", () => {
    it("getHistoryDepth returns null when not set", () => {
      expect(getHistoryDepth()).toBeNull();
    });

    it("getHistoryDepth returns stored months when set", () => {
      localStorage.setItem(STORAGE_KEY_HISTORY_DEPTH, "12");
      expect(getHistoryDepth()).toBe(12);
    });

    it("getHistoryDepth returns null for invalid or zero", () => {
      localStorage.setItem(STORAGE_KEY_HISTORY_DEPTH, "0");
      expect(getHistoryDepth()).toBeNull();
      localStorage.setItem(STORAGE_KEY_HISTORY_DEPTH, "x");
      expect(getHistoryDepth()).toBeNull();
    });

    it("setHistoryDepth persists months", () => {
      setHistoryDepth(24);
      expect(localStorage.getItem(STORAGE_KEY_HISTORY_DEPTH)).toBe("24");
      expect(getHistoryDepth()).toBe(24);
    });

    it("setHistoryDepth(null) removes setting", () => {
      setHistoryDepth(12);
      setHistoryDepth(null);
      expect(localStorage.getItem(STORAGE_KEY_HISTORY_DEPTH)).toBeNull();
      expect(getHistoryDepth()).toBeNull();
    });

    it("getMarkedDays filters by history depth when set", () => {
      // Today is 2026-02-13; cutoff = first day of month 12 months ago = 2025-02-01
      const dates = ["2025-01-01", "2025-06-15", "2026-01-01"];
      localStorage.setItem(STORAGE_KEY_MARKED_DAYS, JSON.stringify(dates));
      localStorage.setItem(STORAGE_KEY_HISTORY_DEPTH, "12");
      const result = getMarkedDays();
      expect(result).not.toContain("2025-01-01");
      expect(result).toContain("2025-06-15");
      expect(result).toContain("2026-01-01");
      expect(result.every((d) => d >= "2025-02-01")).toBe(true);
    });

    it("setHistoryDepth(months) trims stored marked days to that window", () => {
      setMarkedDays(["2025-01-01", "2025-06-15", "2026-01-01"]);
      setHistoryDepth(12);
      expect(getMarkedDays()).not.toContain("2025-01-01");
      expect(getMarkedDays()).toEqual(["2025-06-15", "2026-01-01"]);
      expect(localStorage.getItem(STORAGE_KEY_MARKED_DAYS)).toBe(
        JSON.stringify(["2025-06-15", "2026-01-01"])
      );
    });
  });
});

describe("marked-days-store (non-client / SSR)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("getMarkedDays returns [] when window is undefined", () => {
    vi.stubGlobal("window", undefined);
    vi.stubGlobal("localStorage", undefined);
    expect(getMarkedDays()).toEqual([]);
  });

  it("setMarkedDays is no-op when window is undefined", () => {
    vi.stubGlobal("window", undefined);
    vi.stubGlobal("localStorage", undefined);
    setMarkedDays(["2025-01-01"]);
    expect(globalThis.localStorage).toBeUndefined();
  });

  it("getHistoryDepth returns null when window is undefined", () => {
    vi.stubGlobal("window", undefined);
    vi.stubGlobal("localStorage", undefined);
    expect(getHistoryDepth()).toBeNull();
  });

  it("setHistoryDepth is no-op when window is undefined", () => {
    vi.stubGlobal("window", undefined);
    vi.stubGlobal("localStorage", undefined);
    setHistoryDepth(12);
    expect(globalThis.localStorage).toBeUndefined();
  });
});
