import { NextResponse, type NextRequest } from "next/server";
import { getStripeServer } from "@/lib/stripe/server";
import { createServiceClient } from "@/lib/supabase/server";
import { createEvent, emitEvent } from "@/lib/events/emit";
import type Stripe from "stripe";

export async function POST(request: NextRequest) {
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
        const subscriptionId: string | undefined = typeof invoice.subscription === "string"
          ? invoice.subscription
          : invoice.subscription?.id;

        if (subscriptionId) {
          // Update payment record
          await supabase
            .from("payments")
            .update({
              status: "succeeded",
              stripe_invoice_id: invoice.id,
              paid_at: new Date().toISOString(),
            })
            .eq("stripe_invoice_id", invoice.id);

          await emitEvent(
            createEvent({
              event_type: "InvoicePaid",
              producer_track: "track_9_billing",
              aggregate_type: "payment",
              aggregate_id: invoice.id,
              actor_id: null,
              role: null,
              payload: {
                stripe_invoice_id: invoice.id,
                amount_cents: invoice.amount_paid,
                subscription_id: subscriptionId,
              },
            }),
            supabase
          );
        }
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
