#!/usr/bin/env node
/**
 * Simulate a Stripe `invoice.paid` (billing_reason = subscription_cycle)
 * event for a real local subscription, WITHOUT involving Stripe.
 *
 * What it does:
 *   1. Looks up the user's active subscription
 *   2. Replicates the webhook's recurring-cycle code path:
 *        • copies the previous committed box's slots into a new box
 *        • inserts a new order for subscription.next_delivery_date
 *        • inserts a succeeded payment
 *        • advances subscription.next_delivery_date by the cadence
 *   3. Prints what it created
 *
 * This is a DEV-ONLY validation tool. The real production path is the
 * Stripe webhook at src/app/api/webhooks/stripe/route.ts. Use this when
 * you want to validate the rollover business logic without waiting a
 * week for a real Stripe charge to fire.
 *
 * Usage:
 *   node scripts/simulate-recurring.mjs                           # prompts for email
 *   node scripts/simulate-recurring.mjs lporras1962@gmail.com     # specific user
 */

import pg from "pg";
import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

// ── Load .env.local ─────────────────────────────────────────
const envPath = resolve(root, ".env.local");
try {
  const envContent = readFileSync(envPath, "utf-8");
  for (const line of envContent.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim();
    if (!process.env[key]) process.env[key] = value;
  }
} catch {
  // .env.local not strictly required — we use a hard-coded local DB URL below
}

const CADENCE_DAYS = { weekly: 7, biweekly: 14, monthly: 28 };
const PLAN_PRICE_CENTS = { 12: 3599, 24: 5999, 36: 7999 };

function addDaysIso(input, days) {
  // pg returns DATE columns as JS Date objects (in local TZ); accept either
  // a Date or a "YYYY-MM-DD" string and produce a "YYYY-MM-DD" output.
  const base = input instanceof Date ? input : new Date(`${input}T00:00:00Z`);
  // Use local-date components so a Date(2026-05-13 EDT) doesn't roll back
  // to 2026-05-12 when reinterpreted as UTC.
  const yyyy = base.getFullYear();
  const mm = String(base.getMonth() + 1).padStart(2, "0");
  const dd = String(base.getDate()).padStart(2, "0");
  const d = new Date(`${yyyy}-${mm}-${dd}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

async function main() {
  const email = process.argv[2];
  if (!email) {
    console.error("Usage: node scripts/simulate-recurring.mjs <email>");
    process.exit(1);
  }

  const client = new pg.Client({
    connectionString: "postgresql://postgres:postgres@127.0.0.1:54322/postgres",
  });
  await client.connect();
  console.log("🔌 Connected to local Postgres\n");

  try {
    // 1. Find the user's most recent active subscription
    const { rows: subs } = await client.query(
      `SELECT s.id, s.user_id, s.plan_size, s.cadence, s.next_delivery_date
       FROM public.subscriptions s
       JOIN auth.users u ON u.id = s.user_id
       WHERE u.email = $1 AND s.status = 'active'
       ORDER BY s.created_at DESC LIMIT 1`,
      [email.toLowerCase()]
    );

    if (subs.length === 0) {
      console.error(`❌ No active subscription found for ${email}`);
      process.exit(1);
    }
    const sub = subs[0];
    console.log(`✅ Subscription ${sub.id.slice(0, 8)}…  (plan_size=${sub.plan_size}, ${sub.cadence})`);
    console.log(`   next_delivery_date = ${sub.next_delivery_date}`);

    if (!sub.next_delivery_date) {
      console.error("❌ Subscription has no next_delivery_date — nothing to roll over to");
      process.exit(1);
    }

    // 2. Find the latest published menu_window
    const { rows: windows } = await client.query(
      `SELECT id FROM public.menu_windows
       WHERE status = 'published'
       ORDER BY start_date DESC LIMIT 1`
    );
    const menuWindowId = windows[0]?.id ?? null;

    // 3. Copy slots from the most recent committed box
    const { rows: prevBoxes } = await client.query(
      `SELECT id FROM public.box_selections
       WHERE user_id = $1 AND is_committed = true
       ORDER BY created_at DESC LIMIT 1`,
      [sub.user_id]
    );
    const prevBoxId = prevBoxes[0]?.id ?? null;

    const { rows: prevSlots } = prevBoxId
      ? await client.query(
          `SELECT slot_index, product_id FROM public.box_slots
           WHERE box_selection_id = $1
           ORDER BY slot_index`,
          [prevBoxId]
        )
      : { rows: [] };
    console.log(`   previous box has ${prevSlots.length} slot(s) to replay`);

    // 4. Create new box_selection
    let newBoxId = null;
    if (menuWindowId) {
      const { rows: newBox } = await client.query(
        `INSERT INTO public.box_selections (user_id, menu_window_id, subscription_id, is_complete, is_committed)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id`,
        [sub.user_id, menuWindowId, sub.id, prevSlots.length > 0, prevSlots.length > 0]
      );
      newBoxId = newBox[0].id;
      console.log(`📦 New box_selection ${newBoxId.slice(0, 8)}…`);

      if (prevSlots.length > 0) {
        const values = prevSlots
          .map((_, i) => `($1, $${i * 2 + 2}, $${i * 2 + 3}, true)`)
          .join(", ");
        const params = [newBoxId];
        for (const s of prevSlots) params.push(s.slot_index, s.product_id);
        await client.query(
          `INSERT INTO public.box_slots (box_selection_id, slot_index, product_id, is_auto_filled)
           VALUES ${values}`,
          params
        );
      }
    } else {
      console.log("⚠  No published menu_window — order will be created without a box link");
    }

    // 5. Create the new order
    const totalCents = PLAN_PRICE_CENTS[sub.plan_size] ?? 0;
    const { rows: orders } = await client.query(
      `INSERT INTO public.orders
        (subscription_id, user_id, box_selection_id, delivery_date, total_cents, status)
       VALUES ($1, $2, $3, $4, $5, 'pending')
       RETURNING id, delivery_date, total_cents`,
      [sub.id, sub.user_id, newBoxId, sub.next_delivery_date, totalCents]
    );
    const order = orders[0];
    console.log(`📋 New order ${order.id.slice(0, 8)}…  delivery=${order.delivery_date}  total=$${(order.total_cents / 100).toFixed(2)}`);

    // 6. Create the payment record
    const fakeInvoiceId = `in_simulated_${Date.now()}`;
    await client.query(
      `INSERT INTO public.payments
        (user_id, order_id, subscription_id, stripe_invoice_id, amount_cents, status, paid_at)
       VALUES ($1, $2, $3, $4, $5, 'succeeded', now())`,
      [sub.user_id, order.id, sub.id, fakeInvoiceId, totalCents]
    );
    console.log(`💳 Payment recorded (stripe_invoice_id=${fakeInvoiceId})`);

    // 7. Advance next_delivery_date
    const cadenceDays = CADENCE_DAYS[sub.cadence] ?? 7;
    const advanced = addDaysIso(sub.next_delivery_date, cadenceDays);
    await client.query(
      `UPDATE public.subscriptions SET next_delivery_date = $1 WHERE id = $2`,
      [advanced, sub.id]
    );
    console.log(`🗓  next_delivery_date advanced: ${sub.next_delivery_date} → ${advanced}\n`);

    console.log("─── Done ───────────────────────────────");
    console.log(`   1 box_selection, 1 order, 1 payment created`);
    console.log(`   Subscription rolled forward by ${cadenceDays} days`);
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
