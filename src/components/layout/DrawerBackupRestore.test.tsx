/**
 * Tests for DrawerBackupRestore (Story 21.2): backup & restore UI.
 */

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

describe("DrawerBackupRestore", () => {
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

  it("renders heading and description", async () => {
    const { DrawerBackupRestore } = await import("./DrawerBackupRestore");
    const html = renderToStaticMarkup(React.createElement(DrawerBackupRestore));
    expect(html).toContain("Backup");
    expect(html).toContain("restore");
    expect(html).toContain("Export or import your period data");
  });

  it("shows Import from file button", async () => {
    const { DrawerBackupRestore } = await import("./DrawerBackupRestore");
    const html = renderToStaticMarkup(React.createElement(DrawerBackupRestore));
    expect(html).toContain("Import from file");
  });

  it("shows 'No data to export yet' when no marked days exist", async () => {
    const { DrawerBackupRestore } = await import("./DrawerBackupRestore");
    const html = renderToStaticMarkup(React.createElement(DrawerBackupRestore));
    expect(html).toContain("No data to export yet");
    expect(html).not.toContain("Export my data");
  });

  it("shows 'No data to export yet' on initial render (SSR-safe: hasData starts false)", async () => {
    // hasData is initialized to false via useState(false) — useEffect runs only on client.
    // renderToStaticMarkup is synchronous and does not run effects, so initial render always
    // shows the no-data state regardless of localStorage contents (prevents hydration mismatch).
    localStorageMock["whealth-marked-days"] = JSON.stringify(["2026-01-01"]);
    const { DrawerBackupRestore } = await import("./DrawerBackupRestore");
    const html = renderToStaticMarkup(React.createElement(DrawerBackupRestore));
    expect(html).toContain("No data to export yet");
    expect(html).not.toContain("Export my data");
  });

  it("renders hidden file input for import", async () => {
    const { DrawerBackupRestore } = await import("./DrawerBackupRestore");
    const html = renderToStaticMarkup(React.createElement(DrawerBackupRestore));
    expect(html).toContain('type="file"');
    expect(html).toContain('accept=".json,application/json"');
  });
});
