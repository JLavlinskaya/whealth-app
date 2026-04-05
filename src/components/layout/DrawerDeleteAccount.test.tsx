/**
 * Tests for DrawerDeleteAccount (Story 9.7): button, confirmation wording, stub message (no API).
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect } from "vitest";

describe("DrawerDeleteAccount", () => {
  it("renders Delete account button", async () => {
    const { DrawerDeleteAccount } = await import("./DrawerDeleteAccount");
    const html = renderToStaticMarkup(React.createElement(DrawerDeleteAccount));
    expect(html).toContain("Delete account");
  });

  it("source contains confirmation dialog wording and stub message", () => {
    const src = readFileSync(
      join(__dirname, "DrawerDeleteAccount.tsx"),
      "utf8"
    );
    expect(src).toContain("Delete account?");
    expect(src).toContain("permanently remove");
    expect(src).toContain("Account deletion is not yet available");
  });

  it("initial markup does not show confirmation dialog", async () => {
    const { DrawerDeleteAccount } = await import("./DrawerDeleteAccount");
    const html = renderToStaticMarkup(React.createElement(DrawerDeleteAccount));
    expect(html).not.toContain("Delete account?");
  });
});
