/**
 * Tests for DrawerDeleteAllData (Story 21.1): button, confirmation, clear all storage keys.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, vi, beforeEach } from "vitest";

const mockSetMarkedDays = vi.fn();
const mockSaveImportedMetadata = vi.fn();
const mockClearLegacyImportedStorage = vi.fn();
vi.mock("@/lib/cycle/marked-days-store", () => ({
  setMarkedDays: (arg: unknown) => mockSetMarkedDays(arg),
}));
vi.mock("@/lib/cycle/imported-storage", () => ({
  saveImportedMetadata: (arg: unknown) => mockSaveImportedMetadata(arg),
  clearLegacyImportedStorage: () => mockClearLegacyImportedStorage(),
}));

describe("DrawerDeleteAllData", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders Delete all data button", async () => {
    const { DrawerDeleteAllData } = await import("./DrawerDeleteAllData");
    const html = renderToStaticMarkup(React.createElement(DrawerDeleteAllData));
    expect(html).toContain("Delete all data");
  });

  it("confirmation dialog copy explains only local cycle history and unchanged account", () => {
    const src = readFileSync(
      join(__dirname, "DrawerDeleteAllData.tsx"),
      "utf8"
    );
    expect(src).toContain("local cycle history");
    expect(src).toContain("account and");
    expect(src).toContain("will not be changed");
  });

  it("initial markup does not show confirmation dialog", async () => {
    const { DrawerDeleteAllData } = await import("./DrawerDeleteAllData");
    const html = renderToStaticMarkup(React.createElement(DrawerDeleteAllData));
    expect(html).not.toContain("Delete all data?");
  });

  it("setMarkedDays and saveImportedMetadata are not called on initial render", async () => {
    const { DrawerDeleteAllData } = await import("./DrawerDeleteAllData");
    renderToStaticMarkup(React.createElement(DrawerDeleteAllData));
    expect(mockSetMarkedDays).not.toHaveBeenCalled();
    expect(mockSaveImportedMetadata).not.toHaveBeenCalled();
  });

  it("implementation clears marked days, legacy history, import metadata", () => {
    const src = readFileSync(join(__dirname, "DrawerDeleteAllData.tsx"), "utf8");
    expect(src).toContain("setMarkedDays([])");
    expect(src).toContain('localStorage.removeItem("whealth-cycle-history")');
    expect(src).toContain("saveImportedMetadata(null)");
    expect(src).toContain("clearLegacyImportedStorage()");
  });
});
