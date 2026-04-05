"use client";

import React, { useRef, useState, useEffect } from "react";
import {
  parseAppleHealthFile,
  extractPdfText,
  parseAppleHealthPDF,
  parseDatesFromText,
  APPLE_HEALTH_ACCEPT,
} from "@/lib/cycle/apple-health";
import { loadImportedMetadata, saveImportedMetadata } from "@/lib/cycle/imported-storage";
import { addDaysToDateString } from "@/lib/cycle/date";
import { mergeImportedDays } from "@/lib/cycle/import-merge";
import { computePeriodDays } from "@/lib/cycle/import-merge";
import type { ImportedCycle, AppleHealthCycleData } from "@/lib/cycle/types";
import { ImportReviewEdit } from "@/components/cycle/ImportReviewEdit";

/**
 * Bridge: converts AppleHealthCycleData (date-only) to ImportedCycle[].
 * Used as fallback when structured PDF parsing yields no cycles, and for XML/ZIP imports.
 * Hardcodes periodLength: 5 — no period length data available in date-only extraction.
 */
function bridgeToImportedCycles(data: AppleHealthCycleData): ImportedCycle[] {
  const dates = [...data.periodStartDates].sort();
  return dates.map((date, i, arr) => ({
    cycleStart: date,
    cycleEnd: i < arr.length - 1 ? addDaysToDateString(arr[i + 1], -1) : null,
    periodLength: 5,
  }));
}

/**
 * Import from Apple Health UI for the account drawer.
 * Upload PDF/ZIP/XML → review and edit → confirm → merge into client-only history.
 */
export function DrawerAppleHealthImport() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [reviewData, setReviewData] = useState<ImportedCycle[] | null>(null);
  const [importStatus, setImportStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [hasImported, setHasImported] = useState(false);

  useEffect(() => {
    setHasImported(loadImportedMetadata() !== null);
  }, []);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    setImportStatus(null);
    setReviewData(null);
    if (!file) return;
    try {
      const type = file.type?.toLowerCase() ?? "";
      const name = (file.name ?? "").toLowerCase();
      if (type === "application/pdf" || name.endsWith(".pdf")) {
        const text = await extractPdfText(file);
        const cycles = parseAppleHealthPDF(text);
        if (cycles.length > 0) {
          setReviewData(cycles);
          return;
        }
        // Fallback: structured parser found no cycles — try date extraction only.
        const dates = parseDatesFromText(text);
        if (dates.length === 0) {
          throw new Error(
            "No dates were found in this PDF. The file may not be a cycle/period report, or dates use a format we don't recognize. Supported formats: 2024-01-15, 15/01/2024, Jan 15 2024, 15 January 2024."
          );
        }
        setReviewData(bridgeToImportedCycles({ periodStartDates: dates }));
        return;
      }
      // XML/ZIP path (currently throws "not supported yet").
      const data = await parseAppleHealthFile(file);
      setReviewData(bridgeToImportedCycles(data));
    } catch (err) {
      setImportStatus({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Could not read cycle data from this file.",
      });
    }
  }

  function handleConfirm(cycles: ImportedCycle[]) {
    try {
      mergeImportedDays(computePeriodDays(cycles));
      setReviewData(null);
      setImportStatus({
        type: "success",
        message: `Imported ${cycles.length} cycle${cycles.length !== 1 ? "s" : ""}.`,
      });
      saveImportedMetadata({ importedAt: new Date().toISOString(), source: "apple-health-pdf", rowCount: cycles.length });
      setHasImported(true);
    } catch (err) {
      setImportStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to import cycles. Please try again.",
      });
    }
  }

  function handleCancel() {
    setReviewData(null);
  }

  function handleClearImported() {
    saveImportedMetadata(null);
    setHasImported(false);
    setImportStatus(null);
  }

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-neutral-700">Import from Apple Health</h3>
      <p className="text-xs text-neutral-500">
        Upload a PDF or Apple Health export (ZIP/XML). Processed on your device only.
      </p>
      <input
        ref={fileInputRef}
        type="file"
        accept={APPLE_HEALTH_ACCEPT}
        aria-label="Choose Apple Health export (PDF or ZIP/XML)"
        className="hidden"
        onChange={handleFile}
      />
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
      >
        Choose file
      </button>
      {reviewData && (
        <div className="mt-3">
          <ImportReviewEdit
            initialData={reviewData}
            onConfirm={handleConfirm}
            onCancel={handleCancel}
          />
        </div>
      )}
      {importStatus && !reviewData && (
        <p
          className={`text-sm ${importStatus.type === "success" ? "text-green-600" : "text-red-600"}`}
        >
          {importStatus.message}
        </p>
      )}
      {hasImported && !reviewData && (
        <p className="mt-1">
          <button
            type="button"
            onClick={handleClearImported}
            className="text-xs text-neutral-500 underline hover:text-neutral-700"
          >
            Clear imported data
          </button>
        </p>
      )}
    </div>
  );
}
