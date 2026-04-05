"use client";

import React, { useState, useRef, useCallback } from "react";
import Image from "next/image";
import { useUser, useClerk } from "@clerk/nextjs";
import { AccountDrawer } from "./AccountDrawer";
import { DrawerBackupRestore } from "./DrawerBackupRestore";
import { DrawerAppleHealthImport } from "./DrawerAppleHealthImport";
import { CycleHistoryModal } from "./CycleHistoryModal";
import { DrawerDeleteAllData } from "./DrawerDeleteAllData";
import { DrawerDeleteAccount } from "./DrawerDeleteAccount";

/**
 * Custom avatar that opens the account drawer. Replaces primary behavior of Clerk UserButton.
 * Drawer contains shell (title "Account") and Sign out; other items added in later stories.
 */
export function HeaderAccount() {
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const avatarButtonRef = useRef<HTMLButtonElement>(null);
  const historyButtonRef = useRef<HTMLButtonElement>(null);

  const handleCloseDrawer = useCallback(() => {
    setDrawerOpen(false);
    // Return focus to avatar for keyboard users
    avatarButtonRef.current?.focus();
  }, []);

  if (!isLoaded) {
    return (
      <div className="h-8 w-8 rounded-full bg-neutral-200 animate-pulse" aria-hidden />
    );
  }

  const imageUrl = user?.imageUrl;
  const firstName = user?.firstName ?? user?.username ?? "";
  const initial = firstName ? firstName.charAt(0).toUpperCase() : "?";

  return (
    <>
      <button
        ref={avatarButtonRef}
        type="button"
        onClick={() => setDrawerOpen(true)}
        className="flex h-8 w-8 items-center justify-center rounded-full overflow-hidden bg-neutral-200 hover:ring-2 hover:ring-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-500"
        aria-label="Open account"
      >
        {imageUrl ? (
          <Image src={imageUrl} alt="" width={32} height={32} className="h-full w-full object-cover" unoptimized />
        ) : (
          <span className="text-sm font-medium text-neutral-600">{initial}</span>
        )}
      </button>

      <AccountDrawer isOpen={drawerOpen} onClose={handleCloseDrawer} returnFocusRef={avatarButtonRef}>
        <ul className="space-y-4">
          <li>
            <button
              ref={historyButtonRef}
              type="button"
              onClick={() => setHistoryModalOpen(true)}
              className="w-full rounded-md px-3 py-2 text-left text-sm font-medium text-neutral-700 hover:bg-neutral-100"
            >
              History
            </button>
          </li>
          <li>
            <DrawerBackupRestore />
          </li>
          <li>
            <DrawerAppleHealthImport />
          </li>
          <li>
            <DrawerDeleteAllData />
          </li>
          <li>
            <DrawerDeleteAccount />
          </li>
          <li>
            <button
              type="button"
              onClick={() => signOut?.({ redirectUrl: "/" })}
              className="w-full rounded-md px-3 py-2 text-left text-sm font-medium text-neutral-700 hover:bg-neutral-100"
            >
              Sign out
            </button>
          </li>
        </ul>
      </AccountDrawer>

      <CycleHistoryModal
        isOpen={historyModalOpen}
        onClose={() => setHistoryModalOpen(false)}
        returnFocusRef={historyButtonRef}
      />
    </>
  );
}
