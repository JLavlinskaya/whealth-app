/**
 * Tests for period-ended modal trigger (Story 15.1).
 * Trigger: 1–2 days in current streak AND 5+ days since last marked.
 */

import { describe, it, expect } from "vitest";
import { shouldShowPeriodEndedModal } from "./period-ended-trigger";

describe("shouldShowPeriodEndedModal", () => {
  it("returns false when marked days is empty", () => {
    expect(shouldShowPeriodEndedModal([], "2025-02-06")).toBe(false);
  });

  it("shows when streak 1 + 5 days since last marked", () => {
    expect(shouldShowPeriodEndedModal(["2025-02-01"], "2025-02-06")).toBe(true);
  });

  it("shows when streak 2 + 5 days since last marked", () => {
    expect(shouldShowPeriodEndedModal(["2025-02-01", "2025-02-02"], "2025-02-07")).toBe(true);
  });

  it("does not show when streak 3 (more than 2 days)", () => {
    expect(
      shouldShowPeriodEndedModal(["2025-02-01", "2025-02-02", "2025-02-03"], "2025-02-10")
    ).toBe(false);
  });

  it("does not show when streak 1 + 3 days since", () => {
    expect(shouldShowPeriodEndedModal(["2025-02-01"], "2025-02-04")).toBe(false);
  });

  it("does not show when only today is marked (days since = 0)", () => {
    expect(shouldShowPeriodEndedModal(["2025-02-06"], "2025-02-06")).toBe(false);
  });

  it("does not show when streak 1 + 4 days since (boundary)", () => {
    expect(shouldShowPeriodEndedModal(["2025-02-01"], "2025-02-05")).toBe(false);
  });

  it("shows when streak 1 + 6 days since", () => {
    expect(shouldShowPeriodEndedModal(["2025-02-01"], "2025-02-07")).toBe(true);
  });

  it("uses current streak (last consecutive block) when multiple streaks exist", () => {
    // Two streaks: 2025-02-01 (old), 2025-02-10 (current, length 1). 5+ days since 2025-02-10.
    expect(
      shouldShowPeriodEndedModal(["2025-02-01", "2025-02-10"], "2025-02-15")
    ).toBe(true);
  });

  it("does not show when current streak is 3 days (even with older streak)", () => {
    // Current streak: 2025-02-10, 11, 12 (length 3)
    expect(
      shouldShowPeriodEndedModal(["2025-02-01", "2025-02-10", "2025-02-11", "2025-02-12"], "2025-02-20")
    ).toBe(false);
  });

  it("does not show when last marked date is in the future (negative days since)", () => {
    expect(shouldShowPeriodEndedModal(["2025-02-10"], "2025-02-05")).toBe(false);
  });

  it("returns false when todayOverride is invalid", () => {
    expect(shouldShowPeriodEndedModal(["2025-02-01"], "invalid-date")).toBe(false);
  });
});
