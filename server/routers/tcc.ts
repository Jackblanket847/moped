import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { distanceTracker, tccApplications } from "../../drizzle/schema";
import { notifyOwner } from "../_core/notification";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import { getDb } from "../db";

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function ensureDistanceTrackerExists() {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

  const rows = await db.select().from(distanceTracker).limit(1);
  if (rows.length === 0) {
    await db.insert(distanceTracker).values({
      milesTraveled: 0,
      totalMiles: 54,
      label: "Selma to Montgomery",
      description:
        "Tracking our community's collective journey — inspired by the historic 54-mile march from Selma to Montgomery, Alabama, a testament to how far a people can travel on faith and solidarity.",
      lastUpdatedBy: "system",
    });
    const fresh = await db.select().from(distanceTracker).limit(1);
    return fresh[0]!;
  }
  return rows[0]!;
}

// ─── Router ───────────────────────────────────────────────────────────────────

export const tccRouter = router({
  // ── Applications ────────────────────────────────────────────────────────────

  /** Submit a new TCC community application (public) */
  submitApplication: publicProcedure
    .input(
      z.object({
        firstName: z.string().min(1).max(255),
        lastName: z.string().min(1).max(255),
        email: z.string().email().max(320),
        phone: z.string().max(30).optional(),
        streetAddress: z.string().max(500).optional(),
        city: z.string().max(255).optional(),
        state: z.string().max(100).optional(),
        zipCode: z.string().max(20).optional(),
        householdSize: z.number().int().min(1).max(20).optional(),
        monthlyIncome: z.string().max(50).optional(),
        currentHousingSituation: z
          .enum(["renting", "unhoused", "transitional", "staying_with_family", "other"])
          .optional(),
        employmentStatus: z
          .enum(["employed", "self_employed", "unemployed", "student", "retired", "other"])
          .optional(),
        communityTies: z.string().max(2000).optional(),
        needStatement: z.string().max(2000).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      await db.insert(tccApplications).values({
        ...input,
        status: "pending",
      });

      // Notify the site owner
      await notifyOwner({
        title: `New TCC Application — ${input.firstName} ${input.lastName}`,
        content: `A new Transitional Community Connection application was submitted by ${input.firstName} ${input.lastName} (${input.email}). Housing situation: ${input.currentHousingSituation ?? "not specified"}. Household size: ${input.householdSize ?? "not specified"}.`,
      });

      return { success: true };
    }),

  /** List all TCC applications (admin only) */
  listApplications: protectedProcedure
    .input(
      z.object({
        status: z.enum(["pending", "reviewing", "approved", "declined", "all"]).default("all"),
        limit: z.number().int().min(1).max(100).default(50),
        offset: z.number().int().min(0).default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
      }
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const rows =
        input.status === "all"
          ? await db
              .select()
              .from(tccApplications)
              .orderBy(tccApplications.createdAt)
              .limit(input.limit)
              .offset(input.offset)
          : await db
              .select()
              .from(tccApplications)
              .where(eq(tccApplications.status, input.status))
              .orderBy(tccApplications.createdAt)
              .limit(input.limit)
              .offset(input.offset);

      return rows;
    }),

  /** Update application status (admin only) */
  updateApplicationStatus: protectedProcedure
    .input(
      z.object({
        id: z.number().int(),
        status: z.enum(["pending", "reviewing", "approved", "declined"]),
        adminNotes: z.string().max(2000).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
      }
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      await db
        .update(tccApplications)
        .set({
          status: input.status,
          adminNotes: input.adminNotes,
          reviewedBy: ctx.user.id,
          reviewedAt: new Date(),
        })
        .where(eq(tccApplications.id, input.id));

      return { success: true };
    }),

  // ── Distance Tracker ─────────────────────────────────────────────────────────

  /** Get the current distance tracker state (public) */
  getDistance: publicProcedure.query(async () => {
    const tracker = await ensureDistanceTrackerExists();
    return tracker;
  }),

  /** Increment miles traveled (admin only) */
  incrementDistance: protectedProcedure
    .input(
      z.object({
        miles: z.number().int().min(1).max(54),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
      }
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const tracker = await ensureDistanceTrackerExists();
      const newMiles = Math.min(tracker.milesTraveled + input.miles, tracker.totalMiles);

      await db
        .update(distanceTracker)
        .set({
          milesTraveled: newMiles,
          lastUpdatedBy: ctx.user.name ?? ctx.user.email ?? "admin",
        })
        .where(eq(distanceTracker.id, tracker.id));

      return { milesTraveled: newMiles, totalMiles: tracker.totalMiles };
    }),

  /** Set miles to a specific value (admin only) */
  setDistance: protectedProcedure
    .input(
      z.object({
        miles: z.number().int().min(0).max(54),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
      }
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const tracker = await ensureDistanceTrackerExists();

      await db
        .update(distanceTracker)
        .set({
          milesTraveled: input.miles,
          lastUpdatedBy: ctx.user.name ?? ctx.user.email ?? "admin",
        })
        .where(eq(distanceTracker.id, tracker.id));

      return { milesTraveled: input.miles, totalMiles: tracker.totalMiles };
    }),

  /** Reset distance to 0 (admin only) */
  resetDistance: protectedProcedure.mutation(async ({ ctx }) => {
    if (ctx.user.role !== "admin") {
      throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
    }
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

    const tracker = await ensureDistanceTrackerExists();

    await db
      .update(distanceTracker)
      .set({ milesTraveled: 0, lastUpdatedBy: ctx.user.name ?? "admin" })
      .where(eq(distanceTracker.id, tracker.id));

    return { success: true };
  }),
});
