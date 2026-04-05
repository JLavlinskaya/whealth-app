/**
 * Unit-level contract test: /onboarding page calls redirect to /cycle-tracking (Epic 10.1).
 * This verifies the redirect target; for full HTTP redirect behavior use an integration or E2E test.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

const mockRedirect = vi.fn();
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    mockRedirect(url);
    throw new Error("REDIRECT");
  },
}));

describe("Onboarding route", () => {
  beforeEach(() => {
    mockRedirect.mockClear();
  });

  it("redirects to /cycle-tracking", async () => {
    const { default: OnboardingRedirect } = await import("./page");
    expect(() => OnboardingRedirect()).toThrow("REDIRECT");
    expect(mockRedirect).toHaveBeenCalledWith("/cycle-tracking");
  });
});
