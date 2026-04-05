"use client";

import React, { useState, useRef, useEffect } from "react";
import { setMarkedDays } from "@/lib/cycle/marked-days-store";
import { saveImportedMetadata, clearLegacyImportedStorage } from "@/lib/cycle/imported-storage";

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Delete all data drawer item (Story 9.5). Clears client-side cycle history and marked days
 * so that History modal (Story 13.1, derived from marked days) and calendar are empty.
 * Confirmation required; no API call. Cycle params remain unchanged.
 */
export function DrawerDeleteAllData() {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [success, setSuccess] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!confirmOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setConfirmOpen(false);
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
    firstFocusable?.focus();
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
      triggerRef.current?.focus();
    };
  }, [confirmOpen]);

  function handleConfirm() {
    setMarkedDays([]);
    localStorage.removeItem("whealth-cycle-history"); // legacy cleanup
    saveImportedMetadata(null);
    clearLegacyImportedStorage();
    setConfirmOpen(false);
    setSuccess(true);
  }

  return (
    <div className="space-y-1">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setConfirmOpen(true)}
        className="w-full rounded-md px-3 py-2 text-left text-sm font-medium text-neutral-700 hover:bg-neutral-100"
      >
        Delete all data
      </button>
      {success && (
        <p className="text-sm text-green-600">Cycle history cleared.</p>
      )}

      {confirmOpen && (
        <>
          <button
            type="button"
            aria-label="Close confirmation"
            className="fixed inset-0 z-[60] bg-black/40"
            onClick={() => setConfirmOpen(false)}
          />
          <div
            ref={dialogRef}
            role="dialog"
            aria-label="Confirm delete all data"
            className="fixed left-1/2 top-1/2 z-[70] w-full max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white p-5 shadow-xl"
          >
            <h3 className="text-base font-semibold text-neutral-900">Delete all data?</h3>
            <p className="mt-2 text-sm text-neutral-600">
              This will clear your local cycle history and all marked days on the calendar on this
              device. Your account and synced settings (last period, cycle length, period length,
              etc.) will not be changed.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700"
              >
                Clear history
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
