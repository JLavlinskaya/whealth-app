/** Story 21.1: Tests for imported-storage metadata API. */

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  IMPORTED_STORAGE_KEY,
  loadImportedMetadata,
  saveImportedMetadata,
  clearLegacyImportedStorage,
} from "./imported-storage";

describe("imported-storage (metadata)", () => {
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

  it("loadImportedMetadata returns null when storage is empty", () => {
    expect(loadImportedMetadata()).toBeNull();
  });

  it("loadImportedMetadata returns null when data is missing fields", () => {
    localStorage.setItem(IMPORTED_STORAGE_KEY, JSON.stringify({ importedAt: "2026-03-28" }));
    expect(loadImportedMetadata()).toBeNull();
  });

  it("saveImportedMetadata and loadImportedMetadata roundtrip valid data", () => {
    const data = { importedAt: "2026-03-28T12:00:00Z", source: "apple-health-pdf", rowCount: 5 };
    saveImportedMetadata(data);
    expect(loadImportedMetadata()).toEqual(data);
  });

  it("saveImportedMetadata(null) clears storage", () => {
    saveImportedMetadata({ importedAt: "2026-03-28T12:00:00Z", source: "apple-health-pdf", rowCount: 1 });
    saveImportedMetadata(null);
    expect(loadImportedMetadata()).toBeNull();
  });

  it("uses whealth-imported key (not legacy underscore key)", () => {
    expect(IMPORTED_STORAGE_KEY).toBe("whealth-imported");
  });

  it("clearLegacyImportedStorage removes old key", () => {
    localStorageMock["whealth_imported_cycle"] = '{"periodStartDates":["2026-01-01"]}';
    clearLegacyImportedStorage();
    expect(localStorageMock["whealth_imported_cycle"]).toBeUndefined();
  });
});
