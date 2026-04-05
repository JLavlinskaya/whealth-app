/**
 * Tests for AppLayout navigation (Story 17.1).
 * Verifies nav contains only "Cycle tracking" + avatar — no "Dashboard" text link.
 */

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/components/providers/CycleParamsProvider", () => ({
  CycleParamsProvider: ({ children }: { children: React.ReactNode }) =>
    React.createElement("div", null, children),
}));

vi.mock("@/components/layout/HeaderAccount", () => ({
  HeaderAccount: () => React.createElement("span", null, "avatar-stub"),
}));

describe("AppLayout navigation (Story 17.1)", () => {
  let html: string;

  beforeEach(async () => {
    vi.clearAllMocks();
    const { default: AppLayout } = await import("./layout");
    html = renderToStaticMarkup(
      React.createElement(AppLayout, null, React.createElement("div", null, "child"))
    );
  });

  it("does NOT render a 'Dashboard' text link in the nav", () => {
    expect(html).not.toContain(">Dashboard<");
  });

  it("logo 'whealth' links to /dashboard", () => {
    expect(html).toMatch(/href="\/dashboard"[^>]*>whealth</);
  });

  it("renders 'Cycle tracking' link to /cycle-tracking", () => {
    expect(html).toContain("Cycle tracking");
    expect(html).toContain('href="/cycle-tracking"');
  });

  it("renders HeaderAccount avatar", () => {
    expect(html).toContain("avatar-stub");
  });

  it("nav has exactly two items: Cycle tracking link and avatar (no extra links)", () => {
    const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    expect(hrefs).toEqual(["/dashboard", "/cycle-tracking"]);
  });

  it("nav has aria-label for accessibility", () => {
    expect(html).toContain('aria-label="Main navigation"');
  });
});
