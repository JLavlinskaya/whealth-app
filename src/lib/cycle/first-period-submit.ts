import { putCycleParamsSchema } from "@/lib/validation/cycle";

type SaveCycleParamsResult = {
  ok: boolean;
  message?: string;
};

type SubmitFirstPeriodOnboardingInput = {
  selectedRange: string[];
  cycleLength: number | "";
  hasOnboardingCompletedAt: boolean;
  periodLengthMax: number;
  persistMarkedDays: (dates: string[]) => void;
  saveCycleParams: (body: unknown) => Promise<SaveCycleParamsResult>;
};

type SubmitFirstPeriodOnboardingResult =
  | { ok: true }
  | { ok: false; message: string };

/**
 * Validates onboarding first-period input, saves cycle params to API,
 * and only then persists marked days to local store.
 */
export async function submitFirstPeriodOnboarding(
  input: SubmitFirstPeriodOnboardingInput
): Promise<SubmitFirstPeriodOnboardingResult> {
  const {
    selectedRange,
    cycleLength,
    hasOnboardingCompletedAt,
    periodLengthMax,
    persistMarkedDays,
    saveCycleParams,
  } = input;

  if (selectedRange.length === 0) {
    return { ok: false, message: "Please select your last period dates on the calendar." };
  }

  if (selectedRange.length > periodLengthMax) {
    return {
      ok: false,
      message: `Period length must be ${periodLengthMax} days or fewer. Please adjust your selection.`,
    };
  }

  const cycleLengthNum = cycleLength === "" ? NaN : Number(cycleLength);
  const parsed = putCycleParamsSchema.safeParse({
    lastPeriodStart: selectedRange[0],
    cycleLength: Number.isNaN(cycleLengthNum) ? undefined : cycleLengthNum,
    periodLength: selectedRange.length,
  });

  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    return {
      ok: false,
      message:
        fieldErrors.lastPeriodStart?.[0]
        ?? fieldErrors.cycleLength?.[0]
        ?? fieldErrors.periodLength?.[0]
        ?? "Please fix the fields above.",
    };
  }

  const body = {
    ...parsed.data,
    ...(!hasOnboardingCompletedAt && {
      onboardingCompletedAt: new Date().toISOString(),
    }),
  };

  const saveResult = await saveCycleParams(body);
  if (!saveResult.ok) {
    return {
      ok: false,
      message: saveResult.message ?? "Something went wrong. Please try again.",
    };
  }

  persistMarkedDays(selectedRange);
  return { ok: true };
}
