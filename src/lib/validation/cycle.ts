import { z } from "zod";

/** ISO 8601 date string (YYYY-MM-DD). */
const isoDateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Must be YYYY-MM-DD")
  .refine((s) => !Number.isNaN(Date.parse(s)), "Invalid date");

/** Cycle length in reasonable range 21–45 days (per architecture). */
const cycleLengthSchema = z.number().int().min(21).max(45);

/** Optional luteal length in reasonable range (e.g. 10–18 days). */
const lutealLengthSchema = z.number().int().min(10).max(18).optional();

/** Period length in days (1–10); used for phase logic (menstrual = days 1–periodLength). */
const periodLengthSchema = z.number().int().min(1).max(10).optional();

/** ISO 8601 date or timestamp; set when user completes onboarding. */
const onboardingCompletedAtSchema = z
  .string()
  .refine((s) => !Number.isNaN(Date.parse(s)), "Invalid date or datetime")
  .optional();

/** Schema for cycle params as returned by GET /api/me/cycle (single source for runtime validation). */
export const cycleParamsSchema = z.object({
  lastPeriodStart: isoDateString,
  cycleLength: cycleLengthSchema,
  lutealLength: lutealLengthSchema.optional(),
  periodLength: periodLengthSchema,
  onboardingCompletedAt: onboardingCompletedAtSchema,
});

/** GET /api/me/cycle success response: data may be null when user has no settings. */
export const getCycleParamsResponseSchema = z.object({
  data: cycleParamsSchema.nullable(),
});

export const putCycleParamsSchema = z.object({
  lastPeriodStart: isoDateString,
  cycleLength: cycleLengthSchema,
  lutealLength: lutealLengthSchema,
  periodLength: periodLengthSchema,
  onboardingCompletedAt: onboardingCompletedAtSchema,
});

export type PutCycleParams = z.infer<typeof putCycleParamsSchema>;
