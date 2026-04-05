/**
 * Tests for AccountDrawer: shell title, close controls, open/closed state.
 */

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect } from "vitest";
import { AccountDrawer } from "./AccountDrawer";

describe("AccountDrawer", () => {
  it("returns null when isOpen is false", () => {
    const html = renderToStaticMarkup(
      React.createElement(
        AccountDrawer,
        { isOpen: false, onClose: () => {} },
        React.createElement("span", null, "Content")
      )
    );
    expect(html).toBe("");
  });

  it("renders overlay and panel with title Account when isOpen is true", () => {
    const html = renderToStaticMarkup(
      React.createElement(
        AccountDrawer,
        { isOpen: true, onClose: () => {} },
        React.createElement("span", null, "Drawer content")
      )
    );
    expect(html).toContain("Account");
    expect(html).toContain("Drawer content");
    expect(html).toContain('role="dialog"');
    expect(html).toContain('aria-label="Account"');
  });

  it("includes close button with accessible label when open (no duplicate sr-only)", () => {
    const html = renderToStaticMarkup(
      React.createElement(AccountDrawer, { isOpen: true, onClose: () => {} }, null)
    );
    expect(html).toContain('aria-label="Close"');
    expect(html).not.toContain("sr-only");
  });

  it("overlay has close aria-label for accessibility", () => {
    const html = renderToStaticMarkup(
      React.createElement(AccountDrawer, { isOpen: true, onClose: () => {} }, null)
    );
    expect(html).toContain('aria-label="Close account drawer"');
  });
});
