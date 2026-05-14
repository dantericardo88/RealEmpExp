import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean, json } from "drizzle-orm/mysql-core";

/**
 * Real Empanada Database Schema
 * Full-stack subscription empanada business with:
 * - Product catalog (empanadas, salsas, popsicles, etc.)
 * - Subscription system with box builder
 * - Order management and delivery tracking
 * - Catering and wholesale inquiries
 * - Admin management
 */

// ─────────────────────────────────────────────────────────────────────
// USERS & AUTH
// ─────────────────────────────────────────────────────────────────────

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  deliveryStreet: text("deliveryStreet"),
  deliveryCity: varchar("deliveryCity", { length: 100 }),
  deliveryPostalCode: varchar("deliveryPostalCode", { length: 20 }),
  deliveryInstructions: text("deliveryInstructions"),
  preferredDeliveryDay: mysqlEnum("preferredDeliveryDay", [
    "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"
  ]),
  dietaryRestrictions: json("dietaryRestrictions").$type<string[]>(),
  favoriteProducts: json("favoriteProducts").$type<number[]>(),
  emailNotifications: boolean("emailNotifications").default(true),
  smsNotifications: boolean("smsNotifications").default(false),
  referralCode: varchar("referralCode", { length: 20 }).unique(),
  referredBy: int("referredBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─────────────────────────────────────────────────────────────────────
// PRODUCT CATALOG
// ─────────────────────────────────────────────────────────────────────

export const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  slug: varchar("slug", { length: 200 }).notNull().unique(),
  shortDescription: text("shortDescription"),
  longDescription: text("longDescription"),
  category: mysqlEnum("category", [
    "empanada", "salsa", "popsicle", "chicharron", "precooked"
  ]).notNull(),
  priceCents: int("priceCents").notNull(),
  bulkPriceCents: int("bulkPriceCents"),
  imageUrl: text("imageUrl"),
  imageUrls: json("imageUrls").$type<string[]>(),
  spiceLevel: mysqlEnum("spiceLevel", ["mild", "medium", "hot", "fire"]).default("mild"),
  isVegetarian: boolean("isVegetarian").default(false),
  isVegan: boolean("isVegan").default(false),
  isKidFriendly: boolean("isKidFriendly").default(false),
  isGlutenFree: boolean("isGlutenFree").default(true),
  isHalal: boolean("isHalal").default(true),
  caloriesPerServing: int("caloriesPerServing"),
  proteinGrams: decimal("proteinGrams", { precision: 5, scale: 1 }),
  carbsGrams: decimal("carbsGrams", { precision: 5, scale: 1 }),
  fatGrams: decimal("fatGrams", { precision: 5, scale: 1 }),
  allergens: json("allergens").$type<string[]>(),
  isAvailable: boolean("isAvailable").default(true),
  isSoldOut: boolean("isSoldOut").default(false),
  isLowStock: boolean("isLowStock").default(false),
  stockQuantity: int("stockQuantity").default(0),
  isPopular: boolean("isPopular").default(false),
  sortOrder: int("sortOrder").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

// ─────────────────────────────────────────────────────────────────────
// SUBSCRIPTIONS
// ─────────────────────────────────────────────────────────────────────

export const subscriptions = mysqlTable("subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  planSize: int("planSize").notNull(),
  planName: varchar("planName", { length: 100 }).notNull(),
  pricePerWeekCents: int("pricePerWeekCents").notNull(),
  status: mysqlEnum("status", ["active", "paused", "cancelled", "expired"]).default("active").notNull(),
  stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 255 }).unique(),
  stripeCustomerId: varchar("stripeCustomerId", { length: 255 }),
  currentPeriodStart: timestamp("currentPeriodStart"),
  currentPeriodEnd: timestamp("currentPeriodEnd"),
  nextBillingDate: timestamp("nextBillingDate"),
  deliveryDay: mysqlEnum("deliveryDay", [
    "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"
  ]),
  cancelledAt: timestamp("cancelledAt"),
  cancelReason: text("cancelReason"),
  pausedAt: timestamp("pausedAt"),
  pauseReason: text("pauseReason"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = typeof subscriptions.$inferInsert;

// ─────────────────────────────────────────────────────────────────────
// BOX BUILDER
// ─────────────────────────────────────────────────────────────────────

export const boxSelections = mysqlTable("boxSelections", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  subscriptionId: int("subscriptionId").notNull(),
  weekOf: timestamp("weekOf").notNull(),
  planSize: int("planSize").notNull(),
  isComplete: boolean("isComplete").default(false),
  isCommitted: boolean("isCommitted").default(false),
  isLocked: boolean("isLocked").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BoxSelection = typeof boxSelections.$inferSelect;
export type InsertBoxSelection = typeof boxSelections.$inferInsert;

export const boxSlots = mysqlTable("boxSlots", {
  id: int("id").autoincrement().primaryKey(),
  boxSelectionId: int("boxSelectionId").notNull(),
  slotIndex: int("slotIndex").notNull(),
  productId: int("productId").notNull(),
  isAutoFilled: boolean("isAutoFilled").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type BoxSlot = typeof boxSlots.$inferSelect;
export type InsertBoxSlot = typeof boxSlots.$inferInsert;

// ─────────────────────────────────────────────────────────────────────
// ORDERS & DELIVERY
// ─────────────────────────────────────────────────────────────────────

export const orders = mysqlTable("orders", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  subscriptionId: int("subscriptionId"),
  boxSelectionId: int("boxSelectionId"),
  orderNumber: varchar("orderNumber", { length: 50 }).notNull().unique(),
  totalCents: int("totalCents").notNull(),
  deliveryDate: timestamp("deliveryDate").notNull(),
  deliveryStreet: text("deliveryStreet"),
  deliveryCity: varchar("deliveryCity", { length: 100 }),
  deliveryPostalCode: varchar("deliveryPostalCode", { length: 20 }),
  deliveryInstructions: text("deliveryInstructions"),
  status: mysqlEnum("status", [
    "pending", "prepared", "out_for_delivery", "delivered", "failed", "skipped"
  ]).default("pending").notNull(),
  trackingNumber: varchar("trackingNumber", { length: 100 }),
  deliveredAt: timestamp("deliveredAt"),
  failureReason: text("failureReason"),
  stripeInvoiceId: varchar("stripeInvoiceId", { length: 255 }),
  stripePaymentIntentId: varchar("stripePaymentIntentId", { length: 255 }),
  isLocked: boolean("isLocked").default(false),
  lockedAt: timestamp("lockedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

export const orderItems = mysqlTable("orderItems", {
  id: int("id").autoincrement().primaryKey(),
  orderId: int("orderId").notNull(),
  productId: int("productId").notNull(),
  quantity: int("quantity").notNull(),
  priceCents: int("priceCents").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = typeof orderItems.$inferInsert;

// ─────────────────────────────────────────────────────────────────────
// CATERING & SUPPORT
// ─────────────────────────────────────────────────────────────────────

export const supportTickets = mysqlTable("supportTickets", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId"),
  subject: varchar("subject", { length: 255 }).notNull(),
  category: mysqlEnum("category", [
    "catering", "wholesale", "subscription", "delivery", "billing", "other"
  ]).notNull(),
  message: text("message").notNull(),
  contactName: varchar("contactName", { length: 200 }),
  contactEmail: varchar("contactEmail", { length: 320 }),
  contactPhone: varchar("contactPhone", { length: 20 }),
  eventDate: timestamp("eventDate"),
  guestCount: int("guestCount"),
  eventType: varchar("eventType", { length: 100 }),
  status: mysqlEnum("status", ["open", "in_progress", "resolved", "closed"]).default("open").notNull(),
  adminResponse: text("adminResponse"),
  respondedAt: timestamp("respondedAt"),
  respondedBy: int("respondedBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SupportTicket = typeof supportTickets.$inferSelect;
export type InsertSupportTicket = typeof supportTickets.$inferInsert;

// ─────────────────────────────────────────────────────────────────────
// CATERING INQUIRIES (dedicated table for the catering page form)
// ─────────────────────────────────────────────────────────────────────

export const cateringInquiries = mysqlTable("cateringInquiries", {
  id: int("id").autoincrement().primaryKey(),
  contactName: varchar("contactName", { length: 200 }).notNull(),
  contactEmail: varchar("contactEmail", { length: 320 }).notNull(),
  contactPhone: varchar("contactPhone", { length: 20 }),
  companyName: varchar("companyName", { length: 200 }),
  eventType: mysqlEnum("eventType", [
    "corporate", "wedding", "birthday", "graduation", "community", "festival", "other"
  ]).notNull(),
  guestCount: int("guestCount").notNull(),
  eventDate: timestamp("eventDate"),
  eventVenue: varchar("eventVenue", { length: 300 }),
  budget: mysqlEnum("budget", ["under_500", "500_1000", "1000_2500", "2500_5000", "over_5000"]),
  flavourPrefs: text("flavourPrefs"),
  dietaryNeeds: text("dietaryNeeds"),
  message: text("message"),
  packageInterest: mysqlEnum("packageInterest", ["starter", "royal", "grand_feast", "custom"]),
  status: mysqlEnum("status", ["new", "contacted", "quoted", "confirmed", "completed", "declined"]).default("new").notNull(),
  adminNotes: text("adminNotes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CateringInquiry = typeof cateringInquiries.$inferSelect;
export type InsertCateringInquiry = typeof cateringInquiries.$inferInsert;

// ─────────────────────────────────────────────────────────────────────
// PROMOTIONS & REFERRALS
// ─────────────────────────────────────────────────────────────────────

export const promotions = mysqlTable("promotions", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  description: text("description"),
  discountType: mysqlEnum("discountType", ["percentage", "fixed"]).notNull(),
  discountValue: int("discountValue").notNull(),
  isActive: boolean("isActive").default(true),
  validFrom: timestamp("validFrom"),
  validUntil: timestamp("validUntil"),
  maxUses: int("maxUses"),
  usedCount: int("usedCount").default(0),
  minOrderCents: int("minOrderCents"),
  applicableCategories: json("applicableCategories").$type<string[]>(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Promotion = typeof promotions.$inferSelect;
export type InsertPromotion = typeof promotions.$inferInsert;

export const referrals = mysqlTable("referrals", {
  id: int("id").autoincrement().primaryKey(),
  referrerId: int("referrerId").notNull(),
  referredUserId: int("referredUserId").notNull(),
  rewardType: mysqlEnum("rewardType", ["discount", "credit", "free_item"]),
  rewardValueCents: int("rewardValueCents"),
  rewardClaimed: boolean("rewardClaimed").default(false),
  rewardClaimedAt: timestamp("rewardClaimedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Referral = typeof referrals.$inferSelect;
export type InsertReferral = typeof referrals.$inferInsert;

// ─────────────────────────────────────────────────────────────────────
// LEAD MAGNET
// ─────────────────────────────────────────────────────────────────────

export const emailSubscribers = mysqlTable("emailSubscribers", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  source: varchar("source", { length: 100 }),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type EmailSubscriber = typeof emailSubscribers.$inferSelect;
export type InsertEmailSubscriber = typeof emailSubscribers.$inferInsert;