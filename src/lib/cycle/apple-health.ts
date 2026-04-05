/**
 * Parse cycle data from Apple Health export (PDF or XML). Client-only; do not import in API routes.
 * Supports PDF (e.g. from Share/Export or third-party tools) and XML (native "Export All Health Data").
 * Only cycle-related data is extracted; not sent to server.
 *
 * Known limitations: multi-column PDFs may yield reordered text; Unicode en/em dashes are normalized
 * to hyphen; image-only (scanned) PDFs are not supported; layout-dependent parsing is best-effort.
 */

import type { AppleHealthCycleData, ImportedCycle } from "./types";

/** Max PDF size (20 MB) to avoid OOM in the browser. */
export const MAX_PDF_SIZE_BYTES = 20 * 1024 * 1024;

/** Minimum length of extracted text to consider the PDF readable (avoids empty or placeholder content). */
const MIN_READABLE_PDF_TEXT_LENGTH = 10;

const PDF_MIME = "application/pdf";
const XML_MIME = "application/xml";
const TEXT_XML_MIME = "text/xml";
const ZIP_MIME = "application/zip";

/** ISO date (YYYY-MM-DD), optionally followed by time (T...) or punctuation. */
const ISO_DATE_REGEX = /\b(20\d{2})-(\d{2})-(\d{2})(?=[T\s.]|\b)/g;
/** DD.MM.YYYY or DD/MM/YYYY */
const DMY_REGEX = /\b(\d{1,2})[./](\d{1,2})[./](20\d{2})\b/g;
/** MM/DD/YYYY (US) */
const MDY_REGEX = /\b(\d{1,2})\/(\d{1,2})\/(20\d{2})\b/g;
/** D M Y with space (e.g. "15 1 2024" or "15 01 2024") */
const SPACE_DATE_REGEX = /\b(\d{1,2})\s+(\d{1,2})\s+(20\d{2})\b/g;

const MONTH_NAMES: Record<string, number> = {
  jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3,
  apr: 4, april: 4, may: 5, jun: 6, june: 6, jul: 7, july: 7,
  aug: 8, august: 8, sep: 9, sept: 9, september: 9, oct: 10, october: 10,
  nov: 11, november: 11, dec: 12, december: 12,
};
/** "15 Jan 2024", "15 January 2024", "Jan 15, 2024", "January 15, 2024" */
const MONTH_NAME_REGEX = /\b(?:(\d{1,2})\s+([a-z]{3,9})\s+(20\d{2})|([a-z]{3,9})\s+(\d{1,2}),?\s+(20\d{2}))\b/gi;

function toISO(y: number, m: number, d: number): string {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/**
 * Parses all date strings from text into YYYY-MM-DD. Exported for unit testing (Story 7.1).
 * Handles ISO, DD.MM.YYYY, MM/DD/YYYY, space-separated, month names, and ISO with time.
 */
export function parseDatesFromText(text: string): string[] {
  const seen = new Set<string>();
  const add = (y: number, m: number, d: number) => {
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      seen.add(toISO(y, m, d));
    }
  };
  let match: RegExpExecArray | null;

  ISO_DATE_REGEX.lastIndex = 0;
  while ((match = ISO_DATE_REGEX.exec(text)) !== null) {
    add(parseInt(match[1], 10), parseInt(match[2], 10), parseInt(match[3], 10));
  }
  DMY_REGEX.lastIndex = 0;
  while ((match = DMY_REGEX.exec(text)) !== null) {
    add(parseInt(match[3], 10), parseInt(match[2], 10), parseInt(match[1], 10));
  }
  MDY_REGEX.lastIndex = 0;
  while ((match = MDY_REGEX.exec(text)) !== null) {
    add(parseInt(match[3], 10), parseInt(match[1], 10), parseInt(match[2], 10));
  }
  SPACE_DATE_REGEX.lastIndex = 0;
  while ((match = SPACE_DATE_REGEX.exec(text)) !== null) {
    const a = parseInt(match[1], 10);
    const b = parseInt(match[2], 10);
    const y = parseInt(match[3], 10);
    if (a <= 31 && b <= 12) add(y, b, a);
  }
  MONTH_NAME_REGEX.lastIndex = 0;
  while ((match = MONTH_NAME_REGEX.exec(text)) !== null) {
    const dayFirst = match[1];
    if (dayFirst !== undefined && dayFirst !== "") {
      const d = parseInt(dayFirst, 10);
      const monthKey = (match[2] ?? "").toLowerCase();
      const m = MONTH_NAMES[monthKey];
      const y = parseInt(match[3], 10);
      if (m && d >= 1 && d <= 31) add(y, m, d);
    } else {
      const monthKey = (match[4] ?? "").toLowerCase();
      const m = MONTH_NAMES[monthKey];
      const d = parseInt(match[5], 10);
      const y = parseInt(match[6], 10);
      if (m && d >= 1 && d <= 31) add(y, m, d);
    }
  }

  return [...seen].sort();
}

/**
 * Normalizes raw PDF text for date parsing: Unicode en/em dash to hyphen, collapse whitespace.
 * Exported for unit testing (Story 7.1 code review M2).
 */
export function normalizePdfText(raw: string): string {
  return raw.replace(/\u2013|\u2014/g, "-").replace(/\s+/g, " ").trim();
}

/**
 * Extracts raw text from a PDF file in-memory using pdfjs-dist.
 * Returns normalized text (Unicode dashes → hyphens, whitespace collapsed).
 * No data is persisted to storage or transmitted over the network.
 */
export async function extractPdfText(file: File): Promise<string> {
  const fileType = file.type?.toLowerCase() ?? "";
  const fileName = (file.name ?? "").toLowerCase();
  if (fileType !== PDF_MIME && !fileName.endsWith(".pdf")) {
    throw new Error(
      "extractPdfText only supports PDF files. Use parseAppleHealthFile for automatic format detection."
    );
  }
  if (file.size > MAX_PDF_SIZE_BYTES) {
    throw new Error(
      "This PDF is too large. Please choose a smaller file (under 20 MB) or export only cycle data."
    );
  }
  const pdfjs = await import("pdfjs-dist");
  // PDF.js requires a worker; set workerSrc so parsing works in the browser (e.g. Next.js client).
  if (typeof window !== "undefined" && !pdfjs.GlobalWorkerOptions.workerSrc) {
    const version =
      (pdfjs as { version?: string }).version ?? "5.4.624";
    pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${version}/build/pdf.worker.min.mjs`;
  }
  const data = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data }).promise;
  const numPages = doc.numPages;
  const parts: string[] = [];
  for (let i = 1; i <= numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const text = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ");
    parts.push(text);
  }
  const raw = parts.join(" ");
  return normalizePdfText(raw);
}

/**
 * Parses Apple Health cycle history PDF text into ImportedCycle[] using a
 * token-based approach with currentYear state tracking. Story 18.2.
 *
 * NOTE: The story design described "line-by-line" processing, but normalizePdfText()
 * collapses all whitespace (including newlines) into single spaces before this
 * function receives the text. There are no line breaks in the input — the implementation
 * correctly uses multi-pass regex tokenization on the flat string instead.
 *
 * Passes (in order): Started rows → range rows → same-month rows → standalone years.
 * Each pass records [pos, len] so later passes can skip already-claimed spans.
 * Tokens are sorted by position, then processed in sequence with currentYear state.
 *
 * Input: normalized text from extractPdfText() (Unicode dashes already hyphens,
 * whitespace collapsed to single spaces).
 */
export function parseAppleHealthPDF(text: string): ImportedCycle[] {
  type Token =
    | { kind: "year"; year: number; pos: number; len: number }
    | { kind: "started"; day: number; month: number; year?: number; periodLength: number; pos: number; len: number }
    | { kind: "range"; sDay: number; sMon: number; sYear?: number; eDay: number; eMon: number; eYear?: number; periodLength: number; pos: number; len: number }
    | { kind: "sameMon"; sDay: number; eDay: number; month: number; year?: number; periodLength: number; pos: number; len: number };

  const tokens: Token[] = [];
  const hasOverlap = (start: number, end: number) =>
    tokens.some((t) => start < t.pos + t.len && end > t.pos);

  let m: RegExpExecArray | null;

  // 1. "Started D Mon [YYYY] NN days NN days"
  const reStarted = /Started\s+(\d{1,2})\s+([a-z]{3,9})(?:\s+(20\d{2}))?\s+(\d+)\s+days\s+(\d+)\s+days/gi;
  while ((m = reStarted.exec(text)) !== null) {
    const mon = MONTH_NAMES[m[2].toLowerCase()];
    if (mon) {
      tokens.push({
        kind: "started",
        day: parseInt(m[1], 10),
        month: mon,
        year: m[3] ? parseInt(m[3], 10) : undefined,
        periodLength: parseInt(m[5], 10),
        pos: m.index,
        len: m[0].length,
      });
    }
  }

  // 2. "D Mon [YYYY] - D Mon [YYYY] NN days NN days"
  const reRange = /(\d{1,2})\s+([a-z]{3,9})(?:\s+(20\d{2}))?\s*-\s*(\d{1,2})\s+([a-z]{3,9})(?:\s+(20\d{2}))?\s+(\d+)\s+days\s+(\d+)\s+days/gi;
  while ((m = reRange.exec(text)) !== null) {
    const sm = MONTH_NAMES[m[2].toLowerCase()];
    const em = MONTH_NAMES[m[5].toLowerCase()];
    if (sm && em && !hasOverlap(m.index, m.index + m[0].length)) {
      tokens.push({
        kind: "range",
        sDay: parseInt(m[1], 10),
        sMon: sm,
        sYear: m[3] ? parseInt(m[3], 10) : undefined,
        eDay: parseInt(m[4], 10),
        eMon: em,
        eYear: m[6] ? parseInt(m[6], 10) : undefined,
        periodLength: parseInt(m[8], 10),
        pos: m.index,
        len: m[0].length,
      });
    }
  }

  // 3. "D - D Mon [YYYY] NN days NN days" (same month short form)
  const reSameMon = /(\d{1,2})\s*-\s*(\d{1,2})\s+([a-z]{3,9})(?:\s+(20\d{2}))?\s+(\d+)\s+days\s+(\d+)\s+days/gi;
  while ((m = reSameMon.exec(text)) !== null) {
    const mon = MONTH_NAMES[m[3].toLowerCase()];
    if (mon && !hasOverlap(m.index, m.index + m[0].length)) {
      tokens.push({
        kind: "sameMon",
        sDay: parseInt(m[1], 10),
        eDay: parseInt(m[2], 10),
        month: mon,
        year: m[4] ? parseInt(m[4], 10) : undefined,
        periodLength: parseInt(m[6], 10),
        pos: m.index,
        len: m[0].length,
      });
    }
  }

  // 4. Standalone years (not within data rows).
  // Build sorted intervals from data tokens once for O(log n) overlap checks,
  // avoiding the O(n²) cost of hasOverlap() when scanning the full text for years.
  const dataIntervals = tokens
    .map((t): [number, number] => [t.pos, t.pos + t.len])
    .sort((a, b) => a[0] - b[0]);
  const yearOverlapsData = (start: number, end: number): boolean => {
    let lo = 0, hi = dataIntervals.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (dataIntervals[mid][1] <= start) lo = mid + 1;
      else hi = mid;
    }
    return lo < dataIntervals.length && dataIntervals[lo][0] < end;
  };
  const reYear = /\b(20\d{2})\b/g;
  while ((m = reYear.exec(text)) !== null) {
    if (!yearOverlapsData(m.index, m.index + m[0].length)) {
      tokens.push({
        kind: "year",
        year: parseInt(m[1], 10),
        pos: m.index,
        len: m[0].length,
      });
    }
  }

  // Sort by position in text
  tokens.sort((a, b) => a.pos - b.pos);

  // Process tokens with currentYear state
  const cycles: ImportedCycle[] = [];
  let currentYear: number | null = null;

  for (const tok of tokens) {
    if (tok.kind === "year") {
      currentYear = tok.year;
      continue;
    }

    if (tok.kind === "started") {
      const y = tok.year ?? currentYear;
      if (!y || tok.periodLength < 1) continue;
      cycles.push({
        cycleStart: toISO(y, tok.month, tok.day),
        cycleEnd: null,
        periodLength: tok.periodLength,
      });
      continue;
    }

    if (tok.kind === "range") {
      let sy = tok.sYear;
      let ey = tok.eYear;
      if (!sy && !ey) {
        ey = currentYear ?? undefined;
        if (ey) sy = tok.sMon > tok.eMon ? ey - 1 : ey;
      } else if (sy && !ey) {
        ey = tok.sMon > tok.eMon ? sy + 1 : sy;
      } else if (!sy && ey) {
        sy = tok.sMon > tok.eMon ? ey - 1 : ey;
      }
      if (!sy || !ey || tok.periodLength < 1) continue;
      const cycleStart = toISO(sy, tok.sMon, tok.sDay);
      const cycleEnd = toISO(ey, tok.eMon, tok.eDay);
      if (cycleStart <= cycleEnd) {
        cycles.push({ cycleStart, cycleEnd, periodLength: tok.periodLength });
      }
      continue;
    }

    if (tok.kind === "sameMon") {
      const y = tok.year ?? currentYear;
      if (!y || tok.periodLength < 1) continue;
      const cycleStart = toISO(y, tok.month, tok.sDay);
      const cycleEnd = toISO(y, tok.month, tok.eDay);
      if (cycleStart <= cycleEnd) {
        cycles.push({ cycleStart, cycleEnd, periodLength: tok.periodLength });
      }
      continue;
    }
  }

  return cycles;
}

async function parsePdf(file: File): Promise<AppleHealthCycleData> {
  const text = await extractPdfText(file);
  if (!text || text.length < MIN_READABLE_PDF_TEXT_LENGTH) {
    throw new Error(
      "Could not read text from this PDF. It may be scanned (image-only) or protected. Try a PDF that contains selectable text, or export cycle data as XML from Apple Health."
    );
  }

  // Try structured parser first (Story 18.2); fall back to date extraction.
  // Note: DrawerAppleHealthImport now calls extractPdfText + parseAppleHealthPDF directly
  // for PDFs, so this path is only reached if parseAppleHealthFile is called directly
  // (e.g. for testing or future XML/ZIP expansion). cycleStart-only data is intentional here.
  const cycles = parseAppleHealthPDF(text);
  if (cycles.length > 0) {
    return { periodStartDates: cycles.map((c) => c.cycleStart) };
  }

  const periodStartDates = parseDatesFromText(text);
  if (periodStartDates.length === 0) {
    throw new Error(
      "No dates were found in this PDF. The file may not be a cycle/period report, or dates use a format we don’t recognize. Supported formats: 2024-01-15, 15/01/2024, Jan 15 2024, 15 January 2024."
    );
  }
  return { periodStartDates };
}

/**
 * XML export (ZIP with export.xml): stub for Story 4.2. For now throws so we show a clear message.
 */
async function parseXmlOrZip(_file: File): Promise<AppleHealthCycleData> {
  throw new Error(
    "ZIP/XML export is not supported yet. Please use a PDF export from Apple Health (or a tool that exports Health data to PDF)."
  );
}

/**
 * Parses an Apple Health export file (PDF or ZIP/XML) in the browser. No data is sent to the server.
 * @param file - User-selected file (PDF or ZIP/XML)
 * @returns Parsed cycle data (period start dates)
 * @throws Error with user-facing message if file is invalid or parsing fails
 */
export async function parseAppleHealthFile(
  file: File
): Promise<AppleHealthCycleData> {
  const type = file.type?.toLowerCase() ?? "";
  const name = (file.name ?? "").toLowerCase();

  if (type === PDF_MIME || name.endsWith(".pdf")) {
    return parsePdf(file);
  }
  if (
    type === ZIP_MIME ||
    type === XML_MIME ||
    type === TEXT_XML_MIME ||
    name.endsWith(".zip") ||
    name.endsWith(".xml")
  ) {
    return parseXmlOrZip(file);
  }

  throw new Error(
    "Unsupported file type. Please upload a PDF or Apple Health export (ZIP/XML)."
  );
}

/**
 * Accepted file extensions and MIME types for the file input.
 */
export const APPLE_HEALTH_ACCEPT =
  ".pdf,application/pdf,.zip,application/zip,.xml,application/xml,text/xml";
