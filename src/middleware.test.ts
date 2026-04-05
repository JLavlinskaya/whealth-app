/**
 * Ensures /cycle-tracking and /onboarding are in the protected route list (Epic 10.1).
 */

import { describe, it, expect } from "vitest";
import { PROTECTED_PATH_PATTERNS } from "./middleware";

describe("Middleware protected routes", () => {
  it("includes /cycle-tracking so the route requires auth", () => {
    expect(PROTECTED_PATH_PATTERNS).toContain("/cycle-tracking(.*)");
  });

  it("includes /onboarding so the redirect route requires auth", () => {
    expect(PROTECTED_PATH_PATTERNS).toContain("/onboarding(.*)");
  });
});
