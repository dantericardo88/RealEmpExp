import { NextResponse, type NextRequest } from "next/server";
import { getStripeServer } from "@/lib/stripe/server";
import { createServiceClient } from "@/lib/supabase/server";
import { createEvent, emitEvent } from "@/lib/events/emit";
import { notifyAdminsOfOrder } from "@/lib/sms";
import type Stripe from "stripe";

export async function POST(request: NextRequest) {
  // SECURITY: Must use request.text() (raw body string), NOT request.json().
  // Stripe signature verification (constructEvent below) hashes the exact raw
  // bytes Stripe sent. Parsing to JSON first re-serializes and breaks the hash.
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const stripe = getStripeServer();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[Stripe Webhook] Signature verification failed:", message);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const supabase = await createServiceClient();

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;

        // ── Catering quote payment (one-shot, mode=payment) ──────────
        if (session.mode === "payment" && session.metadata?.order_type === "catering") {
          const leadId = session.metadata.catering_lead_id;
          if (!leadId) {
            console.warn("[Stripe Webhook] catering payment missing lead_id", session.id);
            break;
          }

          // Idempotency: re-running the same Stripe event must not double-flip
          // the lead. The partial-unique index on stripe_session_id is the
          // hard guarantee; this SELECT is the polite early-return.
          const { data: existingLead } = await supabase
            .from("catering_leads")
            .select("id, payment_status, stripe_session_id")
            .eq("id", leadId)
            .maybeSingle();
          if (!existingLead) {
            console.warn("[Stripe Webhook] catering lead not found:", leadId);
            break;
          }
          if (existingLead.payment_status === "paid") {
            console.log("[Stripe Webhook] catering already paid:", leadId);
            break;
          }

          await supabase
            .from("catering_leads")
            .update({
              payment_status: "paid",
              status: "won",
              stripe_session_id: session.id,
              paid_at: new Date().toISOString(),
            })
            .eq("id", leadId);

          await emitEvent(
            createEvent({
              event_type: "CateringQuotePaid",
              producer_track: "track_9_billing",
              aggregate_type: "catering_lead",
              aggregate_id: leadId,
              actor_id: null,
              role: "customer",
              payload: {
                stripe_session_id: session.id,
                amount_cents: session.amount_total ?? 0,
              },
            }),
            supabase
          );
          break;
        }

        // ── Pickup order (one-shot payment) ──────────────────────────
        if (session.mode === "payment" && session.metadata?.order_type === "pickup") {
          const userId = session.metadata.supabase_user_id;
          const pickupAt = session.metadata.pickup_at;
          const itemsRaw = session.metadata.line_items ?? "";

          if (!userId || !pickupAt) {
            console.warn("[Stripe Webhook] pickup checkout missing metadata", session.id);
            break;
          }

          // Idempotency: Stripe retries on transient failures. If we've
          // already processed this session, return early before INSERTing.
          // The unique index on payments.stripe_session_id is a safety net.
          const { data: existingPayment } = await supabase
            .from("payments")
            .select("id")
            .eq("stripe_session_id", session.id)
            .maybeSingle();
          if (existingPayment) {
            console.log("[Stripe Webhook] pickup already processed:", session.id);
            break;
          }

          // Decode "id:qty:price,id:qty:price" → structured items
          const lineItems = itemsRaw
            .split(",")
            .filter(Boolean)
            .map((part) => {
              const [productId, qty, priceCents] = part.split(":");
              return {
                product_id: productId,
                quantity: Number(qty),
                unit_price_cents: Number(priceCents),
              };
            });

          const totalCents = session.amount_total ?? 0;

          const { data: order, error: orderErr } = await supabase
            .from("orders")
            .insert({
              order_type: "pickup",
              user_id: userId,
              subscription_id: null,
              box_selection_id: null,
              delivery_date: pickupAt.slice(0, 10), // schema requires non-null DATE
              pickup_at: pickupAt,
              total_cents: totalCents,
              status: "pending",
              line_items: lineItems,
            })
            .select("id")
            .single();

          if (orderErr) {
            console.error("[Stripe Webhook] pickup order insert failed:", orderErr.message);
            break;
          }

          await supabase.from("payments").insert({
            user_id: userId,
            order_id: order.id,
            stripe_session_id: session.id,
            stripe_invoice_id: typeof session.invoice === "string" ? session.invoice : null,
            amount_cents: totalCents,
            status: "succeeded",
            paid_at: new Date().toISOString(),
          });

          await emitEvent(
            createEvent({
              event_type: "PickupOrderCreated",
              producer_track: "track_8_delivery",
              aggregate_type: "order",
              aggregate_id: order.id,
              actor_id: userId,
              role: "customer",
              payload: {
                order_id: order.id,
                pickup_at: pickupAt,
                total_cents: totalCents,
                stripe_session_id: session.id,
              },
            }),
            supabase
          );

          const { data: pickupProfile } = await supabase
            .from("profiles")
            .select("full_name")
            .eq("id", userId)
            .single();
          try {
            await notifyAdminsOfOrder(
              {
                orderId: order.id,
                type: "pickup",
                totalCents,
                customerName: pickupProfile?.full_name ?? null,
                when: pickupAt,
              },
              supabase
            );
          } catch (err) {
            console.error("[Stripe Webhook] notifyAdminsOfOrder (pickup) failed:", err);
          }
          break;
        }

        // ── Subscription checkout (existing behaviour) ───────────────
        if (session.mode === "subscription" && session.subscription) {
          const localSubscriptionId = session.metadata?.subscription_id;
          const stripeSubId = typeof session.subscription === "string"
            ? session.subscription
            : (session.subscription as Stripe.Subscription).id;
          const customerId = typeof session.customer === "string"
            ? session.customer
            : (session.customer as Stripe.Customer)?.id;

          if (localSubscriptionId) {
            // Link Stripe subscription to local subscription
            await supabase
              .from("subscriptions")
              .update({
                stripe_subscription_id: stripeSubId,
                status: "active",
              })
              .eq("id", localSubscriptionId);

            // Ensure customer ID is saved on profile
            if (customerId && session.metadata?.supabase_user_id) {
              await supabase
                .from("profiles")
                .update({ stripe_customer_id: customerId })
                .eq("id", session.metadata.supabase_user_id);
            }
          }

          await emitEvent(
            createEvent({
              event_type: "CheckoutCompleted",
              producer_track: "track_9_billing",
              aggregate_type: "subscription",
              aggregate_id: localSubscriptionId ?? stripeSubId,
              actor_id: session.metadata?.supabase_user_id ?? null,
              role: "customer",
              payload: {
                stripe_session_id: session.id,
                stripe_subscription_id: stripeSubId,
                subscription_id: localSubscriptionId,
              },
            }),
            supabase
          );
        }
        break;
      }

      case "customer.subscription.created": {
        const subscription = event.data.object as Stripe.Subscription;
        const localSubId = subscription.metadata?.subscription_id;

        // Try matching by metadata first (from checkout), then by stripe_subscription_id
        if (localSubId) {
          await supabase
            .from("subscriptions")
            .update({
              stripe_subscription_id: subscription.id,
              status: "active",
            })
            .eq("id", localSubId);
        } else {
          await supabase
            .from("subscriptions")
            .update({ status: "active" })
            .eq("stripe_subscription_id", subscription.id);
        }

        await emitEvent(
          createEvent({
            event_type: "SubscriptionCreated",
            producer_track: "track_9_billing",
            aggregate_type: "subscription",
            aggregate_id: localSubId ?? subscription.id,
            actor_id: subscription.metadata?.supabase_user_id ?? null,
            role: null,
            payload: {
              stripe_subscription_id: subscription.id,
              status: subscription.status,
            },
          }),
          supabase
        );
        break;
      }

      case "invoice.paid": {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const invoice = event.data.object as any;
        const stripeSubId: string | undefined = typeof invoice.subscription === "string"
          ? invoice.subscription
          : invoice.subscription?.id;

        if (!stripeSubId) break;

        // Find the local subscription this invoice belongs to.
        const { data: localSub } = await supabase
          .from("subscriptions")
          .select("id, user_id, plan_size, cadence, next_delivery_date")
          .eq("stripe_subscription_id", stripeSubId)
          .maybeSingle();

        if (!localSub) {
          console.warn("[Stripe Webhook] invoice.paid: no local subscription for", stripeSubId);
          break;
        }

        const billingReason: string = invoice.billing_reason ?? "";
        const isRecurringCycle = billingReason === "subscription_cycle";

        if (isRecurringCycle) {
          // ── Roll over: create the next box + order + payment ───────────
          // The first cycle (subscription_create) is handled by the
          // commitBox flow on the user's first /box visit. Subsequent
          // charges fire here, with no user interaction expected.

          // Idempotency: skip if we've already processed this invoice.
          // Without this, a Stripe retry creates duplicate orders + boxes.
          const { data: existingCyclePayment } = await supabase
            .from("payments")
            .select("id")
            .eq("stripe_invoice_id", invoice.id)
            .maybeSingle();
          if (existingCyclePayment) {
            console.log("[Stripe Webhook] cycle already processed:", invoice.id);
            break;
          }

          const nextDeliveryDate = localSub.next_delivery_date;
          if (!nextDeliveryDate) {
            console.warn("[Stripe Webhook] subscription has no next_delivery_date; skipping rollover");
            break;
          }

          // Find the latest published menu_window so we can scaffold a box.
          const { data: menuWindow } = await supabase
            .from("menu_windows")
            .select("id")
            .eq("status", "published")
            .order("start_date", { ascending: false })
            .limit(1)
            .maybeSingle();

          // Auto-fill: copy slots + salsa preferences from the user's most
          // recent committed box, if there is one. (A future improvement:
          // use user_preferences.) salsa_selections carries forward the
          // same way empanada slots do, so a subscriber who picked salsas
          // on signup keeps getting them each cycle without re-visiting /box.
          const { data: prevBox } = await supabase
            .from("box_selections")
            .select("id, salsa_selections")
            .eq("user_id", localSub.user_id)
            .eq("is_committed", true)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();

          const { data: prevSlots } = prevBox
            ? await supabase
                .from("box_slots")
                .select("slot_index, product_id")
                .eq("box_selection_id", prevBox.id)
            : { data: null };

          // Create the new box selection. Carry forward salsa picks from
          // the previous box so they ride into this cycle's order below.
          const carriedSalsas = (prevBox as { salsa_selections?: { productId: string; quantity: number }[] } | null)?.salsa_selections ?? [];
          const { data: newBox, error: boxErr } = menuWindow
            ? await supabase
                .from("box_selections")
                .insert({
                  user_id: localSub.user_id,
                  menu_window_id: menuWindow.id,
                  subscription_id: localSub.id,
                  is_complete: !!prevSlots?.length,
                  is_committed: !!prevSlots?.length,
                  salsa_selections: carriedSalsas,
                })
                .select("id")
                .single()
            : { data: null, error: null };

          if (boxErr) {
            console.error("[Stripe Webhook] box_selection insert failed:", boxErr.message);
          }

          // Replay slots into the new box
          if (newBox && prevSlots && prevSlots.length > 0) {
            await supabase.from("box_slots").insert(
              prevSlots.map((s) => ({
                box_selection_id: newBox.id,
                slot_index: s.slot_index,
                product_id: s.product_id,
                is_auto_filled: true,
              }))
            );
          }

          // Pricing — same map as commitBox / plan page. Defensive default.
          const planPrice: Record<number, number> = { 12: 3599, 24: 5999, 36: 7999 };
          const totalCents = planPrice[localSub.plan_size] ?? invoice.amount_paid ?? 0;

          // Re-expand carried salsa picks into $0 line items for this
          // cycle's order. Missing products (deleted/renamed) are skipped
          // silently — the kitchen sees the rest. line_items mirrors the
          // shape produced by commitBox on the user's first /box visit.
          let cycleSalsaLineItems: { product_id: string; name: string; quantity: number; unit_price_cents: number; is_complimentary: true }[] = [];
          if (carriedSalsas.length > 0) {
            const salsaIds = carriedSalsas.map((s) => s.productId);
            const { data: salsaProducts } = await supabase
              .from("products")
              .select("id, name")
              .in("id", salsaIds);
            const byId = new Map((salsaProducts ?? []).map((p) => [p.id, p]));
            for (const pick of carriedSalsas) {
              const product = byId.get(pick.productId);
              if (!product) continue;
              cycleSalsaLineItems.push({
                product_id: product.id,
                name: product.name,
                quantity: pick.quantity,
                unit_price_cents: 0,
                is_complimentary: true,
              });
            }
          }

          // Create the order for this cycle
          const { data: newOrder, error: orderErr } = await supabase
            .from("orders")
            .insert({
              subscription_id: localSub.id,
              user_id: localSub.user_id,
              box_selection_id: newBox?.id ?? null,
              delivery_date: nextDeliveryDate,
              total_cents: totalCents,
              status: "pending",
              line_items: cycleSalsaLineItems,
            })
            .select("id")
            .single();

          if (orderErr) {
            console.error("[Stripe Webhook] order insert failed:", orderErr.message);
          }

          // Payment record — already paid by Stripe at this point
          if (newOrder) {
            await supabase.from("payments").insert({
              user_id: localSub.user_id,
              order_id: newOrder.id,
              subscription_id: localSub.id,
              stripe_invoice_id: invoice.id,
              amount_cents: invoice.amount_paid ?? totalCents,
              status: "succeeded",
              paid_at: new Date().toISOString(),
            });

            const { data: cycleProfile } = await supabase
              .from("profiles")
              .select("full_name")
              .eq("id", localSub.user_id)
              .single();
            try {
              await notifyAdminsOfOrder(
                {
                  orderId: newOrder.id,
                  type: "subscription_cycle",
                  totalCents,
                  customerName: cycleProfile?.full_name ?? null,
                  when: nextDeliveryDate,
                },
                supabase
              );
            } catch (err) {
              console.error("[Stripe Webhook] notifyAdminsOfOrder (cycle) failed:", err);
            }
          }

          // Advance next_delivery_date for the cycle after this one
          const cadenceDays: Record<string, number> = { weekly: 7, biweekly: 14, monthly: 28 };
          const days = cadenceDays[localSub.cadence] ?? 7;
          const advanced = new Date(`${nextDeliveryDate}T00:00:00Z`);
          advanced.setUTCDate(advanced.getUTCDate() + days);
          await supabase
            .from("subscriptions")
            .update({ next_delivery_date: advanced.toISOString().slice(0, 10) })
            .eq("id", localSub.id);
        } else {
          // First invoice (subscription_create) — the box+order were created
          // by commitBox. Just mark the matching pending payment as paid.
          await supabase
            .from("payments")
            .update({
              status: "succeeded",
              stripe_invoice_id: invoice.id,
              paid_at: new Date().toISOString(),
            })
            .eq("subscription_id", localSub.id)
            .eq("status", "pending");
        }

        await emitEvent(
          createEvent({
            event_type: "InvoicePaid",
            producer_track: "track_9_billing",
            aggregate_type: "subscription",
            aggregate_id: localSub.id,
            actor_id: null,
            role: null,
            payload: {
              stripe_invoice_id: invoice.id,
              amount_cents: invoice.amount_paid,
              subscription_id: localSub.id,
              billing_reason: billingReason,
            },
          }),
          supabase
        );
        break;
      }

      case "invoice.payment_failed": {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const failedInvoice = event.data.object as any;
        const failedInvoiceId = failedInvoice.id as string;

        await supabase
          .from("payments")
          .update({
            status: "failed",
            failed_at: new Date().toISOString(),
          })
          .eq("stripe_invoice_id", failedInvoiceId);

        await emitEvent(
          createEvent({
            event_type: "PaymentFailed",
            producer_track: "track_9_billing",
            aggregate_type: "payment",
            aggregate_id: failedInvoiceId,
            actor_id: null,
            role: null,
            payload: {
              stripe_invoice_id: failedInvoiceId,
              attempt_count: (failedInvoice.attempt_count as number) ?? 0,
            },
          }),
          supabase
        );
        break;
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        const statusMap: Record<string, string> = {
          active: "active",
          past_due: "active",
          canceled: "cancelled",
          unpaid: "paused",
          paused: "paused",
        };

        const mappedStatus = statusMap[subscription.status] ?? "active";

        await supabase
          .from("subscriptions")
          .update({
            status: mappedStatus,
            updated_at: new Date().toISOString(),
          })
          .eq("stripe_subscription_id", subscription.id);

        await emitEvent(
          createEvent({
            event_type: "SubscriptionStatusChanged",
            producer_track: "track_9_billing",
            aggregate_type: "subscription",
            aggregate_id: subscription.id,
            actor_id: null,
            role: null,
            payload: {
              stripe_subscription_id: subscription.id,
              new_status: mappedStatus,
              stripe_status: subscription.status,
            },
          }),
          supabase
        );
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;

        await supabase
          .from("subscriptions")
          .update({
            status: "cancelled",
            cancelled_at: new Date().toISOString(),
          })
          .eq("stripe_subscription_id", subscription.id);

        await emitEvent(
          createEvent({
            event_type: "SubscriptionStatusChanged",
            producer_track: "track_9_billing",
            aggregate_type: "subscription",
            aggregate_id: subscription.id,
            actor_id: null,
            role: null,
            payload: {
              stripe_subscription_id: subscription.id,
              new_status: "cancelled",
            },
          }),
          supabase
        );
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("[Stripe Webhook] Processing error:", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
