/**
 * Tests for HeaderAccount: avatar opens drawer, Clerk hooks mocked.
 */

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, vi, beforeEach } from "vitest";

const mockSignOut = vi.fn();
vi.mock("@clerk/nextjs", () => ({
  useUser: () => ({
    isLoaded: true,
    user: {
      imageUrl: null,
      firstName: "Jane",
      username: "jane",
    },
  }),
  useClerk: () => ({ signOut: mockSignOut }),
}));

describe("HeaderAccount", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    vi.unmock("./AccountDrawer");
  });

  it("renders avatar button with Open account aria-label", async () => {
    const { HeaderAccount } = await import("./HeaderAccount");
    const html = renderToStaticMarkup(React.createElement(HeaderAccount));
    expect(html).toContain('aria-label="Open account"');
  });

  it("drawer is closed by default so Account title not in initial render", async () => {
    const { HeaderAccount } = await import("./HeaderAccount");
    const html = renderToStaticMarkup(React.createElement(HeaderAccount));
    // Drawer when closed renders null; when open would show "Account" and drawer items
    expect(html).not.toContain("Account");
    expect(html).not.toContain(">History<");
  });

  it("renders without error and shows drawer items via mock", async () => {
    vi.doMock("./AccountDrawer", () => ({
      // Intentionally ignore isOpen: we only want to assert the JSX ordering of drawer items.
      AccountDrawer: ({ children }: { children: React.ReactNode }) =>
        React.createElement("div", { "data-testid": "drawer" }, children),
    }));
    const { HeaderAccount } = await import("./HeaderAccount");
    const html = renderToStaticMarkup(React.createElement(HeaderAccount));
    expect(html).toContain("Open account");
    expect(html).toContain("History");
  });

  it("renders drawer items in correct order: History first (Story 17.6)", async () => {
    vi.doMock("./AccountDrawer", () => ({
      // Intentionally ignore isOpen: we only want to assert the JSX ordering of drawer items.
      AccountDrawer: ({ children }: { children: React.ReactNode }) =>
        React.createElement("div", { "data-testid": "drawer" }, children),
    }));
    const { HeaderAccount } = await import("./HeaderAccount");
    const html = renderToStaticMarkup(React.createElement(HeaderAccount));

    // Narrow to the list markup to avoid accidental matches elsewhere.
    const ulStart = html.indexOf('<ul class="space-y-4">');
    const ulEnd = ulStart === -1 ? -1 : html.indexOf("</ul>", ulStart);
    const listHtml = ulStart === -1 || ulEnd === -1 ? html : html.slice(ulStart, ulEnd + 5);

    const historyIdx = listHtml.indexOf(">History<");
    const backupIdx = listHtml.indexOf(">Backup &amp; restore<");
    const importIdx = listHtml.indexOf(">Import from Apple Health<");
    const deleteAllIdx = listHtml.indexOf(">Delete all data<");
    const deleteAccountIdx = listHtml.indexOf(">Delete account<");
    const signOutIdx = listHtml.indexOf(">Sign out<");

    // All items must be present
    expect(historyIdx).toBeGreaterThan(-1);
    expect(backupIdx).toBeGreaterThan(-1);
    expect(importIdx).toBeGreaterThan(-1);
    expect(deleteAllIdx).toBeGreaterThan(-1);
    expect(deleteAccountIdx).toBeGreaterThan(-1);
    expect(signOutIdx).toBeGreaterThan(-1);

    // History must appear before all other items
    expect(historyIdx).toBeLessThan(backupIdx);
    expect(historyIdx).toBeLessThan(importIdx);
    expect(historyIdx).toBeLessThan(deleteAllIdx);
    expect(historyIdx).toBeLessThan(deleteAccountIdx);
    expect(historyIdx).toBeLessThan(signOutIdx);

    // Full expected order
    expect(backupIdx).toBeLessThan(importIdx);
    expect(importIdx).toBeLessThan(deleteAllIdx);
    expect(deleteAllIdx).toBeLessThan(deleteAccountIdx);
    expect(deleteAccountIdx).toBeLessThan(signOutIdx);
  });
});
