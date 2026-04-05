"use client";

/**
 * PhaseWheel — animated SVG donut showing all 4 cycle phases.
 * The current phase is always positioned at 12 o'clock via CSS rotation animation.
 * Neutral palette matching existing CycleTimeline pill aesthetics.
 * Respects prefers-reduced-motion.
 * Client-only; parent passes current phase from getCycleState.
 */

import React, { useEffect, useState } from "react";
import type { CyclePhase } from "@/lib/cycle/types";
import { formatPhaseName } from "@/lib/cycle/format";
import { PHASE_COLORS } from "@/lib/cycle/phase-colors";

/** Phase display order for the wheel (clockwise). */
const PHASE_ORDER: readonly CyclePhase[] = [
  "menstrual",
  "follicular",
  "ovulatory",
  "luteal",
] as const;

/** Default phase durations (days) for a 28-day cycle used for segment proportions. */
export const PHASE_WHEEL_DAYS: Record<CyclePhase, number> = {
  menstrual: 5,
  follicular: 9,
  ovulatory: 5,
  luteal: 9,
};

/** Labels rendered inside wheel segments. */
const SHORT_LABELS: Record<CyclePhase, string> = {
  menstrual: "Menstruation",
  follicular: "Follicular",
  ovulatory: "Ovulatory",
  luteal: "Luteal",
};

export interface PhaseWheelProps {
  phase: CyclePhase;
  cycleDay?: number;
  /** SVG rendered width/height in pixels. Default: 150. */
  size?: number;
  /** Show cycleDay number in the center of the donut. Default: true. */
  showNumber?: boolean;
  /** Use PHASE_COLORS fills instead of neutral grays. Default: false. */
  desaturated?: boolean;
}

export function getWheelTransition(reducedMotion: boolean): string {
  return reducedMotion ? "none" : "transform 0.6s ease-in-out";
}

// SVG geometry constants
const CX = 75;
const CY = 75;
const OUTER_R = 60;
const INNER_R = 38;
const MID_R = (OUTER_R + INNER_R) / 2; // 49 — label placement radius

/**
 * Convert angle (0° = 12 o'clock, clockwise) to SVG Cartesian coordinates.
 */
function polarToCartesian(
  cx: number,
  cy: number,
  r: number,
  angleDeg: number
): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.sin(rad),
    y: cy - r * Math.cos(rad),
  };
}

/**
 * Build an SVG path string for a filled donut arc segment.
 * Segment spans startDeg → endDeg (0° = 12 o'clock, clockwise).
 */
function buildArcPath(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startDeg: number,
  endDeg: number
): string {
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  const os = polarToCartesian(cx, cy, outerR, startDeg);
  const oe = polarToCartesian(cx, cy, outerR, endDeg);
  const ie = polarToCartesian(cx, cy, innerR, endDeg);
  const is_ = polarToCartesian(cx, cy, innerR, startDeg);
  return (
    `M ${os.x.toFixed(3)} ${os.y.toFixed(3)} ` +
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${oe.x.toFixed(3)} ${oe.y.toFixed(3)} ` +
    `L ${ie.x.toFixed(3)} ${ie.y.toFixed(3)} ` +
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${is_.x.toFixed(3)} ${is_.y.toFixed(3)} ` +
    `Z`
  );
}

/**
 * Compute the CSS rotation (degrees) to apply to the wheel group so that
 * the midpoint of the given phase segment sits at the 12 o'clock position.
 * Exported for testing.
 */
export function computeRotationDeg(phase: CyclePhase): number {
  const total = Object.values(PHASE_WHEEL_DAYS).reduce((a, b) => a + b, 0);
  let cumulative = 0;
  for (const p of PHASE_ORDER) {
    const pDays = PHASE_WHEEL_DAYS[p];
    const startAngle = (cumulative / total) * 360;
    const endAngle = ((cumulative + pDays) / total) * 360;
    const midAngle = (startAngle + endAngle) / 2;
    if (p === phase) {
      return -midAngle;
    }
    cumulative += pDays;
  }
  return 0;
}

/**
 * PhaseWheel — animated SVG donut.
 * Segments are proportional to PHASE_WHEEL_DAYS; current phase rotates to 12 o'clock.
 */
export function PhaseWheel({
  phase,
  cycleDay,
  size = 150,
  showNumber = true,
  desaturated = false,
}: PhaseWheelProps) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    // Fallback for older Safari MediaQueryList API
    if ("addEventListener" in mq) {
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    }
    mq.addListener(handler);
    return () => mq.removeListener(handler);
  }, []);

  const total = Object.values(PHASE_WHEEL_DAYS).reduce((a, b) => a + b, 0);
  const rotationDeg = computeRotationDeg(phase);

  const ariaLabel =
    cycleDay != null
      ? `Cycle phase wheel: currently ${formatPhaseName(phase)}, Day ${cycleDay}`
      : `Cycle phase wheel: currently ${formatPhaseName(phase)}`;

  // Build segment data
  let cumulative = 0;
  const segments = PHASE_ORDER.map((p) => {
    const pDays = PHASE_WHEEL_DAYS[p];
    const startAngle = (cumulative / total) * 360;
    const endAngle = ((cumulative + pDays) / total) * 360;
    const midAngle = (startAngle + endAngle) / 2;
    const arcPath = buildArcPath(CX, CY, OUTER_R, INNER_R, startAngle, endAngle);
    const textPos = polarToCartesian(CX, CY, MID_R, midAngle);
    cumulative += pDays;
    return { phase: p, arcPath, midAngle, textPos };
  });

  return (
    <svg
      viewBox="0 0 150 150"
      width={size}
      height={size}
      role="img"
      aria-label={ariaLabel}
    >
      <g
        style={{
          transform: `rotate(${rotationDeg}deg)`,
          transformOrigin: `${CX}px ${CY}px`,
          transition: getWheelTransition(reducedMotion),
        }}
      >
        {segments.map(({ phase: p, arcPath, midAngle, textPos }) => {
          const isCurrent = p === phase;

          // Segment colors: desaturated uses PHASE_COLORS, default uses neutral grays
          let segmentFill: string;
          let segmentStroke: string;
          let segmentStrokeWidth: number;
          let segmentOpacity: number | undefined;

          if (desaturated) {
            segmentFill = PHASE_COLORS[p].fill;
            segmentStroke = isCurrent ? PHASE_COLORS[p].text : PHASE_COLORS[p].fill;
            segmentStrokeWidth = isCurrent ? 2 : 1;
            segmentOpacity = isCurrent ? undefined : 0.55;
          } else {
            segmentFill = isCurrent ? "#f5f5f5" : "#fafafa";
            segmentStroke = isCurrent ? "#a3a3a3" : "#e5e5e5";
            segmentStrokeWidth = isCurrent ? 2 : 1;
            segmentOpacity = undefined;
          }

          return (
            <g key={p} opacity={segmentOpacity}>
              <path
                d={arcPath}
                fill={segmentFill}
                stroke={segmentStroke}
                strokeWidth={segmentStrokeWidth}
              />
              {/* Counter-rotate text so it remains upright as the wheel rotates */}
              <text
                x={textPos.x}
                y={textPos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="7"
                fontWeight={isCurrent ? "500" : "400"}
                fill={isCurrent ? "#171717" : "#737373"}
                transform={`rotate(${(-rotationDeg).toFixed(3)}, ${textPos.x.toFixed(3)}, ${textPos.y.toFixed(3)})`}
                aria-hidden="true"
              >
                {SHORT_LABELS[p]}
              </text>
            </g>
          );
        })}
      </g>
      {/* Center day number */}
      {showNumber && cycleDay != null && (
        <text
          x={CX}
          y={CY}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="24"
          fontWeight="700"
          fill="#171717"
          aria-hidden="true"
        >
          {cycleDay}
        </text>
      )}
    </svg>
  );
}
