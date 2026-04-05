"use client";

import React, { useState, useRef, useEffect } from "react";

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Delete account drawer item (Story 9.7). Shows confirmation; stub until backend/Clerk supports deletion.
 * On confirm, shows "Account deletion is not yet available" (no API call).
 */
export function DrawerDeleteAccount() {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [stubShown, setStubShown] = useState(false);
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
    setConfirmOpen(false);
    setStubShown(true);
  }

  return (
    <div className="space-y-1">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setConfirmOpen(true)}
        className="w-full rounded-md px-3 py-2 text-left text-sm font-medium text-neutral-700 hover:bg-neutral-100"
      >
        Delete account
      </button>
      {stubShown && (
        <p className="text-sm text-amber-700" role="status">
          Account deletion is not yet available. We will enable this when our systems support it.
        </p>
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
            aria-label="Confirm delete account"
            className="fixed left-1/2 top-1/2 z-[70] w-full max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white p-5 shadow-xl"
          >
            <h3 className="text-base font-semibold text-neutral-900">Delete account?</h3>
            <p className="mt-2 text-sm text-neutral-600">
              Deleting your account will permanently remove your account and all associated data.
              This cannot be undone.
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
                Delete account
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
