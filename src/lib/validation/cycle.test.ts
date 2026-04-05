import { describe, it, expect } from "vitest";
import {
  getCycleParamsResponseSchema,
  cycleParamsSchema,
} from "./cycle";

describe("getCycleParamsResponseSchema", () => {
  it("accepts null data when user has no settings", () => {
    const result = getCycleParamsResponseSchema.safeParse({ data: null });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.data).toBeNull();
  });

  it("accepts valid data with required fields only", () => {
    const payload = {
      data: {
        lastPeriodStart: "2025-01-15",
        cycleLength: 28,
      },
    };
    const result = getCycleParamsResponseSchema.safeParse(payload);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.data).toEqual(payload.data);
      expect(result.data.data?.periodLength).toBeUndefined();
      expect(result.data.data?.onboardingCompletedAt).toBeUndefined();
    }
  });

  it("accepts valid data with periodLength and onboardingCompletedAt", () => {
    const payload = {
      data: {
        lastPeriodStart: "2025-01-15",
        cycleLength: 28,
        periodLength: 5,
        onboardingCompletedAt: "2025-01-20T10:00:00.000Z",
      },
    };
    const result = getCycleParamsResponseSchema.safeParse(payload);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.data?.periodLength).toBe(5);
      expect(result.data.data?.onboardingCompletedAt).toBe(
        "2025-01-20T10:00:00.000Z"
      );
    }
  });

  it("rejects missing data key", () => {
    const result = getCycleParamsResponseSchema.safeParse({});
    expect(result.success).toBe(false);
  });

  it("rejects invalid lastPeriodStart", () => {
    const result = getCycleParamsResponseSchema.safeParse({
      data: {
        lastPeriodStart: "not-a-date",
        cycleLength: 28,
      },
    });
    expect(result.success).toBe(false);
  });

  it("rejects cycleLength out of range", () => {
    const result = getCycleParamsResponseSchema.safeParse({
      data: {
        lastPeriodStart: "2025-01-15",
        cycleLength: 50,
      },
    });
    expect(result.success).toBe(false);
  });

  it("rejects periodLength out of range when present", () => {
    const result = getCycleParamsResponseSchema.safeParse({
      data: {
        lastPeriodStart: "2025-01-15",
        cycleLength: 28,
        periodLength: 15,
      },
    });
    expect(result.success).toBe(false);
  });
});

describe("cycleParamsSchema", () => {
  it("accepts optional periodLength 1–10 and onboardingCompletedAt", () => {
    const payload = {
      lastPeriodStart: "2025-01-01",
      cycleLength: 30,
      periodLength: 7,
      onboardingCompletedAt: "2025-01-05T12:00:00Z",
    };
    const result = cycleParamsSchema.safeParse(payload);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.periodLength).toBe(7);
      expect(result.data.onboardingCompletedAt).toBe("2025-01-05T12:00:00Z");
    }
  });
});
