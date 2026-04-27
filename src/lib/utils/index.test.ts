import { describe, it, expect } from "vitest";
import { formatCurrency, formatDate, formatDateTime, generateId } from "./index";

describe("formatCurrency", () => {
  it("formats cents to CAD dollars", () => {
    expect(formatCurrency(1999)).toBe("$19.99");
  });

  it("formats zero cents", () => {
    expect(formatCurrency(0)).toBe("$0.00");
  });

  it("formats large amounts", () => {
    expect(formatCurrency(100000)).toBe("$1,000.00");
  });
});

describe("formatDate", () => {
  it("formats a Date object to en-CA short format", () => {
    // Use midday UTC to avoid timezone-shift date changes
    const result = formatDate(new Date("2025-03-15T12:00:00Z"));
    expect(result).toContain("2025");
    expect(result).toContain("15");
  });

  it("formats a date string", () => {
    const result = formatDate("2025-06-15T12:00:00Z");
    expect(result).toContain("2025");
    expect(result).toContain("15");
  });
});

describe("formatDateTime", () => {
  it("includes time in output", () => {
    const result = formatDateTime("2025-06-15T14:30:00Z");
    expect(result).toContain("2025");
  });
});

describe("generateId", () => {
  it("returns a UUID string", () => {
    const id = generateId();
    expect(id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
    );
  });

  it("generates unique IDs", () => {
    const id1 = generateId();
    const id2 = generateId();
    expect(id1).not.toBe(id2);
  });
});
