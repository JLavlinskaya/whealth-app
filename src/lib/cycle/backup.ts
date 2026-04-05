/** Story 21.2: Export and import whealth-marked-days for backup/restore. */

import { getMarkedDays, setMarkedDays } from "./marked-days-store";
import { isValidDateString } from "./date";

/**
 * Export filename for marked days backup.
 */
export function getMarkedDaysExportFilename(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `whealth-marked-days-${yyyy}-${mm}-${dd}.json`;
}

/**
 * Returns marked days as JSON string + filename for export.
 */
export function getMarkedDaysExport(): { json: string; filename: string } {
  const days = getMarkedDays();
  const json = JSON.stringify(days, null, 2);
  return { json, filename: getMarkedDaysExportFilename() };
}

/**
 * Triggers download of marked days as a JSON file. No-op when not in browser.
 */
export function downloadMarkedDaysExport(): void {
  if (typeof document === "undefined" || typeof URL === "undefined") return;
  const { json, filename } = getMarkedDaysExport();
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  try {
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Parses JSON string into string[] of YYYY-MM-DD dates.
 * Validates shape and dates; filters invalid entries.
 * @throws Error if JSON is invalid or root is not an array
 */
export function parseMarkedDaysJson(json: string): string[] {
  const raw = JSON.parse(json) as unknown;
  if (!Array.isArray(raw)) {
    throw new Error("Invalid file: expected a JSON array of date strings.");
  }
  return raw.filter(
    (item): item is string =>
      typeof item === "string" && isValidDateString(item)
  );
}

/**
 * Reads a marked days export file, merges with existing, and persists.
 * Client-only. Returns count of newly added days.
 */
export async function importMarkedDaysFromFile(
  file: File
): Promise<{ success: true; count: number } | { success: false; error: string }> {
  try {
    const text = await file.text();
    const parsed = parseMarkedDaysJson(text);
    const existing = getMarkedDays();
    const existingSet = new Set(existing);
    const newDays = parsed.filter((d) => !existingSet.has(d));
    const merged = [...new Set([...existing, ...parsed])].sort();
    setMarkedDays(merged);
    return { success: true, count: newDays.length };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not read the file.";
    return { success: false, error: message };
  }
}
