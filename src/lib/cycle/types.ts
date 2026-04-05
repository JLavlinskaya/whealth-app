/**
 * Cycle and phase types for client-side cycle logic.
 * Used only by client code (no import in API routes).
 */


/** Four-phase model per architecture/backend-logic. */
export type CyclePhase =
  | "menstrual"
  | "follicular"
  | "ovulatory"
  | "luteal";

/** Result of computing current cycle position and phase from last period + cycle length. */
export type CycleState = {
  /** Current day in cycle (1-based; day 1 = first day of period). */
  cycleDay: number;
  /** Phase for the current cycle day. */
  phase: CyclePhase;
  /** True when past typical cycle end without a new period (prompt "Has your period started?"). */
  isPastTypicalEnd: boolean;
};

/** Input params for cycle/phase computation (matches API shape). */
export type CycleParams = {
  lastPeriodStart: string;
  cycleLength: number;
  lutealLength?: number;
  periodLength?: number;
  onboardingCompletedAt?: string;
};

/** Parsed cycle data from an Apple Health export (PDF or XML). Client-only; not sent to server. */
export type AppleHealthCycleData = {
  /** Period start dates (YYYY-MM-DD), sorted ascending. */
  periodStartDates: string[];
};


/**
 * Marked days: set of dates (YYYY-MM-DD) stored device-only.
 * Source of truth for calendar/cycle derivation (Epic 11). No server sync.
 */
export type MarkedDays = string[];

/**
 * One imported cycle from Apple Health PDF (Story 18.1).
 * Three stored fields only; periodEnd = cycleStart + periodLength - 1 (derive inline where needed).
 */
export type ImportedCycle = {
  /** Cycle start date = period start date (YYYY-MM-DD). */
  cycleStart: string;
  /** Cycle end date (YYYY-MM-DD), or null for ongoing cycles. */
  cycleEnd: string | null;
  /** Number of period days in this cycle. */
  periodLength: number;
};

/**
 * One cycle derived from marked days (Story 11.2).
 * First menstrual day of a menstruation episode = start of cycle (day 1).
 * Derived on read from marked days; not persisted as source of truth.
 */
export type DerivedCycle = {
  /** First day of this cycle (= periodStart). */
  cycleStart: string;
  /** Last day of this derived cycle (= periodEnd / last marked menstrual day). */
  cycleEnd: string;
  /** First marked (menstrual) day of this period. */
  periodStart: string;
  /** Last marked (menstrual) day of this period. */
  periodEnd: string;
};
