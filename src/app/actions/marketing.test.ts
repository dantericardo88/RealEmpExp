import { describe, it, expect, vi, beforeEach } from "vitest";

const upsertSingle = vi.fn();
const fromMock = vi.fn(() => ({
  upsert: vi.fn(() => ({
    select: vi.fn(() => ({
      single: upsertSingle,
    })),
  })),
  insert: vi.fn(() => ({ error: null })),
}));

vi.mock("@/lib/supabase/server", () => ({
  createServiceClient: vi.fn(async () => ({ from: fromMock })),
}));

vi.mock("@/lib/events/emit", () => ({
  createEvent: vi.fn((p) => p),
  emitEvent: vi.fn(async () => undefined),
}));

import { captureLeadEmail } from "./marketing";

describe("captureLeadEmail", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects an invalid email", async () => {
    const result = await captureLeadEmail({ email: "not-an-email" });
    expect(result).toEqual({
      error: expect.stringMatching(/valid email/i),
    });
  });

  it("rejects an empty email", async () => {
    const result = await captureLeadEmail({ email: "" });
    expect("error" in result).toBe(true);
  });

  it("returns success when the upsert succeeds", async () => {
    upsertSingle.mockResolvedValueOnce({
      data: { id: "lead-1" },
      error: null,
    });

    const result = await captureLeadEmail({ email: "test@example.com" });
    expect(result).toEqual({ success: true });
  });

  it("uses the default source when none is provided", async () => {
    upsertSingle.mockResolvedValueOnce({
      data: { id: "lead-2" },
      error: null,
    });

    await captureLeadEmail({ email: "alice@example.com" });

    const upsertCall = fromMock.mock.results[0].value.upsert;
    expect(upsertCall).toHaveBeenCalledWith(
      expect.objectContaining({ source: "flavor_guide" }),
      expect.any(Object)
    );
  });

  it("returns a generic error when the DB upsert fails", async () => {
    upsertSingle.mockResolvedValueOnce({
      data: null,
      error: { message: "duplicate key" },
    });

    const result = await captureLeadEmail({ email: "bob@example.com" });
    expect(result).toEqual({
      error: expect.stringMatching(/something went wrong/i),
    });
  });
});
