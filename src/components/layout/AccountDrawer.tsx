"use client";

import React, { useEffect, useRef } from "react";

type AccountDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  /** Optional: element to return focus to when drawer closes (e.g. avatar button) */
  returnFocusRef?: React.RefObject<HTMLButtonElement | null>;
};

/**
 * Slide-over account drawer. Overlay and panel; closes on overlay click or close button.
 * Shell for account items (Backup & restore, Import, History, etc. added in later stories).
 */
export function AccountDrawer({ isOpen, onClose, children, returnFocusRef }: AccountDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";
    // Move focus into the drawer for keyboard/screen reader users
    closeButtonRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
      returnFocusRef?.current?.focus();
    };
  }, [isOpen, onClose, returnFocusRef]);

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay - click to close */}
      <button
        type="button"
        aria-label="Close account drawer"
        className="fixed inset-0 z-40 bg-black/40 transition-opacity"
        onClick={onClose}
      />
      {/* Panel - slide from right */}
      <aside
        role="dialog"
        aria-label="Account"
        className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-sm bg-white shadow-xl flex flex-col"
      >
        <div className="flex items-center justify-between border-b border-neutral-200 px-4 h-14">
          <h2 className="text-lg font-semibold text-neutral-900">Account</h2>
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close"
            className="p-2 rounded-md text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
            onClick={onClose}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">{children}</div>
      </aside>
    </>
  );
}
