/**
 * Story 21.1: Client-only storage for import metadata.
 * Stores metadata only (importedAt, source, rowCount) — no cycle data.
 */

export type ImportMetadata = {
  importedAt: string;  // ISO 8601 datetime
  source: string;      // e.g. "apple-health-pdf"
  rowCount: number;    // number of cycles imported
};

export const IMPORTED_STORAGE_KEY = "whealth-imported";
const LEGACY_IMPORTED_KEY = "whealth_imported_cycle";

export function loadImportedMetadata(): ImportMetadata | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(IMPORTED_STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as ImportMetadata;
    if (!data?.importedAt || !data?.source || typeof data?.rowCount !== "number") return null;
    return data;
  } catch {
    return null;
  }
}

export function saveImportedMetadata(data: ImportMetadata | null): void {
  if (typeof window === "undefined") return;
  if (data == null) {
    localStorage.removeItem(IMPORTED_STORAGE_KEY);
    return;
  }
  localStorage.setItem(IMPORTED_STORAGE_KEY, JSON.stringify(data));
}

/** Remove legacy storage key. Called during "Delete all data". */
export function clearLegacyImportedStorage(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(LEGACY_IMPORTED_KEY);
}
