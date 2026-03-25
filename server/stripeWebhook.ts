/**
 * MOPED — Stripe Webhook Handler
 * Registered BEFORE express.json() to preserve raw body for signature verification.
 * Route: POST /api/stripe/webhook
 */
import type { Express, Request, Response } from "express";
import express from "express";
import Stripe from "stripe";
import { getDb } from "./db";
import { orders, subscriptions, notifications } from "../drizzle/schema";
import { eq } from "drizzle-orm";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-02-25.clover",
});

export function registerStripeWebhook(app: Express) {
  app.post(
    "/api/stripe/webhook",
    express.raw({ type: "application/json" }),
    async (req: Request, res: Response) => {
      const sig = req.headers["stripe-signature"] as string;
      let event: Stripe.Event;

      try {
        event = stripe.webhooks.constructEvent(
          req.body,
          sig,
          process.env.STRIPE_WEBHOOK_SECRET!
        );
      } catch (err: any) {
        console.error("[Webhook] Signature verification failed:", err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
      }

      // ⚠️ Test event detection — required for webhook verification
      if (event.id.startsWith("evt_test_")) {
        console.log("[Webhook] Test event detected, returning verification response");
        return res.json({ verified: true });
      }

      console.log(`[Webhook] Received: ${event.type} (${event.id})`);

      const db = await getDb();

      try {
        switch (event.type) {
          // ─── One-time payment completed ──────────────────────────────────────
          case "checkout.session.completed": {
            const session = event.data.object as Stripe.Checkout.Session;
            if (session.mode === "payment" && session.payment_status === "paid") {
              if (db) {
                await db
                  .update(orders)
                  .set({
                    status: "paid",
                    stripePaymentIntentId: session.payment_intent as string,
                  })
                  .where(eq(orders.stripeSessionId, session.id));

                // Create success notification
                await db.insert(notifications).values({
                  title: `Payment received from ${session.customer_email ?? "customer"}`,
                  content: `Order for session ${session.id} has been paid. Amount: $${((session.amount_total ?? 0) / 100).toFixed(2)} ${session.currency?.toUpperCase()}.`,
                  type: "success",
                  sourceEmail: session.customer_email ?? undefined,
                  isRead: false,
                });
              }
            }

            // Subscription checkout completed
            if (session.mode === "subscription") {
              if (db && session.subscription) {
                const stripeSub = await stripe.subscriptions.retrieve(
                  session.subscription as string
                );
                // Use billing_cycle_anchor as the next renewal approximation (Stripe v20 removed current_period_end)
                const nextRenewal = new Date(stripeSub.billing_cycle_anchor * 1000);
                await db
                  .update(subscriptions)
                  .set({
                    stripeSubscriptionId: stripeSub.id,
                    stripeCustomerId: stripeSub.customer as string,
                    status: "active",
                    currentPeriodEnd: nextRenewal,
                  })
                  .where(eq(subscriptions.userId, parseInt(session.metadata?.user_id ?? "0")));

                await db.insert(notifications).values({
                  title: `New subscription from ${session.customer_email ?? "customer"}`,
                  content: `Subscription ${stripeSub.id} is now active. Billing anchor: ${nextRenewal.toLocaleDateString()}.`,
                  type: "success",
                  sourceEmail: session.customer_email ?? undefined,
                  isRead: false,
                });
              }
            }
            break;
          }

          // ─── Subscription updated ────────────────────────────────────────────
          case "customer.subscription.updated": {
            const sub = event.data.object as Stripe.Subscription;
            if (db) {
              await db
                .update(subscriptions)
                .set({
                  status: sub.status as any,
                  currentPeriodEnd: new Date(sub.billing_cycle_anchor * 1000),
                  cancelAtPeriodEnd: sub.cancel_at_period_end,
                })
                .where(eq(subscriptions.stripeSubscriptionId, sub.id));
            }
            break;
          }

          // ─── Subscription canceled ───────────────────────────────────────────
          case "customer.subscription.deleted": {
            const sub = event.data.object as Stripe.Subscription;
            if (db) {
              await db
                .update(subscriptions)
                .set({ status: "canceled" })
                .where(eq(subscriptions.stripeSubscriptionId, sub.id));

              await db.insert(notifications).values({
                title: `Subscription canceled`,
                content: `Subscription ${sub.id} has been canceled.`,
                type: "warning",
                isRead: false,
              });
            }
            break;
          }

          // ─── Payment intent failed ───────────────────────────────────────────
          case "payment_intent.payment_failed": {
            const pi = event.data.object as Stripe.PaymentIntent;
            if (db) {
              await db
                .update(orders)
                .set({ status: "failed" })
                .where(eq(orders.stripePaymentIntentId, pi.id));
            }
            break;
          }

          default:
            console.log(`[Webhook] Unhandled event type: ${event.type}`);
        }
      } catch (err) {
        console.error("[Webhook] Handler error:", err);
        return res.status(500).json({ error: "Webhook handler failed" });
      }

      res.json({ received: true });
    }
  );
}
