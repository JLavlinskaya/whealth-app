/**
 * Tests for ImportReviewEdit (Story 19.1): review table with status indicators.
 */
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect } from "vitest";
import { ImportReviewEdit } from "./ImportReviewEdit";
import type { ImportedCycle } from "@/lib/cycle/types";

const completedCycle: ImportedCycle = {
  cycleStart: "2026-01-01",
  cycleEnd: "2026-01-28",
  periodLength: 5,
};

const ongoingCycle: ImportedCycle = {
  cycleStart: "2026-03-15",
  cycleEnd: null,
  periodLength: 6,
};

const sampleCycles: ImportedCycle[] = [completedCycle, ongoingCycle];

/** Story 19.1: Review table display */
describe("ImportReviewEdit table", () => {
  it("renders a table with correct column headers", () => {
    const html = renderToStaticMarkup(
      React.createElement(ImportReviewEdit, {
        initialData: sampleCycles,
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    expect(html).toContain("<table");
    expect(html).toContain("Start");
    expect(html).toContain("Period");
    expect(html).toContain("Cycle");
    expect(html).toContain("End");
    expect(html).toContain("Status");
  });

  it("renders all ImportedCycle rows with formatted dates", () => {
    const html = renderToStaticMarkup(
      React.createElement(ImportReviewEdit, {
        initialData: sampleCycles,
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    // cycleStart "2026-01-01" formatted as DD.MM = "01.01"
    expect(html).toContain("01.01");
    // cycleStart "2026-03-15" formatted as DD.MM = "15.03"
    expect(html).toContain("15.03");
  });

  it("displays period length for each row", () => {
    const html = renderToStaticMarkup(
      React.createElement(ImportReviewEdit, {
        initialData: [completedCycle],
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    expect(html).toContain("5");
  });

  it("displays cycle length for completed cycles", () => {
    const html = renderToStaticMarkup(
      React.createElement(ImportReviewEdit, {
        initialData: [completedCycle],
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    // daysBetween("2026-01-01", "2026-01-28") + 1 = 28
    expect(html).toContain("28");
  });

  it("shows Complete status for completed cycles", () => {
    const html = renderToStaticMarkup(
      React.createElement(ImportReviewEdit, {
        initialData: [completedCycle],
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    expect(html).toContain("Complete");
  });

  it("shows Ongoing status for ongoing cycles (cycleEnd=null)", () => {
    const html = renderToStaticMarkup(
      React.createElement(ImportReviewEdit, {
        initialData: [ongoingCycle],
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    expect(html).toContain("Ongoing");
  });

  it("shows em dash for cycle end and cycle length when ongoing", () => {
    const html = renderToStaticMarkup(
      React.createElement(ImportReviewEdit, {
        initialData: [ongoingCycle],
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    // "—" (em dash) for missing cycle end and cycle length
    expect(html).toContain("—");
  });

  it("renders Confirm and Cancel buttons", () => {
    const html = renderToStaticMarkup(
      React.createElement(ImportReviewEdit, {
        initialData: sampleCycles,
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    expect(html).toContain("Confirm");
    expect(html).toContain("Cancel");
  });

  it("renders review heading", () => {
    const html = renderToStaticMarkup(
      React.createElement(ImportReviewEdit, {
        initialData: sampleCycles,
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    expect(html).toContain("Review imported cycles");
  });

  it("renders empty state when no cycles provided", () => {
    const html = renderToStaticMarkup(
      React.createElement(ImportReviewEdit, {
        initialData: [],
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    expect(html).toContain("No cycles");
  });
});

/** Story 19.2: Inline editing with live recalculation */
describe("ImportReviewEdit inline editing (Story 19.2)", () => {
  it("renders period length as number input for each row with correct value", () => {
    const html = renderToStaticMarkup(
      React.createElement(ImportReviewEdit, {
        initialData: sampleCycles,
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    // Period length input for completed cycle (value=5)
    expect(html).toContain('type="number"');
    expect(html).toContain('value="5"');
    // Period length input for ongoing cycle (value=6)
    expect(html).toContain('value="6"');
    // min and max constraints
    expect(html).toContain('min="1"');
    expect(html).toContain('max="10"');
  });

  it("renders cycle end as date input for completed cycles", () => {
    const html = renderToStaticMarkup(
      React.createElement(ImportReviewEdit, {
        initialData: [completedCycle],
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    expect(html).toContain('type="date"');
    expect(html).toContain('value="2026-01-28"');
  });

  it("renders non-editable cycle end (no date input) for ongoing cycles", () => {
    const html = renderToStaticMarkup(
      React.createElement(ImportReviewEdit, {
        initialData: [ongoingCycle],
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    // Should NOT have a date input for ongoing cycle
    expect(html).not.toContain('type="date"');
    // Should have em dash for cycle end
    expect(html).toContain("—");
  });

  it("renders editable period length for ongoing cycles", () => {
    const html = renderToStaticMarkup(
      React.createElement(ImportReviewEdit, {
        initialData: [ongoingCycle],
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    // Ongoing rows still get a number input for period length
    expect(html).toContain('type="number"');
    expect(html).toContain('value="6"');
  });
});

/** Story 19.3: Row deletion — fixes from code review */
describe("ImportReviewEdit cycle end date input (Story 19.3 review)", () => {
  it("renders date input with min constraint equal to cycleStart", () => {
    const html = renderToStaticMarkup(
      React.createElement(ImportReviewEdit, {
        initialData: [completedCycle],
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    // min attr prevents setting cycleEnd before cycleStart
    expect(html).toContain('min="2026-01-01"');
  });

  it("renders number input with min-h-[44px] touch target", () => {
    const html = renderToStaticMarkup(
      React.createElement(ImportReviewEdit, {
        initialData: [completedCycle],
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    expect(html).toContain("min-h-[44px]");
  });
});

/** Story 19.3: Row deletion */
describe("ImportReviewEdit row deletion (Story 19.3)", () => {
  it("renders a delete button for each row with aria-label", () => {
    const html = renderToStaticMarkup(
      React.createElement(ImportReviewEdit, {
        initialData: sampleCycles,
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    // Two rows → two delete buttons with accessible label
    const matches = html.match(/aria-label="Delete row"/g);
    expect(matches).toHaveLength(2);
  });

  it("renders delete button with × character", () => {
    const html = renderToStaticMarkup(
      React.createElement(ImportReviewEdit, {
        initialData: [completedCycle],
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    // × is rendered as &times; entity = "×"
    expect(html).toContain("×");
  });

  it("renders delete column in table header (screen-reader only)", () => {
    const html = renderToStaticMarkup(
      React.createElement(ImportReviewEdit, {
        initialData: sampleCycles,
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    expect(html).toContain("sr-only");
    expect(html).toContain("Delete");
  });

  it("still renders empty state when no cycles provided (AC #3)", () => {
    const html = renderToStaticMarkup(
      React.createElement(ImportReviewEdit, {
        initialData: [],
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    expect(html).toContain("No cycles to import.");
    // Confirm button should be disabled
    expect(html).toContain("disabled");
  });
});

/** Story 24.2: Touch target audit */
describe("ImportReviewEdit touch targets (Story 24.2)", () => {
  it("Confirm button is full-width with min-h-[44px]", () => {
    const html = renderToStaticMarkup(
      React.createElement(ImportReviewEdit, {
        initialData: sampleCycles,
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    // Find the confirm button — it contains "Confirm import"
    // It should have w-full and min-h-[44px]
    expect(html).toContain("Confirm import");
    // Both buttons should have w-full
    const wFullCount = (html.match(/w-full/g) ?? []).length;
    expect(wFullCount).toBeGreaterThanOrEqual(2);
  });

  it("delete buttons have min-w-[44px] and min-h-[44px] touch target", () => {
    const html = renderToStaticMarkup(
      React.createElement(ImportReviewEdit, {
        initialData: sampleCycles,
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    expect(html).toContain("min-w-[44px]");
    expect(html).toContain("min-h-[44px]");
  });

  it("buttons are stacked vertically (flex-col layout)", () => {
    const html = renderToStaticMarkup(
      React.createElement(ImportReviewEdit, {
        initialData: sampleCycles,
        onConfirm: () => {},
        onCancel: () => {},
      })
    );
    expect(html).toContain("flex-col");
  });
});
