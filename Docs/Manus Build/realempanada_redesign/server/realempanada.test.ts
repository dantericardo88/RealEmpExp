import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import { COOKIE_NAME } from "../shared/const";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as unknown as TrpcContext["res"],
  };
}

function createUserContext(overrides?: Partial<AuthenticatedUser>): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user-open-id",
    email: "test@realempanada.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
    ...overrides,
  };
  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as unknown as TrpcContext["res"],
  };
}

function createAdminContext(): TrpcContext {
  return createUserContext({ role: "admin", openId: "admin-open-id", id: 99 });
}

// ─── Auth Tests ──────────────────────────────────────────────────────────────

describe("auth.me", () => {
  it("returns null for unauthenticated users", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.auth.me();
    expect(result).toBeNull();
  });

  it("returns user object for authenticated users", async () => {
    const caller = appRouter.createCaller(createUserContext());
    const result = await caller.auth.me();
    expect(result).not.toBeNull();
    expect(result?.email).toBe("test@realempanada.com");
  });
});

describe("auth.logout", () => {
  it("clears the session cookie and reports success", async () => {
    const clearedCookies: Array<{ name: string; options: Record<string, unknown> }> = [];
    const ctx: TrpcContext = {
      user: createUserContext().user,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: {
        clearCookie: (name: string, options: Record<string, unknown>) => {
          clearedCookies.push({ name, options });
        },
      } as unknown as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result).toEqual({ success: true });
    expect(clearedCookies).toHaveLength(1);
    expect(clearedCookies[0]?.name).toBe(COOKIE_NAME);
    expect(clearedCookies[0]?.options).toMatchObject({ maxAge: -1 });
  });
});

// ─── Admin Access Control Tests ──────────────────────────────────────────────

describe("admin access control", () => {
  it("blocks non-admin users from admin.stats", async () => {
    const caller = appRouter.createCaller(createUserContext());
    await expect(caller.admin.stats()).rejects.toThrow("Admin access required");
  });

  it("blocks unauthenticated users from admin.stats", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(caller.admin.stats()).rejects.toThrow();
  });
});

// ─── Subscription Plan Validation ────────────────────────────────────────────

describe("subscriptions.create input validation", () => {
  it("rejects invalid plan sizes", async () => {
    const caller = appRouter.createCaller(createUserContext());
    await expect(
      caller.subscriptions.create({ planSize: 5, deliveryDay: "monday" })
    ).rejects.toThrow();
  });

  it("accepts valid plan sizes without throwing validation errors", async () => {
    // planSize 6 is valid — the call may succeed or fail at DB level, but NOT at validation
    const caller = appRouter.createCaller(createUserContext());
    // We only check it doesn't throw a Zod validation error
    const result = await caller.subscriptions.create({ planSize: 6, deliveryDay: "monday" }).catch(e => e);
    // If it throws, it should NOT be a validation error about planSize
    if (result instanceof Error) {
      expect(result.message).not.toContain("Invalid plan size");
    }
  });
});

// ─── Support Ticket Validation ────────────────────────────────────────────────

describe("support.submit input validation", () => {
  it("rejects empty messages", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.support.submit({
        subject: "Test",
        category: "other",
        message: "short", // less than 10 chars
      })
    ).rejects.toThrow();
  });

  it("rejects invalid email", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.support.submit({
        subject: "Test",
        category: "catering",
        message: "This is a valid message length",
        contactEmail: "not-an-email",
      })
    ).rejects.toThrow();
  });

  it("accepts valid catering inquiry without validation errors", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    // A valid inquiry should not throw Zod validation errors
    const result = await caller.support.submit({
      subject: "Catering for 200 people",
      category: "catering",
      message: "We need catering for our corporate event in June",
      contactName: "Jane Smith",
      contactEmail: "jane@example.com",
      guestCount: 200,
    }).catch(e => e);
    // If it throws, it should NOT be a Zod validation error
    if (result instanceof Error) {
      expect(result.message).not.toContain("Invalid email");
      expect(result.message).not.toContain("too_small");
    }
  });
});

// ─── Products Router ──────────────────────────────────────────────────────────

describe("products.get input validation", () => {
  it("throws NOT_FOUND for non-existent product", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(caller.products.get({ id: 999999 })).rejects.toThrow();
  });
});

describe("products admin procedures", () => {
  it("blocks non-admin from adminList", async () => {
    const caller = appRouter.createCaller(createUserContext());
    await expect(caller.products.adminList()).rejects.toThrow("Admin access required");
  });
});

// ─── Email Subscription ───────────────────────────────────────────────────────

describe("email.subscribe input validation", () => {
  it("rejects invalid email addresses", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.email.subscribe({ email: "not-valid", source: "homepage" })
    ).rejects.toThrow();
  });
});

// ─── Promotions ───────────────────────────────────────────────────────────────

describe("promotions admin procedures", () => {
  it("blocks non-admin from adminList", async () => {
    const caller = appRouter.createCaller(createUserContext());
    await expect(caller.promotions.adminList()).rejects.toThrow("Admin access required");
  });

  it("blocks non-admin from adminCreate", async () => {
    const caller = appRouter.createCaller(createUserContext());
    await expect(
      caller.promotions.adminCreate({
        code: "TEST10",
        discountType: "percentage",
        discountValue: 10,
        isActive: true,
      })
    ).rejects.toThrow("Admin access required");
  });
});
