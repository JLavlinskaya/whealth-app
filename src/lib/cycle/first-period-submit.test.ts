import { describe, it, expect, vi } from "vitest";
import { submitFirstPeriodOnboarding } from "./first-period-submit";
import { deriveCyclesFromMarkedDays } from "./derive-cycles";

describe("submitFirstPeriodOnboarding", () => {
  it("returns validation error when range is empty", async () => {
    const persistMarkedDays = vi.fn();
    const saveCycleParams = vi.fn();

    const result = await submitFirstPeriodOnboarding({
      selectedRange: [],
      cycleLength: 28,
      hasOnboardingCompletedAt: false,
      periodLengthMax: 10,
      persistMarkedDays,
      saveCycleParams,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.message).toContain("Please select your last period dates");
    }
    expect(saveCycleParams).not.toHaveBeenCalled();
    expect(persistMarkedDays).not.toHaveBeenCalled();
  });

  it("does not persist marked days when API save fails", async () => {
    const selectedRange = ["2026-02-01", "2026-02-02", "2026-02-03"];
    const persistMarkedDays = vi.fn();
    const saveCycleParams = vi.fn().mockResolvedValue({
      ok: false,
      message: "Server rejected payload",
    });

    const result = await submitFirstPeriodOnboarding({
      selectedRange,
      cycleLength: 28,
      hasOnboardingCompletedAt: false,
      periodLengthMax: 10,
      persistMarkedDays,
      saveCycleParams,
    });

    expect(result).toEqual({
      ok: false,
      message: "Server rejected payload",
    });
    expect(saveCycleParams).toHaveBeenCalledTimes(1);
    expect(persistMarkedDays).not.toHaveBeenCalled();
  });

  it("persists exact selected range after successful API save", async () => {
    const selectedRange = ["2026-02-01", "2026-02-02", "2026-02-03"];
    const persistMarkedDays = vi.fn();
    const saveCycleParams = vi.fn().mockResolvedValue({ ok: true });

    const result = await submitFirstPeriodOnboarding({
      selectedRange,
      cycleLength: 29,
      hasOnboardingCompletedAt: false,
      periodLengthMax: 10,
      persistMarkedDays,
      saveCycleParams,
    });

    expect(result).toEqual({ ok: true });
    expect(saveCycleParams).toHaveBeenCalledTimes(1);
    expect(persistMarkedDays).toHaveBeenCalledTimes(1);
    expect(persistMarkedDays).toHaveBeenCalledWith(selectedRange);
  });

  it("Story 14.2: after successful onboarding submit, calendar and history read the same data", async () => {
    const selectedRange = [
      "2026-02-10",
      "2026-02-11",
      "2026-02-12",
      "2026-02-13",
    ];
    let persistedMarkedDays: string[] = [];
    const persistMarkedDays = vi.fn((dates: string[]) => {
      persistedMarkedDays = dates;
    });
    const saveCycleParams = vi.fn().mockResolvedValue({ ok: true });

    const result = await submitFirstPeriodOnboarding({
      selectedRange,
      cycleLength: 28,
      hasOnboardingCompletedAt: false,
      periodLengthMax: 10,
      persistMarkedDays,
      saveCycleParams,
    });

    expect(result).toEqual({ ok: true });
    // Calendar uses marked-days store directly; should show exactly onboarding range.
    expect(persistedMarkedDays).toEqual(selectedRange);

    // History derives one row from the same marked-days source.
    const derived = deriveCyclesFromMarkedDays(persistedMarkedDays);
    expect(derived).toHaveLength(1);
    expect(derived[0]).toMatchObject({
      periodStart: "2026-02-10",
      periodEnd: "2026-02-13",
      cycleStart: "2026-02-10",
      cycleEnd: "2026-02-13",
    });
  });
});
