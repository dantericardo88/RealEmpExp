import { describe, it, expect, vi, beforeEach } from "vitest";

const insertSingle = vi.fn();
const getUser = vi.fn();

const fromMock = vi.fn(() => ({
  insert: vi.fn(() => ({
    select: vi.fn(() => ({
      single: insertSingle,
    })),
  })),
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(async () => ({
    from: fromMock,
    auth: { getUser },
  })),
}));

vi.mock("@/lib/events/emit", () => ({
  createEvent: vi.fn((p) => p),
  emitEvent: vi.fn(async () => undefined),
}));

import { createTicket } from "./support";

describe("createTicket", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns an auth error when the user is not signed in", async () => {
    getUser.mockResolvedValueOnce({ data: { user: null } });

    const result = await createTicket({
      subject: "Late delivery",
      description: "My order never arrived",
      category: "Delivery issue",
    });

    expect(result).toEqual({ error: "Not authenticated" });
    expect(fromMock).not.toHaveBeenCalled();
  });

  it("inserts the ticket scoped to the current user", async () => {
    getUser.mockResolvedValueOnce({ data: { user: { id: "user-42" } } });
    insertSingle.mockResolvedValueOnce({
      data: { id: "ticket-1", subject: "Late delivery" },
      error: null,
    });

    const result = await createTicket({
      subject: "Late delivery",
      description: "My order never arrived",
      category: "Delivery issue",
    });

    expect(fromMock).toHaveBeenCalledWith("support_tickets");
    const insertCall = fromMock.mock.results[0].value.insert;
    expect(insertCall).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: "user-42",
        subject: "Late delivery",
        category: "Delivery issue",
        order_id: null,
      })
    );
    expect(result).toEqual({ data: { id: "ticket-1", subject: "Late delivery" } });
  });

  it("propagates the DB error message when the insert fails", async () => {
    getUser.mockResolvedValueOnce({ data: { user: { id: "user-42" } } });
    insertSingle.mockResolvedValueOnce({
      data: null,
      error: { message: "row violates RLS" },
    });

    const result = await createTicket({
      subject: "x",
      description: "y",
      category: "Other",
    });

    expect(result).toEqual({ error: "row violates RLS" });
  });

  it("forwards the orderId when provided", async () => {
    getUser.mockResolvedValueOnce({ data: { user: { id: "user-42" } } });
    insertSingle.mockResolvedValueOnce({
      data: { id: "ticket-2" },
      error: null,
    });

    await createTicket({
      subject: "Wrong items",
      description: "Got beef instead of veggie",
      category: "Wrong items",
      orderId: "order-99",
    });

    const insertCall = fromMock.mock.results[0].value.insert;
    expect(insertCall).toHaveBeenCalledWith(
      expect.objectContaining({ order_id: "order-99" })
    );
  });
});
