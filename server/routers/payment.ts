/**
 * MOPED — Payment Router
 * Handles Stripe checkout sessions, order history, and subscription management.
 */
import Stripe from "stripe";
import { z } from "zod/v4";
import { eq, desc } from "drizzle-orm";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { orders, subscriptions } from "../../drizzle/schema";
import { findItem, findProduct, findPlan, PRODUCTS, PLANS } from "../products";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-02-25.clover",
});

export const paymentRouter = router({
  // ─── List all available products and plans ──────────────────────────────────
  catalog: publicProcedure.query(() => ({
    products: PRODUCTS,
    plans: PLANS,
  })),

  // ─── Create a Stripe Checkout Session ───────────────────────────────────────
  createCheckoutSession: protectedProcedure
    .input(
      z.object({
        itemKey: z.string(),
        origin: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const item = findItem(input.itemKey);
      if (!item) throw new Error(`Product or plan not found: ${input.itemKey}`);

      const db = await getDb();
      const user = ctx.user;

      const commonParams = {
        customer_email: user.email ?? undefined,
        client_reference_id: user.id.toString(),
        allow_promotion_codes: true,
        metadata: {
          user_id: user.id.toString(),
          customer_email: user.email ?? "",
          customer_name: user.name ?? "",
          item_key: item.key,
        },
        success_url: `${input.origin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${input.origin}/pricing`,
      };

      let session: Stripe.Checkout.Session;

      if (item.type === "one_time") {
        // One-time product purchase
        session = await stripe.checkout.sessions.create({
          ...commonParams,
          mode: "payment",
          line_items: [
            {
              price_data: {
                currency: item.currency,
                unit_amount: item.amountCents,
                product_data: {
                  name: item.name,
                  description: item.description,
                },
              },
              quantity: 1,
            },
          ],
        });

        // Create a pending order record
        if (db) {
          await db.insert(orders).values({
            userId: user.id,
            stripeSessionId: session.id,
            productKey: item.key,
            productName: item.name,
            amountCents: item.amountCents,
            currency: item.currency,
            status: "pending",
            customerEmail: user.email ?? undefined,
            customerName: user.name ?? undefined,
          });
        }
      } else {
        // Subscription
        const plan = findPlan(input.itemKey)!;
        session = await stripe.checkout.sessions.create({
          ...commonParams,
          mode: "subscription",
          line_items: [
            {
              price_data: {
                currency: plan.currency,
                unit_amount: plan.amountCents,
                recurring: { interval: plan.interval },
                product_data: {
                  name: plan.name,
                  description: plan.description,
                },
              },
              quantity: 1,
            },
          ],
        });

        // Create a pending subscription record
        if (db) {
          await db.insert(subscriptions).values({
            userId: user.id,
            stripeSessionId: session.id,
            planKey: plan.key,
            planName: plan.name,
            status: "incomplete",
            customerEmail: user.email ?? undefined,
          } as any);
        }
      }

      return { url: session.url! };
    }),

  // ─── Get session details (success page) ─────────────────────────────────────
  getSession: protectedProcedure
    .input(z.object({ sessionId: z.string() }))
    .query(async ({ input }) => {
      const session = await stripe.checkout.sessions.retrieve(input.sessionId, {
        expand: ["line_items"],
      });
      return {
        status: session.status,
        customerEmail: session.customer_email,
        amountTotal: session.amount_total,
        currency: session.currency,
        lineItems: session.line_items?.data ?? [],
      };
    }),

  // ─── My orders ──────────────────────────────────────────────────────────────
  myOrders: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];
    return db
      .select()
      .from(orders)
      .where(eq(orders.userId, ctx.user.id))
      .orderBy(desc(orders.createdAt));
  }),

  // ─── My subscriptions ────────────────────────────────────────────────────────
  mySubscriptions: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];
    return db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, ctx.user.id))
      .orderBy(desc(subscriptions.createdAt));
  }),

  // ─── Cancel subscription ─────────────────────────────────────────────────────
  cancelSubscription: protectedProcedure
    .input(z.object({ subscriptionId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      // Verify ownership
      const [sub] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.stripeSubscriptionId, input.subscriptionId));

      if (!sub || sub.userId !== ctx.user.id) {
        throw new Error("Subscription not found or unauthorized");
      }

      // Cancel at period end via Stripe
      await stripe.subscriptions.update(input.subscriptionId, {
        cancel_at_period_end: true,
      });

      // Update local record
      await db
        .update(subscriptions)
        .set({ cancelAtPeriodEnd: true })
        .where(eq(subscriptions.stripeSubscriptionId, input.subscriptionId));

      return { success: true };
    }),

  // ─── All orders (admin) ──────────────────────────────────────────────────────
  allOrders: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user.role !== "admin") throw new Error("Forbidden");
    const db = await getDb();
    if (!db) return [];
    return db.select().from(orders).orderBy(desc(orders.createdAt));
  }),

  // ─── All subscriptions (admin) ───────────────────────────────────────────────
  allSubscriptions: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user.role !== "admin") throw new Error("Forbidden");
    const db = await getDb();
    if (!db) return [];
    return db.select().from(subscriptions).orderBy(desc(subscriptions.createdAt));
  }),
});
