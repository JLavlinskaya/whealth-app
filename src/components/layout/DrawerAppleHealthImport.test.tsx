/**
 * Tests for DrawerAppleHealthImport (Stories 19.1, 20.2).
 */

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/cycle/apple-health", () => ({
  parseAppleHealthFile: vi.fn(),
  extractPdfText: vi.fn(),
  parseAppleHealthPDF: vi.fn(() => []),
  parseDatesFromText: vi.fn(() => []),
  APPLE_HEALTH_ACCEPT: ".pdf,.zip,application/xml",
}));
vi.mock("@/lib/cycle/imported-storage", () => ({
  loadImportedMetadata: () => null,
  saveImportedMetadata: vi.fn(),
}));
vi.mock("@/lib/cycle/import-merge", () => ({
  mergeImportedDays: vi.fn(),
  computePeriodDays: vi.fn(() => []),
}));

describe("DrawerAppleHealthImport", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders Import from Apple Health heading and Choose file button", async () => {
    const { DrawerAppleHealthImport } = await import("./DrawerAppleHealthImport");
    const html = renderToStaticMarkup(React.createElement(DrawerAppleHealthImport));
    expect(html).toContain("Import from Apple Health");
    expect(html).toContain("Choose file");
  });

  it("mentions PDF and device-only processing", async () => {
    const { DrawerAppleHealthImport } = await import("./DrawerAppleHealthImport");
    const html = renderToStaticMarkup(React.createElement(DrawerAppleHealthImport));
    expect(html).toContain("PDF");
    expect(html).toContain("device");
  });
});

