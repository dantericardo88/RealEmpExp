import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { notifyOwner } from "./_core/notification";
import * as db from "./db";

const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  products: router({
    list: publicProcedure
      .input(z.object({ category: z.string().optional() }).optional())
      .query(async ({ input }) => {
        if (input?.category && input.category !== "all") {
          return db.getProductsByCategory(input.category);
        }
        return db.getAvailableProducts();
      }),
    popular: publicProcedure.query(() => db.getPopularProducts()),
    get: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const product = await db.getProductById(input.id);
        if (!product) throw new TRPCError({ code: "NOT_FOUND", message: "Product not found" });
        return product;
      }),
    adminList: adminProcedure.query(() => db.getAllProducts()),
    create: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        slug: z.string().min(1),
        shortDescription: z.string().optional(),
        longDescription: z.string().optional(),
        category: z.enum(["empanada", "salsa", "popsicle", "chicharron", "precooked"]),
        priceCents: z.number().int().positive(),
        bulkPriceCents: z.number().int().positive().optional(),
        imageUrl: z.string().optional(),
        spiceLevel: z.enum(["mild", "medium", "hot", "fire"]).optional(),
        isVegetarian: z.boolean().optional(),
        isVegan: z.boolean().optional(),
        isKidFriendly: z.boolean().optional(),
        isGlutenFree: z.boolean().optional(),
        isHalal: z.boolean().optional(),
        isAvailable: z.boolean().optional(),
        isPopular: z.boolean().optional(),
        sortOrder: z.number().optional(),
      }))
      .mutation(async ({ input }) => { await db.createProduct(input); return { success: true }; }),
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        shortDescription: z.string().optional(),
        priceCents: z.number().int().positive().optional(),
        imageUrl: z.string().optional(),
        isAvailable: z.boolean().optional(),
        isPopular: z.boolean().optional(),
        isSoldOut: z.boolean().optional(),
        isLowStock: z.boolean().optional(),
        stockQuantity: z.number().optional(),
        sortOrder: z.number().optional(),
      }))
      .mutation(async ({ input }) => { const { id, ...data } = input; await db.updateProduct(id, data); return { success: true }; }),
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => { await db.deleteProduct(input.id); return { success: true }; }),
  }),

  subscriptions: router({
    mySubscription: protectedProcedure.query(async ({ ctx }) => db.getActiveSubscriptionByUserId(ctx.user.id)),
    myHistory: protectedProcedure.query(async ({ ctx }) => db.getAllSubscriptionsByUserId(ctx.user.id)),
    create: protectedProcedure
      .input(z.object({
        planSize: z.number().int().refine(n => [6, 10, 15].includes(n), "Invalid plan size"),
        deliveryDay: z.enum(["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]),
      }))
      .mutation(async ({ ctx, input }) => {
        const existing = await db.getActiveSubscriptionByUserId(ctx.user.id);
        if (existing) throw new TRPCError({ code: "CONFLICT", message: "You already have an active subscription" });
        const planDetails: Record<number, { name: string; pricePerWeekCents: number }> = {
          6:  { name: "Starter Box",  pricePerWeekCents: 2700 },
          10: { name: "Family Box",   pricePerWeekCents: 4250 },
          15: { name: "Feast Box",    pricePerWeekCents: 6000 },
        };
        const plan = planDetails[input.planSize];
        const now = new Date();
        const nextBilling = new Date(now);
        nextBilling.setDate(nextBilling.getDate() + 7);
        await db.createSubscription({
          userId: ctx.user.id,
          planSize: input.planSize,
          planName: plan.name,
          pricePerWeekCents: plan.pricePerWeekCents,
          deliveryDay: input.deliveryDay,
          status: "active",
          currentPeriodStart: now,
          currentPeriodEnd: nextBilling,
          nextBillingDate: nextBilling,
        });
        await notifyOwner({ title: "New Subscription!", content: `${ctx.user.name ?? ctx.user.email} subscribed to the ${plan.name}` });
        return { success: true };
      }),
    pause: protectedProcedure
      .input(z.object({ subscriptionId: z.number(), reason: z.string().optional() }))
      .mutation(async ({ ctx, input }) => {
        const sub = await db.getActiveSubscriptionByUserId(ctx.user.id);
        if (!sub || sub.id !== input.subscriptionId) throw new TRPCError({ code: "NOT_FOUND" });
        await db.updateSubscription(input.subscriptionId, { status: "paused", pausedAt: new Date(), pauseReason: input.reason ?? null });
        return { success: true };
      }),
    resume: protectedProcedure
      .input(z.object({ subscriptionId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const subs = await db.getAllSubscriptionsByUserId(ctx.user.id);
        if (!subs.find(s => s.id === input.subscriptionId)) throw new TRPCError({ code: "NOT_FOUND" });
        await db.updateSubscription(input.subscriptionId, { status: "active", pausedAt: null, pauseReason: null });
        return { success: true };
      }),
    cancel: protectedProcedure
      .input(z.object({ subscriptionId: z.number(), reason: z.string().optional() }))
      .mutation(async ({ ctx, input }) => {
        const subs = await db.getAllSubscriptionsByUserId(ctx.user.id);
        if (!subs.find(s => s.id === input.subscriptionId)) throw new TRPCError({ code: "NOT_FOUND" });
        await db.updateSubscription(input.subscriptionId, { status: "cancelled", cancelledAt: new Date(), cancelReason: input.reason ?? null });
        return { success: true };
      }),
    skipWeek: protectedProcedure
      .input(z.object({ subscriptionId: z.number(), weekOf: z.date() }))
      .mutation(async ({ ctx, input }) => {
        const subs = await db.getAllSubscriptionsByUserId(ctx.user.id);
        const sub = subs.find(s => s.id === input.subscriptionId);
        if (!sub) throw new TRPCError({ code: "NOT_FOUND" });
        // Create or get the box for this week and mark it as skipped
        let box = await db.getBoxSelectionByWeek(ctx.user.id, input.subscriptionId, input.weekOf);
        if (!box) {
          await db.createBoxSelection({ userId: ctx.user.id, subscriptionId: input.subscriptionId, weekOf: input.weekOf, planSize: sub.planSize });
          box = await db.getBoxSelectionByWeek(ctx.user.id, input.subscriptionId, input.weekOf);
        }
        if (box) {
          await db.updateBoxSelection(box.id, { isCommitted: true, isComplete: false, isLocked: true });
        }
        return { success: true };
      }),
    adminList: adminProcedure.query(() => db.getAllSubscriptions()),
  }),

  box: router({
    getWeeklyBox: protectedProcedure
      .input(z.object({ subscriptionId: z.number(), weekOf: z.date() }))
      .query(async ({ ctx, input }) => {
        const box = await db.getBoxSelectionByWeek(ctx.user.id, input.subscriptionId, input.weekOf);
        if (!box) return null;
        const slots = await db.getBoxSlotsBySelectionId(box.id);
        return { box, slots };
      }),
    createOrGetWeeklyBox: protectedProcedure
      .input(z.object({ subscriptionId: z.number(), weekOf: z.date(), planSize: z.number() }))
      .mutation(async ({ ctx, input }) => {
        let box = await db.getBoxSelectionByWeek(ctx.user.id, input.subscriptionId, input.weekOf);
        if (!box) {
          await db.createBoxSelection({ userId: ctx.user.id, subscriptionId: input.subscriptionId, weekOf: input.weekOf, planSize: input.planSize });
          box = await db.getBoxSelectionByWeek(ctx.user.id, input.subscriptionId, input.weekOf);
        }
        if (!box) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const slots = await db.getBoxSlotsBySelectionId(box.id);
        return { box, slots };
      }),
    setSlot: protectedProcedure
      .input(z.object({ boxSelectionId: z.number(), slotIndex: z.number().int().min(0), productId: z.number() }))
      .mutation(async ({ input }) => { await db.upsertBoxSlot(input.boxSelectionId, input.slotIndex, input.productId); return { success: true }; }),
    clearSlot: protectedProcedure
      .input(z.object({ boxSelectionId: z.number(), slotIndex: z.number().int().min(0) }))
      .mutation(async ({ input }) => { await db.deleteBoxSlot(input.boxSelectionId, input.slotIndex); return { success: true }; }),
    commitBox: protectedProcedure
      .input(z.object({ boxSelectionId: z.number() }))
      .mutation(async ({ input }) => { await db.updateBoxSelection(input.boxSelectionId, { isCommitted: true, isComplete: true }); return { success: true }; }),
  }),

  orders: router({
    myOrders: protectedProcedure.query(async ({ ctx }) => db.getOrdersByUserId(ctx.user.id)),
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const order = await db.getOrderById(input.id);
        if (!order || order.userId !== ctx.user.id) throw new TRPCError({ code: "NOT_FOUND" });
        const items = await db.getOrderItems(order.id);
        return { order, items };
      }),
    adminList: adminProcedure.query(() => db.getAllOrders()),
    adminUpdateStatus: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["pending", "prepared", "out_for_delivery", "delivered", "failed", "skipped"]),
        trackingNumber: z.string().optional(),
      }))
      .mutation(async ({ input }) => { const { id, ...data } = input; await db.updateOrder(id, data); return { success: true }; }),
  }),

  support: router({
    submit: publicProcedure
      .input(z.object({
        subject: z.string().min(1),
        category: z.enum(["catering", "wholesale", "subscription", "delivery", "billing", "other"]),
        message: z.string().min(10),
        contactName: z.string().optional(),
        contactEmail: z.string().email().optional(),
        contactPhone: z.string().optional(),
        eventDate: z.date().optional(),
        guestCount: z.number().int().positive().optional(),
        eventType: z.string().optional(),
        userId: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.createSupportTicket({ ...input, status: "open" });
        const isCatering = input.category === "catering";
        await notifyOwner({
          title: isCatering ? "New Catering Inquiry!" : "New Support Ticket",
          content: `From: ${input.contactName ?? "Unknown"} (${input.contactEmail ?? "no email"})\nSubject: ${input.subject}`,
        });
        return { success: true };
      }),
    myTickets: protectedProcedure.query(async ({ ctx }) => db.getSupportTicketsByUserId(ctx.user.id)),
    adminList: adminProcedure.query(() => db.getAllSupportTickets()),
    adminRespond: adminProcedure
      .input(z.object({
        id: z.number(),
        response: z.string().min(1),
        status: z.enum(["open", "in_progress", "resolved", "closed"]).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.updateSupportTicket(input.id, { adminResponse: input.response, respondedAt: new Date(), respondedBy: ctx.user.id, status: input.status ?? "resolved" });
        return { success: true };
      }),
  }),

  profile: router({
    get: protectedProcedure.query(async ({ ctx }) => db.getUserById(ctx.user.id)),
    update: protectedProcedure
      .input(z.object({
        name: z.string().optional(),
        phone: z.string().optional(),
        deliveryStreet: z.string().optional(),
        deliveryCity: z.string().optional(),
        deliveryPostalCode: z.string().optional(),
        deliveryInstructions: z.string().optional(),
        preferredDeliveryDay: z.enum(["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]).optional(),
        emailNotifications: z.boolean().optional(),
        smsNotifications: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => { await db.updateUser(ctx.user.id, input); return { success: true }; }),
  }),

  email: router({
    subscribe: publicProcedure
      .input(z.object({ email: z.string().email(), source: z.string().default("newsletter") }))
      .mutation(async ({ input }) => { await db.subscribeEmail(input.email, input.source); return { success: true }; }),
    adminList: adminProcedure.query(() => db.getAllEmailSubscribers()),
  }),

  promotions: router({
    validate: publicProcedure
      .input(z.object({ code: z.string() }))
      .query(async ({ input }) => {
        const promo = await db.getPromoByCode(input.code);
        if (!promo) return null;
        const now = new Date();
        if (promo.validUntil && promo.validUntil < now) return null;
        if (promo.maxUses && (promo.usedCount ?? 0) >= promo.maxUses) return null;
        return promo;
      }),
    adminList: adminProcedure.query(() => db.getAllPromotions()),
    adminCreate: adminProcedure
      .input(z.object({
        code: z.string().min(3),
        description: z.string().optional(),
        discountType: z.enum(["percentage", "fixed"]),
        discountValue: z.number().int().positive(),
        isActive: z.boolean().default(true),
        validFrom: z.date().optional(),
        validUntil: z.date().optional(),
        maxUses: z.number().int().positive().optional(),
      }))
      .mutation(async ({ input }) => { await db.createPromotion(input); return { success: true }; }),
  }),

   catering: router({
    submitInquiry: publicProcedure
      .input(z.object({
        contactName: z.string().min(2, "Name is required"),
        contactEmail: z.string().email("Valid email required"),
        contactPhone: z.string().optional(),
        companyName: z.string().optional(),
        eventType: z.enum(["corporate", "wedding", "birthday", "graduation", "community", "festival", "other"]),
        guestCount: z.number().int().min(10, "Minimum 10 guests"),
        eventDate: z.date().optional(),
        eventVenue: z.string().optional(),
        budget: z.enum(["under_500", "500_1000", "1000_2500", "2500_5000", "over_5000"]).optional(),
        flavourPrefs: z.string().optional(),
        dietaryNeeds: z.string().optional(),
        message: z.string().optional(),
        packageInterest: z.enum(["starter", "royal", "grand_feast", "custom"]).optional(),
      }))
      .mutation(async ({ input }) => {
        const dbModule = await import("drizzle-orm/mysql2");
        const { getDb } = await import("./db");
        const { cateringInquiries } = await import("../drizzle/schema");
        const db2 = await getDb();
        if (db2) {
          await db2.insert(cateringInquiries).values({
            contactName: input.contactName,
            contactEmail: input.contactEmail,
            contactPhone: input.contactPhone ?? null,
            companyName: input.companyName ?? null,
            eventType: input.eventType,
            guestCount: input.guestCount,
            eventDate: input.eventDate ?? null,
            eventVenue: input.eventVenue ?? null,
            budget: input.budget ?? null,
            flavourPrefs: input.flavourPrefs ?? null,
            dietaryNeeds: input.dietaryNeeds ?? null,
            message: input.message ?? null,
            packageInterest: input.packageInterest ?? null,
            status: "new",
          });
        }
        // Notify owner
        const budgetLabels: Record<string, string> = {
          under_500: "Under $500",
          "500_1000": "$500–$1,000",
          "1000_2500": "$1,000–$2,500",
          "2500_5000": "$2,500–$5,000",
          over_5000: "$5,000+",
        };
        await notifyOwner({
          title: `🌮 New Catering Inquiry — ${input.eventType.charAt(0).toUpperCase() + input.eventType.slice(1)} Event`,
          content: [
            `**From:** ${input.contactName} (${input.contactEmail})${input.contactPhone ? ` · ${input.contactPhone}` : ""}`,
            input.companyName ? `**Company:** ${input.companyName}` : "",
            `**Event:** ${input.eventType.charAt(0).toUpperCase() + input.eventType.slice(1)} · ${input.guestCount} guests`,
            input.eventDate ? `**Date:** ${input.eventDate.toLocaleDateString("en-CA")}` : "**Date:** TBD",
            input.eventVenue ? `**Venue:** ${input.eventVenue}` : "",
            input.budget ? `**Budget:** ${budgetLabels[input.budget] ?? input.budget}` : "",
            input.packageInterest ? `**Package Interest:** ${input.packageInterest.replace("_", " ")}` : "",
            input.flavourPrefs ? `**Flavour Preferences:** ${input.flavourPrefs}` : "",
            input.dietaryNeeds ? `**Dietary Needs:** ${input.dietaryNeeds}` : "",
            input.message ? `**Message:** ${input.message}` : "",
          ].filter(Boolean).join("\n"),
        });
        return { success: true };
      }),
    adminList: adminProcedure.query(async () => {
      const { getDb } = await import("./db");
      const { cateringInquiries } = await import("../drizzle/schema");
      const db2 = await getDb();
      if (!db2) return [];
      return db2.select().from(cateringInquiries).orderBy(cateringInquiries.createdAt);
    }),
    adminUpdateStatus: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["new", "contacted", "quoted", "confirmed", "completed", "declined"]),
        adminNotes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { getDb } = await import("./db");
        const { cateringInquiries } = await import("../drizzle/schema");
        const { eq } = await import("drizzle-orm");
        const db2 = await getDb();
        if (!db2) return { success: false };
        await db2.update(cateringInquiries)
          .set({ status: input.status, adminNotes: input.adminNotes ?? null })
          .where(eq(cateringInquiries.id, input.id));
        return { success: true };
      }),
  }),

  admin: router({
    stats: adminProcedure.query(() => db.getAdminStats()),
    users: adminProcedure.query(() => db.getAllUsers()),
  }),
});
export type AppRouter = typeof appRouter;
