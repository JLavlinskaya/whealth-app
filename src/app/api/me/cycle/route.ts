import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase/server";
import { putCycleParamsSchema } from "@/lib/validation/cycle";

/** GET /api/me/cycle — Load cycle params for the signed-in user. Returns 401 if unauthenticated. */
export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json(
      { error: { code: "UNAUTHORIZED", message: "Sign in required" } },
      { status: 401 }
    );
  }

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("user_cycle_settings")
    .select("last_period_start, cycle_length, luteal_length, period_length, onboarding_completed_at")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    const message =
      process.env.NODE_ENV === "development" && error.message
        ? `Failed to load cycle settings: ${error.message}`
        : "Failed to load cycle settings";
    return NextResponse.json(
      { error: { code: "DB_ERROR", message } },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json({ data: null }, { status: 200 });
  }

  return NextResponse.json({
    data: {
      lastPeriodStart: data.last_period_start,
      cycleLength: data.cycle_length,
      ...(data.luteal_length != null && { lutealLength: data.luteal_length }),
      ...(data.period_length != null && { periodLength: data.period_length }),
      ...(data.onboarding_completed_at != null && {
        onboardingCompletedAt: data.onboarding_completed_at,
      }),
    },
  });
}

/** PUT /api/me/cycle — Save cycle params. Validates input; returns 400 on validation failure, 401 when unauthenticated. */
export async function PUT(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json(
      { error: { code: "UNAUTHORIZED", message: "Sign in required" } },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: "INVALID_JSON", message: "Invalid JSON body" } },
      { status: 400 }
    );
  }

  const parsed = putCycleParamsSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.flatten().fieldErrors;
    const message =
      typeof first.lastPeriodStart?.[0] === "string"
        ? first.lastPeriodStart[0]
        : typeof first.cycleLength?.[0] === "string"
          ? first.cycleLength[0]
          : typeof first.lutealLength?.[0] === "string"
            ? first.lutealLength[0]
            : typeof first.periodLength?.[0] === "string"
              ? first.periodLength[0]
              : typeof first.onboardingCompletedAt?.[0] === "string"
                ? first.onboardingCompletedAt[0]
                : "Validation failed";
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message } },
      { status: 400 }
    );
  }

  const { lastPeriodStart, cycleLength, lutealLength, periodLength, onboardingCompletedAt } =
    parsed.data;

  const supabase = getSupabase();
  const { error } = await supabase
    .from("user_cycle_settings")
    .upsert(
      {
        user_id: userId,
        last_period_start: lastPeriodStart,
        cycle_length: cycleLength,
        luteal_length: lutealLength ?? null,
        period_length: periodLength ?? null,
        onboarding_completed_at: onboardingCompletedAt ?? null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );

  if (error) {
    return NextResponse.json(
      { error: { code: "DB_ERROR", message: "Failed to save cycle settings" } },
      { status: 500 }
    );
  }

  return NextResponse.json({
    data: {
      lastPeriodStart,
      cycleLength,
      ...(lutealLength != null && { lutealLength }),
      ...(periodLength != null && { periodLength }),
      ...(onboardingCompletedAt != null && { onboardingCompletedAt }),
    },
  });
}
