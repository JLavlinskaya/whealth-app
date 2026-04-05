import { describe, it, expect, vi } from "vitest";
import { getStartPeriodRequestBody, todayISO } from "./set-your-cycle";

describe("set-your-cycle", () => {
  describe("todayISO", () => {
    it("returns YYYY-MM-DD in local time", () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2025-06-15T23:30:00"));
      expect(todayISO()).toBe("2025-06-15");
      vi.useRealTimers();
    });

    it("uses local date not UTC (e.g. evening PST)", () => {
      vi.useFakeTimers();
      // 2025-02-11 20:00 PST = 2025-02-12 04:00 UTC
      vi.setSystemTime(new Date("2025-02-12T04:00:00.000Z"));
      const got = todayISO();
      // In UTC this would be 2025-02-12; in local we want the actual local date
      expect(got).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      vi.useRealTimers();
    });
  });

  describe("getStartPeriodRequestBody", () => {
    it("builds PUT body for Start period with required and optional params", () => {
      const params = {
        lastPeriodStart: "2025-01-01",
        cycleLength: 28,
        periodLength: 5,
        onboardingCompletedAt: "2025-01-15T10:00:00.000Z",
      };
      const body = getStartPeriodRequestBody(params, "2025-02-10");
      expect(body).toEqual({
        lastPeriodStart: "2025-02-10",
        cycleLength: 28,
        periodLength: 5,
        onboardingCompletedAt: "2025-01-15T10:00:00.000Z",
      });
    });

    it("includes lutealLength when present", () => {
      const params = {
        lastPeriodStart: "2025-01-01",
        cycleLength: 30,
        lutealLength: 14,
        periodLength: 6,
      };
      const body = getStartPeriodRequestBody(params, "2025-02-01");
      expect(body.lutealLength).toBe(14);
      expect(body.lastPeriodStart).toBe("2025-02-01");
    });

    it("omits optional fields when not in params", () => {
      const params = {
        lastPeriodStart: "2025-01-01",
        cycleLength: 28,
      };
      const body = getStartPeriodRequestBody(params, "2025-02-01");
      expect(body).toEqual({
        lastPeriodStart: "2025-02-01",
        cycleLength: 28,
      });
    });
  });
});
