/** Story 21.2: Tests for backup export/import functions. */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { parseMarkedDaysJson, getMarkedDaysExportFilename } from "./backup";

describe("getMarkedDaysExportFilename", () => {
  it("returns filename with today's date", () => {
    const d = new Date();
    const expected = `whealth-marked-days-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}.json`;
    expect(getMarkedDaysExportFilename()).toBe(expected);
  });

  it("matches the whealth-marked-days-YYYY-MM-DD.json pattern", () => {
    expect(getMarkedDaysExportFilename()).toMatch(
      /^whealth-marked-days-\d{4}-\d{2}-\d{2}\.json$/
    );
  });
});

describe("getMarkedDaysExport", () => {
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

  it("returns JSON of marked days with correct filename", async () => {
    localStorageMock["whealth-marked-days"] = JSON.stringify(["2026-01-01", "2026-01-02"]);
    const { getMarkedDaysExport } = await import("./backup");
    const { json, filename } = getMarkedDaysExport();
    const parsed = JSON.parse(json) as string[];
    expect(parsed).toEqual(["2026-01-01", "2026-01-02"]);
    expect(filename).toMatch(/^whealth-marked-days-\d{4}-\d{2}-\d{2}\.json$/);
  });
});

describe("parseMarkedDaysJson", () => {
  it("parses valid array of dates", () => {
    const json = JSON.stringify(["2026-01-01", "2026-02-15", "2026-03-20"]);
    expect(parseMarkedDaysJson(json)).toEqual(["2026-01-01", "2026-02-15", "2026-03-20"]);
  });

  it("throws on invalid JSON", () => {
    expect(() => parseMarkedDaysJson("not json")).toThrow();
  });

  it("throws on non-array root", () => {
    expect(() => parseMarkedDaysJson('{"date":"2026-01-01"}')).toThrow(
      "Invalid file: expected a JSON array of date strings."
    );
  });

  it("filters out non-date strings", () => {
    const json = JSON.stringify(["2026-01-01", "not-a-date", 42, null, "2026-03-15"]);
    expect(parseMarkedDaysJson(json)).toEqual(["2026-01-01", "2026-03-15"]);
  });
});

describe("importMarkedDaysFromFile", () => {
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

  it("merges new days with existing and returns count of new days", async () => {
    localStorageMock["whealth-marked-days"] = JSON.stringify(["2026-01-01"]);
    const json = JSON.stringify(["2026-01-01", "2026-01-02", "2026-01-03"]);
    const file = new File([json], "backup.json", { type: "application/json" });

    const { importMarkedDaysFromFile } = await import("./backup");
    const result = await importMarkedDaysFromFile(file);

    expect(result).toEqual({ success: true, count: 2 });
    const stored = JSON.parse(localStorageMock["whealth-marked-days"]) as string[];
    expect(stored).toEqual(["2026-01-01", "2026-01-02", "2026-01-03"]);
  });

  it("returns error for invalid JSON file", async () => {
    const file = new File(["not json"], "bad.json");
    const { importMarkedDaysFromFile } = await import("./backup");
    const result = await importMarkedDaysFromFile(file);
    expect(result.success).toBe(false);
  });

  it("returns error for non-array JSON", async () => {
    const file = new File(['{"a":1}'], "object.json");
    const { importMarkedDaysFromFile } = await import("./backup");
    const result = await importMarkedDaysFromFile(file);
    expect(result).toEqual({
      success: false,
      error: "Invalid file: expected a JSON array of date strings.",
    });
  });
});
