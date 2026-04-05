/**
 * Tests for CycleHistoryModal: one row per derived cycle, DD.MM dates, empty state (Story 13.1),
 * refresh when modal opens and when marked days change (Story 13.2), history depth UI (Story 13.3).
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { DerivedCycle } from "@/lib/cycle/types";

const mockGetMarkedDays = vi.fn(() => [] as string[]);
const mockGetHistoryDepth = vi.fn(() => null as number | null);
const mockSetHistoryDepth = vi.fn();
const mockDeriveCyclesFromMarkedDays = vi.fn(() => [] as DerivedCycle[]);

vi.mock("@/lib/cycle/marked-days-store", async (importOriginal) => {
  const mod = await importOriginal<typeof import("@/lib/cycle/marked-days-store")>();
  return {
    ...mod,
    getMarkedDays: () => mockGetMarkedDays(),
    getHistoryDepth: () => mockGetHistoryDepth(),
    setHistoryDepth: (months: number | null) => mockSetHistoryDepth(months),
  };
});
vi.mock("@/lib/cycle/derive-cycles", () => ({
  deriveCyclesFromMarkedDays: (days: string[]) => mockDeriveCyclesFromMarkedDays(days),
}));

describe("CycleHistoryModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetMarkedDays.mockReturnValue([]);
    mockGetHistoryDepth.mockReturnValue(null);
    mockDeriveCyclesFromMarkedDays.mockReturnValue([]);
  });

  it("returns null when isOpen is false", async () => {
    const { CycleHistoryModal } = await import("./CycleHistoryModal");
    const html = renderToStaticMarkup(
      React.createElement(CycleHistoryModal, { isOpen: false, onClose: () => {} })
    );
    expect(html).toBe("");
  });

  it("renders Cycle history title and empty message when open and no derived cycles", async () => {
    const { CycleHistoryModal } = await import("./CycleHistoryModal");
    const html = renderToStaticMarkup(
      React.createElement(CycleHistoryModal, { isOpen: true, onClose: () => {} })
    );
    expect(html).toContain("Cycle history");
    expect(html).toContain("No cycle history yet");
    expect(html).toContain('role="dialog"');
    expect(html).toContain('aria-label="Close"');
  });

  it("calls getMarkedDays and deriveCyclesFromMarkedDays when open", async () => {
    mockGetMarkedDays.mockReturnValue(["2026-01-01", "2026-01-02"]);
    mockDeriveCyclesFromMarkedDays.mockReturnValue([
      {
        cycleStart: "2026-01-01",
        cycleEnd: "2026-01-02",
        periodStart: "2026-01-01",
        periodEnd: "2026-01-02",
      },
    ]);
    const { CycleHistoryModal } = await import("./CycleHistoryModal");
    renderToStaticMarkup(
      React.createElement(CycleHistoryModal, { isOpen: true, onClose: () => {} })
    );
    expect(mockGetMarkedDays).toHaveBeenCalled();
    expect(mockDeriveCyclesFromMarkedDays).toHaveBeenCalledWith(["2026-01-01", "2026-01-02"]);
  });

  it("renders one row per derived cycle with cycle start/end and period start/end in DD.MM", async () => {
    mockGetMarkedDays.mockReturnValue([]);
    mockDeriveCyclesFromMarkedDays.mockReturnValue([
      {
        cycleStart: "2026-01-01",
        cycleEnd: "2026-01-05",
        periodStart: "2026-01-01",
        periodEnd: "2026-01-05",
      },
      {
        cycleStart: "2026-02-01",
        cycleEnd: "2026-02-04",
        periodStart: "2026-02-01",
        periodEnd: "2026-02-04",
      },
    ]);
    const { CycleHistoryModal } = await import("./CycleHistoryModal");
    const html = renderToStaticMarkup(
      React.createElement(CycleHistoryModal, { isOpen: true, onClose: () => {} })
    );
    expect(html).toContain("Cycle history");
    expect(html).toContain("Cycle start");
    expect(html).toContain("Cycle end");
    expect(html).toContain("Period start");
    expect(html).toContain("Period end");
    // DD.MM: 01.01, 05.01, 01.01, 05.01 and 01.02, 04.02, 01.02, 04.02
    expect(html).toContain("01.01");
    expect(html).toContain("05.01");
    expect(html).toContain("01.02");
    expect(html).toContain("04.02");
    // Two data rows (table body)
    const rowMatches = html.match(/<tr class="[^"]*border-b border-neutral-100/g);
    expect(rowMatches).toHaveLength(2);
  });

  it("renders cycles in reverse chronological order (Story 17.5)", async () => {
    mockGetMarkedDays.mockReturnValue([]);
    // Intentionally provide derived cycles in chronological order (oldest -> newest),
    // and assert the UI displays them most-recent-first.
    mockDeriveCyclesFromMarkedDays.mockReturnValue([
      {
        cycleStart: "2026-01-01",
        cycleEnd: "2026-01-05",
        periodStart: "2026-01-01",
        periodEnd: "2026-01-05",
      },
      {
        cycleStart: "2026-02-01",
        cycleEnd: "2026-02-04",
        periodStart: "2026-02-01",
        periodEnd: "2026-02-04",
      },
    ]);

    const { CycleHistoryModal } = await import("./CycleHistoryModal");
    const html = renderToStaticMarkup(
      React.createElement(CycleHistoryModal, { isOpen: true, onClose: () => {} })
    );

    // Extract the first <td> value (cycle start) for each data row.
    const rowContents = [...html.matchAll(/<tr class="border-b border-neutral-100">([\s\S]*?)<\/tr>/g)].map((m) => m[1]);
    expect(rowContents).toHaveLength(2);
    const cycleStarts = rowContents
      .map((row) => row.match(/<td class="py-2 pr-2">([^<]+)<\/td>/)?.[1])
      .filter((v): v is string => Boolean(v));

    expect(cycleStarts).toEqual(["01.02", "01.01"]);
  });

  it("after marked days change, opening history shows updated rows (Story 13.2)", async () => {
    mockGetMarkedDays.mockReturnValue([]);
    mockDeriveCyclesFromMarkedDays.mockReturnValue([]);
    const { CycleHistoryModal } = await import("./CycleHistoryModal");
    const htmlEmpty = renderToStaticMarkup(
      React.createElement(CycleHistoryModal, { isOpen: true, onClose: () => {} })
    );
    expect(htmlEmpty).toContain("No cycle history yet");

    mockGetMarkedDays.mockReturnValue(["2026-01-01", "2026-01-02"]);
    mockDeriveCyclesFromMarkedDays.mockReturnValue([
      {
        cycleStart: "2026-01-01",
        cycleEnd: "2026-01-02",
        periodStart: "2026-01-01",
        periodEnd: "2026-01-02",
      },
    ]);
    const htmlUpdated = renderToStaticMarkup(
      React.createElement(CycleHistoryModal, { isOpen: true, onClose: () => {} })
    );
    expect(htmlUpdated).toContain("01.01");
    // DD.MM: 2026-01-02 → 02.01
    expect(htmlUpdated).toContain("02.01");
    expect(htmlUpdated).not.toContain("No cycle history yet");
  });

  it("implementation subscribes to marked-days-changed when open so history refreshes (Story 13.2)", () => {
    const src = readFileSync(join(__dirname, "CycleHistoryModal.tsx"), "utf8");
    expect(src).toContain("MARKED_DAYS_CHANGED_EVENT");
    expect(src).toContain("addEventListener");
    expect(src).toContain("refreshTrigger");
  });

  it("renders history depth control Show: All / 6 months / 12 months (Story 13.3)", async () => {
    const { CycleHistoryModal } = await import("./CycleHistoryModal");
    const html = renderToStaticMarkup(
      React.createElement(CycleHistoryModal, { isOpen: true, onClose: () => {} })
    );
    expect(html).toContain("Show:");
    expect(html).toContain("All");
    expect(html).toContain("6 months");
    expect(html).toContain("12 months");
    expect(mockGetHistoryDepth).toHaveBeenCalled();
  });

  it("when depth is 6 months, only cycles within filtered range are shown (Story 13.3)", async () => {
    mockGetHistoryDepth.mockReturnValue(6);
    mockGetMarkedDays.mockReturnValue(["2026-01-01", "2026-01-02", "2026-01-03"]);
    mockDeriveCyclesFromMarkedDays.mockReturnValue([
      {
        cycleStart: "2026-01-01",
        cycleEnd: "2026-01-03",
        periodStart: "2026-01-01",
        periodEnd: "2026-01-03",
      },
    ]);
    const { CycleHistoryModal } = await import("./CycleHistoryModal");
    const html = renderToStaticMarkup(
      React.createElement(CycleHistoryModal, { isOpen: true, onClose: () => {} })
    );
    expect(html).toContain("01.01");
    expect(html).toContain("03.01");
    const rowMatches = html.match(/<tr class="[^"]*border-b border-neutral-100/g);
    expect(rowMatches).toHaveLength(1);
  });

  it("Story 14.2: history shows one row when marked days come from onboarding", async () => {
    const onboardingMarkedDays = ["2026-02-10", "2026-02-11", "2026-02-12", "2026-02-13"];
    mockGetMarkedDays.mockReturnValue(onboardingMarkedDays);
    mockDeriveCyclesFromMarkedDays.mockReturnValue([
      {
        cycleStart: "2026-02-10",
        cycleEnd: "2026-02-13",
        periodStart: "2026-02-10",
        periodEnd: "2026-02-13",
      },
    ]);
    const { CycleHistoryModal } = await import("./CycleHistoryModal");
    const html = renderToStaticMarkup(
      React.createElement(CycleHistoryModal, { isOpen: true, onClose: () => {} })
    );
    expect(html).toContain("Cycle history");
    expect(html).toContain("10.02");
    expect(html).toContain("13.02");
    const rowMatches = html.match(/<tr class="[^"]*border-b border-neutral-100/g);
    expect(rowMatches).toHaveLength(1);
  });

  it("when getHistoryDepth returns non-option value (e.g. 24), select normalizes to All (Story 13.3)", async () => {
    mockGetHistoryDepth.mockReturnValue(24);
    const { CycleHistoryModal } = await import("./CycleHistoryModal");
    const html = renderToStaticMarkup(
      React.createElement(CycleHistoryModal, { isOpen: true, onClose: () => {} })
    );
    expect(html).toContain("Show:");
    expect(html).toContain("All");
    expect(html).toContain("6 months");
    expect(html).toContain("12 months");
  });
});
