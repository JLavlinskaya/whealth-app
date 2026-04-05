"use client";

import React, { useEffect, useRef, useState } from "react";
import { getMarkedDays } from "@/lib/cycle/marked-days-store";
import { recalcOnMarkUnmarkWithStore } from "@/lib/cycle/recalc";
import { getPeriodEndedMarkRange } from "@/lib/cycle/period-ended-modal";
import { todayISO } from "@/lib/cycle/date";

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

type PeriodEndedModalProps = {
  isOpen: boolean;
  onClose: () => void;
  /** Optional: element to return focus to when modal closes. */
  returnFocusRef?: React.RefObject<HTMLElement | null>;
};

/**
 * "Has your period ended?" modal (Story 15.2). Shown when trigger from 15.1 is true.
 * Yes/end date → mark from first marked day of current streak through end (or today); persist; close.
 * No/dismiss → close only.
 */
export function PeriodEndedModal({ isOpen, onClose, returnFocusRef }: PeriodEndedModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [endDateInput, setEndDateInput] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setEndDateInput("");
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handleEscape);
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    const firstFocusable = dialogRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
    const returnFocusEl = returnFocusRef?.current;
    firstFocusable?.focus();
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
      returnFocusEl?.focus();
    };
  }, [isOpen, onClose, returnFocusRef]);

  function handleYes() {
    const current = getMarkedDays();
    const range = getPeriodEndedMarkRange(current, endDateInput);
    if (range.length === 0) {
      onClose();
      return;
    }
    const existing = new Set(current);
    for (const date of range) {
      if (!existing.has(date)) {
        recalcOnMarkUnmarkWithStore(date, "mark");
        existing.add(date);
      }
    }
    onClose();
  }

  function handleNo() {
    onClose();
  }

  if (!isOpen) return null;

  return (
    <>
      <button
        type="button"
        aria-label="Close"
        className="fixed inset-0 z-[60] bg-black/40"
        onClick={onClose}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-label="Has your period ended?"
        className="fixed left-1/2 top-1/2 z-[70] w-full max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white p-5 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
          <h2 className="text-lg font-semibold text-neutral-900">Has your period ended?</h2>
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close"
            className="p-2 rounded-md text-neutral-600 hover:bg-neutral-100"
            onClick={onClose}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="mt-3 space-y-3">
          <p className="text-sm text-neutral-600">
            You marked 1–2 days. If your period has ended, you can add the end date below or tap Yes to use today.
          </p>
          <div>
            <label htmlFor="period-ended-date" className="block text-sm font-medium text-neutral-700">
              End date (optional)
            </label>
            <input
              id="period-ended-date"
              type="date"
              max={todayISO()}
              value={endDateInput}
              onChange={(e) => setEndDateInput(e.target.value)}
              className="mt-1 block w-full rounded-md border border-neutral-300 px-3 py-2 text-neutral-900 shadow-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
              aria-label="Period end date"
            />
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={handleYes}
              className="rounded-md bg-neutral-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-neutral-800"
            >
              Yes
            </button>
            <button
              type="button"
              onClick={handleNo}
              className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
            >
              No
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-sm font-medium text-neutral-600 hover:bg-neutral-100"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
