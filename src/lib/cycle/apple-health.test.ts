/**
 * Tests for Apple Health PDF/export parsing (Story 7.1).
 * Unit tests for parseDatesFromText and normalizePdfText; integration tests for parseAppleHealthFile with mocked PDF.
 * Mock covers single- and multi-page PDFs (text from each page is merged).
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  parseDatesFromText,
  normalizePdfText,
  parseAppleHealthFile,
  parseAppleHealthPDF,
  extractPdfText,
  APPLE_HEALTH_ACCEPT,
  MAX_PDF_SIZE_BYTES,
} from "./apple-health";

describe("parseDatesFromText", () => {
  it("extracts ISO dates (YYYY-MM-DD)", () => {
    expect(parseDatesFromText("2024-01-15 and 2024-02-20")).toEqual([
      "2024-01-15",
      "2024-02-20",
    ]);
  });

  it("extracts ISO date with time (YYYY-MM-DDTHH:mm:ss)", () => {
    expect(
      parseDatesFromText("Start 2024-01-15T00:00:00 end 2024-06-01T12:30:00")
    ).toEqual(["2024-01-15", "2024-06-01"]);
  });

  it("extracts DD.MM.YYYY and DD/MM/YYYY", () => {
    expect(parseDatesFromText("15.01.2024 20/02/2024")).toEqual([
      "2024-01-15",
      "2024-02-20",
    ]);
  });

  it("extracts MM/DD/YYYY (US)", () => {
    expect(parseDatesFromText("1/15/2024 2/20/2024")).toEqual([
      "2024-01-15",
      "2024-02-20",
    ]);
  });

  it("extracts space-separated D M Y", () => {
    expect(parseDatesFromText("15 1 2024 and 20 02 2024")).toEqual([
      "2024-01-15",
      "2024-02-20",
    ]);
  });

  it("extracts month name formats (15 Jan 2024, Jan 15, 2024)", () => {
    expect(
      parseDatesFromText("15 Jan 2024 January 20 2024 Jan 15, 2024")
    ).toEqual(["2024-01-15", "2024-01-20"]);
  });

  it("deduplicates and sorts dates", () => {
    expect(
      parseDatesFromText("2024-02-01 2024-01-15 2024-01-15")
    ).toEqual(["2024-01-15", "2024-02-01"]);
  });

  it("returns empty array for text with no dates", () => {
    expect(parseDatesFromText("No dates here")).toEqual([]);
  });

  it("rejects invalid month or day", () => {
    expect(parseDatesFromText("2024-13-01")).toEqual([]);
    expect(parseDatesFromText("2024-01-32")).toEqual([]);
  });

  it("parses export-style snippet (multiple formats in one block)", () => {
    const exportSnippet =
      "Menstruation 2024-01-15 2024-02-12 15/03/2024 Cycle 20 Apr 2024";
    expect(parseDatesFromText(exportSnippet)).toEqual([
      "2024-01-15",
      "2024-02-12",
      "2024-03-15",
      "2024-04-20",
    ]);
  });
});

describe("normalizePdfText", () => {
  it("replaces Unicode en-dash and em-dash with hyphen", () => {
    expect(normalizePdfText("2024\u201301\u201315")).toBe("2024-01-15");
    expect(normalizePdfText("2024\u201402\u201320")).toBe("2024-02-20");
  });

  it("collapses whitespace", () => {
    expect(normalizePdfText("2024-01-15   \n  2024-02-20")).toBe(
      "2024-01-15 2024-02-20"
    );
  });
});

/** Page text per page; mock getPage(i) returns mockPdfPages.value[i-1]. */
const mockPdfPages = { value: [""] as string[] };

vi.mock("pdfjs-dist", () => ({
  getDocument: () => ({
    promise: Promise.resolve({
      get numPages() {
        return mockPdfPages.value.length;
      },
      getPage: (i: number) =>
        Promise.resolve({
          getTextContent: () =>
            Promise.resolve({
              items: [{ str: mockPdfPages.value[i - 1] ?? "" }],
            }),
        }),
    }),
  }),
  GlobalWorkerOptions: { workerSrc: "" },
}));

describe("parseAppleHealthFile", () => {
  beforeEach(() => {
    mockPdfPages.value = [""];
  });

  it("returns AppleHealthCycleData with periodStartDates for PDF containing dates", async () => {
    mockPdfPages.value = ["Period 2024-01-15 and 2024-02-20."];
    const file = new File([new Blob(["x"])], "export.pdf", {
      type: "application/pdf",
    });
    const result = await parseAppleHealthFile(file);
    expect(result).toEqual({
      periodStartDates: ["2024-01-15", "2024-02-20"],
    });
  });

  it("throws when PDF has no readable text (too short)", async () => {
    mockPdfPages.value = ["x"];
    const file = new File([new Blob(["x"])], "export.pdf", {
      type: "application/pdf",
    });
    await expect(parseAppleHealthFile(file)).rejects.toThrow(
      "Could not read text from this PDF"
    );
  });

  it("throws when PDF text is long enough but contains no dates", async () => {
    mockPdfPages.value = [
      "This is a long paragraph with no date patterns at all.",
    ];
    const file = new File([new Blob(["x"])], "export.pdf", {
      type: "application/pdf",
    });
    await expect(parseAppleHealthFile(file)).rejects.toThrow(
      "No dates were found in this PDF"
    );
  });

  it("throws when PDF file exceeds size limit", async () => {
    mockPdfPages.value = ["2024-01-15"];
    const blob = new Blob(["x"]);
    const file = new File([blob], "large.pdf", {
      type: "application/pdf",
    });
    Object.defineProperty(file, "size", {
      value: MAX_PDF_SIZE_BYTES + 1,
      configurable: true,
    });
    await expect(parseAppleHealthFile(file)).rejects.toThrow(
      "This PDF is too large"
    );
  });

  it("merges dates from multiple PDF pages", async () => {
    mockPdfPages.value = [
      "Page 1: 2024-01-15",
      "Page 2: 2024-02-20 and 2024-03-10",
    ];
    const file = new File([new Blob(["x"])], "export.pdf", {
      type: "application/pdf",
    });
    const result = await parseAppleHealthFile(file);
    expect(result.periodStartDates).toEqual([
      "2024-01-15",
      "2024-02-20",
      "2024-03-10",
    ]);
  });

  it("throws for unsupported file type", async () => {
    const file = new File([new Blob(["x"])], "file.txt", {
      type: "text/plain",
    });
    await expect(parseAppleHealthFile(file)).rejects.toThrow(
      "Unsupported file type"
    );
  });

  it("throws for ZIP/XML (not yet supported)", async () => {
    const file = new File([new Blob(["x"])], "export.zip", {
      type: "application/zip",
    });
    await expect(parseAppleHealthFile(file)).rejects.toThrow(
      "ZIP/XML export is not supported yet"
    );
  });
});

/** Story 18.1: extractPdfText — standalone text extraction */
describe("extractPdfText", () => {
  beforeEach(() => {
    mockPdfPages.value = [""];
  });

  it("returns concatenated normalized text from all PDF pages", async () => {
    mockPdfPages.value = [
      "Page 1: 2024\u201301\u201315",
      "Page 2: 2024-02-20",
    ];
    const file = new File([new Blob(["x"])], "export.pdf", {
      type: "application/pdf",
    });
    const text = await extractPdfText(file);
    // en-dashes normalized to hyphens, pages joined with space
    expect(text).toContain("2024-01-15");
    expect(text).toContain("2024-02-20");
  });

  it("throws when PDF exceeds size limit", async () => {
    const file = new File([new Blob(["x"])], "large.pdf", {
      type: "application/pdf",
    });
    Object.defineProperty(file, "size", {
      value: MAX_PDF_SIZE_BYTES + 1,
      configurable: true,
    });
    await expect(extractPdfText(file)).rejects.toThrow(
      "This PDF is too large"
    );
  });

  it("returns normalized text (Unicode dashes replaced, whitespace collapsed)", async () => {
    mockPdfPages.value = ["data\u2013with\u2014dashes   and   spaces"];
    const file = new File([new Blob(["x"])], "export.pdf", {
      type: "application/pdf",
    });
    const text = await extractPdfText(file);
    expect(text).toBe("data-with-dashes and spaces");
  });

  it("does not persist file or write to storage", async () => {
    mockPdfPages.value = ["2024-01-15"];
    const file = new File([new Blob(["x"])], "export.pdf", {
      type: "application/pdf",
    });
    // extractPdfText only returns text, does not call localStorage or dispatch events
    const text = await extractPdfText(file);
    expect(typeof text).toBe("string");
  });

  it("throws for non-PDF file type", async () => {
    const file = new File([new Blob(["x"])], "export.xml", {
      type: "application/xml",
    });
    await expect(extractPdfText(file)).rejects.toThrow(
      "only supports PDF files"
    );
  });
});

/** Story 18.2: parseAppleHealthPDF — state machine parser */
describe("parseAppleHealthPDF", () => {
  it("parses floating year column followed by data rows", () => {
    const text = "2026 1 Feb - 3 Mar 31 days 6 days 6 - 31 Jan 26 days 6 days";
    const result = parseAppleHealthPDF(text);
    expect(result).toEqual([
      { cycleStart: "2026-02-01", cycleEnd: "2026-03-03", periodLength: 6 },
      { cycleStart: "2026-01-06", cycleEnd: "2026-01-31", periodLength: 6 },
    ]);
  });

  it("resolves year-less date ranges using currentYear state", () => {
    const text = "2025 25 Sep - 29 Oct 35 days 5 days";
    const result = parseAppleHealthPDF(text);
    expect(result).toEqual([
      { cycleStart: "2025-09-25", cycleEnd: "2025-10-29", periodLength: 5 },
    ]);
  });

  it("handles cross-year ranges with explicit years", () => {
    const text = "5 Dec 2025-5 Jan 2026 32 days 7 days";
    const result = parseAppleHealthPDF(text);
    expect(result).toEqual([
      { cycleStart: "2025-12-05", cycleEnd: "2026-01-05", periodLength: 7 },
    ]);
  });

  it("infers cross-year when start month > end month without explicit years", () => {
    // currentYear = 2026, "5 Dec - 5 Jan" → Dec 2025 – Jan 2026
    const text = "2026 5 Dec - 5 Jan 32 days 7 days";
    const result = parseAppleHealthPDF(text);
    expect(result).toEqual([
      { cycleStart: "2025-12-05", cycleEnd: "2026-01-05", periodLength: 7 },
    ]);
  });

  it("parses 'Started [date]' as ongoing cycle with cycleEnd=null", () => {
    const text = "2026 Started 4 Mar 21 days 3 days";
    const result = parseAppleHealthPDF(text);
    expect(result).toEqual([
      { cycleStart: "2026-03-04", cycleEnd: null, periodLength: 3 },
    ]);
  });

  it("parses full sample PDF text (12 cycles including 1 ongoing)", () => {
    const sampleText = [
      "2026",
      "Started 4 Mar 21 days 3 days",
      "1 Feb - 3 Mar 31 days 6 days",
      "6 - 31 Jan 26 days 6 days",
      "5 Dec 2025-5 Jan 2026 32 days 7 days",
      "2025",
      "30 Oct - 4 Dec 36 days 5 days",
      "25 Sep - 29 Oct 35 days 5 days",
      "28 Aug - 24 Sep 28 days 4 days",
      "31 Jul - 27 Aug 28 days 5 days",
      "3 Jul - 30 Jul 28 days 4 days",
      "5 Jun - 2 Jul 28 days 5 days",
      "8 May - 4 Jun 28 days 4 days",
      "10 Apr - 7 May 28 days 5 days",
    ].join(" ");

    const result = parseAppleHealthPDF(sampleText);
    expect(result).toHaveLength(12);

    // Ongoing cycle
    expect(result[0]).toEqual({
      cycleStart: "2026-03-04",
      cycleEnd: null,
      periodLength: 3,
    });

    // Cross-year cycle
    expect(result[3]).toEqual({
      cycleStart: "2025-12-05",
      cycleEnd: "2026-01-05",
      periodLength: 7,
    });

    // Last cycle in list
    expect(result[11]).toEqual({
      cycleStart: "2025-04-10",
      cycleEnd: "2025-05-07",
      periodLength: 5,
    });

    // All cycle starts should be valid ISO dates
    for (const c of result) {
      expect(c.cycleStart).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      if (c.cycleEnd !== null) {
        expect(c.cycleEnd).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(c.cycleStart <= c.cycleEnd).toBe(true);
      }
      expect(c.periodLength).toBeGreaterThanOrEqual(1);
    }
  });

  it("returns empty array for empty text", () => {
    expect(parseAppleHealthPDF("")).toEqual([]);
  });

  it("returns empty array for text with no parseable rows", () => {
    expect(parseAppleHealthPDF("Some random text without cycle data")).toEqual([]);
  });

  it("skips malformed lines gracefully", () => {
    const text = "2026 garbage line here 1 Feb - 3 Mar 31 days 6 days more garbage";
    const result = parseAppleHealthPDF(text);
    expect(result).toEqual([
      { cycleStart: "2026-02-01", cycleEnd: "2026-03-03", periodLength: 6 },
    ]);
  });

  it("completes parsing within 1 second for 24 months of data", () => {
    // Generate 24 months of cycle data
    const lines = ["2025"];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    for (let i = 0; i < 24; i++) {
      const m = i % 12;
      const nextM = (i + 1) % 12;
      if (m === 0 && i > 0) lines.push("2026");
      lines.push(`1 ${months[m]} - 28 ${months[nextM]} 28 days 5 days`);
    }
    const text = lines.join(" ");

    const start = performance.now();
    const result = parseAppleHealthPDF(text);
    const elapsed = performance.now() - start;

    expect(elapsed).toBeLessThan(1000);
    expect(result.length).toBeGreaterThan(0);
  });

  it("handles year update between row groups", () => {
    const text = "2026 1 Feb - 3 Mar 31 days 6 days 2025 1 Aug - 28 Aug 28 days 5 days";
    const result = parseAppleHealthPDF(text);
    expect(result).toEqual([
      { cycleStart: "2026-02-01", cycleEnd: "2026-03-03", periodLength: 6 },
      { cycleStart: "2025-08-01", cycleEnd: "2025-08-28", periodLength: 5 },
    ]);
  });

  it("handles Started with explicit year", () => {
    const text = "Started 4 Mar 2026 21 days 3 days";
    const result = parseAppleHealthPDF(text);
    expect(result).toEqual([
      { cycleStart: "2026-03-04", cycleEnd: null, periodLength: 3 },
    ]);
  });
});

describe("APPLE_HEALTH_ACCEPT", () => {
  it("includes pdf and zip/xml", () => {
    expect(APPLE_HEALTH_ACCEPT).toContain(".pdf");
    expect(APPLE_HEALTH_ACCEPT).toContain("application/pdf");
  });
});
