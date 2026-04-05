/**
 * Simple cycle analytics computed on the client from current cycle params.
 * No server calls; no raw cycle history sent. Used only by client code (do not import in API routes).
 * With Epic 4: optional imported Apple Health data adds cycle length trend (avg, min, max).
 */

import type { CycleParams, AppleHealthCycleData } from "./types";

function parseDate(isoDate: string): Date | null {
  const parsed = new Date(isoDate + "T00:00:00");
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function daysBetween(start: Date, end: Date): number {
  return Math.floor(
    (end.getTime() - start.getTime()) / (24 * 60 * 60 * 1000)
  );
}

function addDays(date: Date, days: number): Date {
  const out = new Date(date);
  out.setDate(out.getDate() + days);
  return out;
}

function formatISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export type ImportedCycleStats = {
  /** Average cycle length (days) from consecutive period starts. */
  avgCycleLength: number;
  /** Min cycle length (days). */
  minCycleLength: number;
  /** Max cycle length (days). */
  maxCycleLength: number;
  /** Number of cycles (gaps between period starts). */
  cycleCount: number;
};

export type SimpleCycleAnalytics = {
  /** User's typical cycle length (days). */
  cycleLength: number;
  /** Next expected period start (YYYY-MM-DD), or null if unknown. */
  nextExpectedPeriod: string | null;
  /** Days until next expected period; negative if past. */
  daysUntilNextPeriod: number | null;
  /** From imported Apple Health data, when provided. */
  imported?: ImportedCycleStats;
};

/**
 * Computes cycle length stats from consecutive period start dates (gaps in days).
 * Client-only; used when imported data is available.
 */
export function getImportedCycleStats(
  periodStartDates: string[]
): ImportedCycleStats | null {
  if (periodStartDates.length < 2) return null;
  const lengths: number[] = [];
  for (let i = 1; i < periodStartDates.length; i++) {
    const a = parseDate(periodStartDates[i - 1]);
    const b = parseDate(periodStartDates[i]);
    if (a && b) {
      const days = daysBetween(a, b);
      if (days >= 14 && days <= 60) lengths.push(days);
    }
  }
  if (lengths.length === 0) return null;
  const sum = lengths.reduce((s, n) => s + n, 0);
  return {
    avgCycleLength: Math.round(sum / lengths.length),
    minCycleLength: Math.min(...lengths),
    maxCycleLength: Math.max(...lengths),
    cycleCount: lengths.length,
  };
}

/**
 * Computes simple analytics from current cycle params (client-side only).
 * Optionally uses imported Apple Health data for cycle length trend.
 */
export function getSimpleAnalytics(
  params: CycleParams,
  referenceDate: Date = new Date(),
  importedData: AppleHealthCycleData | null = null
): SimpleCycleAnalytics {
  const { lastPeriodStart, cycleLength } = params;
  const start = parseDate(lastPeriodStart);
  const ref = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  if (!start) {
    const imported =
      importedData != null
        ? getImportedCycleStats(importedData.periodStartDates)
        : null;
    return {
      cycleLength,
      nextExpectedPeriod: null,
      daysUntilNextPeriod: null,
      ...(imported && { imported }),
    };
  }

  const daysSinceStart = daysBetween(start, ref);
  const cycleIndex = Math.floor(daysSinceStart / cycleLength);
  const nextPeriodStart = addDays(start, (cycleIndex + 1) * cycleLength);
  const nextExpectedPeriod = formatISO(nextPeriodStart);
  const daysUntilNextPeriod = daysBetween(ref, nextPeriodStart);

  const imported =
    importedData != null
      ? getImportedCycleStats(importedData.periodStartDates)
      : null;

  return {
    cycleLength,
    nextExpectedPeriod,
    daysUntilNextPeriod,
    ...(imported && { imported }),
  };
}
