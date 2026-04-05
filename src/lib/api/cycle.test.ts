import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { getCycleParams } from "./cycle";

describe("getCycleParams", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(new Response()))
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns data with periodLength and onboardingCompletedAt when API returns them", async () => {
    const mockData = {
      data: {
        lastPeriodStart: "2025-02-01",
        cycleLength: 28,
        periodLength: 5,
        onboardingCompletedAt: "2025-02-10T09:00:00.000Z",
      },
    };
    vi.mocked(fetch).mockResolvedValueOnce(
      new Response(JSON.stringify(mockData), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    const result = await getCycleParams();

    expect("error" in result).toBe(false);
    if (!("error" in result)) {
      expect(result.data).toEqual(mockData.data);
      expect(result.data?.periodLength).toBe(5);
      expect(result.data?.onboardingCompletedAt).toBe(
        "2025-02-10T09:00:00.000Z"
      );
    }
  });

  it("returns data null when API returns { data: null }", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      new Response(JSON.stringify({ data: null }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    const result = await getCycleParams();

    expect("error" in result).toBe(false);
    if (!("error" in result)) expect(result.data).toBeNull();
  });

  it("returns INVALID_RESPONSE error when success body fails schema validation", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          data: { lastPeriodStart: "2025-02-01", cycleLength: 99 },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const result = await getCycleParams();

    expect("error" in result).toBe(true);
    if ("error" in result) {
      expect(result.error.code).toBe("INVALID_RESPONSE");
      expect(result.error.message).toBe(
        "Invalid cycle settings response from server"
      );
    }
  });

  it("returns error when response is not ok", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      new Response(
        JSON.stringify({ error: { code: "UNAUTHORIZED", message: "Sign in required" } }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      )
    );

    const result = await getCycleParams();

    expect("error" in result).toBe(true);
    if ("error" in result) {
      expect(result.error.code).toBe("UNAUTHORIZED");
      expect(result.error.message).toBe("Sign in required");
    }
  });
});
