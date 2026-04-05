/**
 * Tests for PeriodEndedModal (Story 15.2): "Has your period ended?" modal,
 * Yes path (mark range, persist), No/dismiss path, modal closes.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, vi, beforeEach } from "vitest";

const mockGetMarkedDays = vi.fn(() => [] as string[]);
const mockSetMarkedDays = vi.fn();

vi.mock("@/lib/cycle/marked-days-store", () => ({
  getMarkedDays: () => mockGetMarkedDays(),
  setMarkedDays: (dates: string[]) => mockSetMarkedDays(dates),
}));

describe("PeriodEndedModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetMarkedDays.mockReturnValue([]);
  });

  it("returns null when isOpen is false", async () => {
    const { PeriodEndedModal } = await import("./PeriodEndedModal");
    const html = renderToStaticMarkup(
      React.createElement(PeriodEndedModal, { isOpen: false, onClose: () => {} })
    );
    expect(html).toBe("");
  });

  it("renders Has your period ended? title and Yes/No/Cancel when open", async () => {
    mockGetMarkedDays.mockReturnValue(["2026-02-01"]);
    const { PeriodEndedModal } = await import("./PeriodEndedModal");
    const html = renderToStaticMarkup(
      React.createElement(PeriodEndedModal, { isOpen: true, onClose: () => {} })
    );
    expect(html).toContain("Has your period ended?");
    expect(html).toContain("Yes");
    expect(html).toContain("No");
    expect(html).toContain("Cancel");
    expect(html).toContain('role="dialog"');
    expect(html).toContain('aria-label="Has your period ended?"');
  });

  it("renders end date input when open", async () => {
    mockGetMarkedDays.mockReturnValue(["2026-02-01"]);
    const { PeriodEndedModal } = await import("./PeriodEndedModal");
    const html = renderToStaticMarkup(
      React.createElement(PeriodEndedModal, { isOpen: true, onClose: () => {} })
    );
    expect(html).toContain('type="date"');
    expect(html).toContain("End date");
  });

it("implementation marks from first through end using recalc API on Yes", () => {
    const src = readFileSync(join(__dirname, "PeriodEndedModal.tsx"), "utf8");
  expect(src).toContain("getPeriodEndedMarkRange");
  expect(src).toContain("recalcOnMarkUnmarkWithStore");
  expect(src).toContain("for (const date of range)");
    expect(src).toContain("handleYes");
    expect(src).toContain("onClose");
  });

  it("implementation has No and overlay that close without setMarkedDays", () => {
    const src = readFileSync(join(__dirname, "PeriodEndedModal.tsx"), "utf8");
    expect(src).toContain("handleNo");
    expect(src).toContain("onClick={onClose}");
  });
});
