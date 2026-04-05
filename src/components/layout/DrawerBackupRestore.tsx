"use client";

import React, { useRef, useState, useEffect } from "react";
import { getMarkedDays } from "@/lib/cycle/marked-days-store";
import {
  downloadMarkedDaysExport,
  importMarkedDaysFromFile,
} from "@/lib/cycle/backup";

/**
 * Backup & restore UI for the account drawer (Story 9.2, updated Story 21.2).
 * Export/import period data via whealth-marked-days. Client-only; no data sent to server.
 */
export function DrawerBackupRestore() {
  const restoreInputRef = useRef<HTMLInputElement>(null);
  const [restoreStatus, setRestoreStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [hasData, setHasData] = useState(false);

  useEffect(() => {
    setHasData(getMarkedDays().length > 0);
  }, []);

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    setRestoreStatus(null);
    if (!file) return;
    const result = await importMarkedDaysFromFile(file);
    if (result.success) {
      setRestoreStatus({
        type: "success",
        message: `Imported ${result.count} day${result.count === 1 ? "" : "s"}.`,
      });
      setHasData(getMarkedDays().length > 0);
    } else {
      setRestoreStatus({ type: "error", message: result.error });
    }
  }

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-neutral-700">Backup &amp; restore</h3>
      <p className="text-xs text-neutral-500">
        Export or import your period data (this device only; not sent to server).
      </p>
      {restoreStatus && (
        <p
          className={`text-sm ${restoreStatus.type === "success" ? "text-green-600" : "text-red-600"}`}
        >
          {restoreStatus.message}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <input
          ref={restoreInputRef}
          type="file"
          accept=".json,application/json"
          aria-label="Import period data from a JSON file"
          className="hidden"
          onChange={handleImportFile}
        />
        <button
          type="button"
          onClick={() => restoreInputRef.current?.click()}
          className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
        >
          Import from file
        </button>
        {hasData ? (
          <button
            type="button"
            onClick={downloadMarkedDaysExport}
            aria-label="Export period data to a JSON file"
            className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
          >
            Export my data
          </button>
        ) : (
          <span className="text-sm text-neutral-500">No data to export yet.</span>
        )}
      </div>
    </div>
  );
}
