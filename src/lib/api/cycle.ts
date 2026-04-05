import { getCycleParamsResponseSchema } from "@/lib/validation/cycle";
import type { CycleParams } from "@/lib/cycle/types";

export type { CycleParams } from "@/lib/cycle/types";

export type GetCycleParamsResponse =
  | { data: CycleParams | null }
  | { error: { code: string; message: string } };

/** Fetches cycle params for the current user. Uses cookies so no auth header needed. */
export async function getCycleParams(): Promise<GetCycleParamsResponse> {
  const res = await fetch("/api/me/cycle", { credentials: "include" });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      error: json?.error ?? { code: "UNKNOWN", message: "Failed to load cycle settings" },
    };
  }
  const parsed = getCycleParamsResponseSchema.safeParse(json);
  if (!parsed.success) {
    return {
      error: {
        code: "INVALID_RESPONSE",
        message: "Invalid cycle settings response from server",
      },
    };
  }
  return { data: parsed.data.data };
}
