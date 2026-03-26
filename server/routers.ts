import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { paymentRouter } from "./routers/payment";
import { tccRouter } from "./routers/tcc";
import { getDb } from "./db";
import { notifyOwner } from "./_core/notification";
import { storagePut, storageGet } from "./storage";
import {
  portfolioCompanies,
  teamMembers,
  newsArticles,
  notifications,
  mediaFiles,
  contactSubmissions,
} from "../drizzle/schema";
import { eq, desc, asc } from "drizzle-orm";
import { z } from "zod/v4";
import { nanoid } from "nanoid";

// ─── Auth Router ─────────────────────────────────────────────────────────────

const authRouter = router({
  me: publicProcedure.query((opts) => opts.ctx.user),
  logout: publicProcedure.mutation(({ ctx }) => {
    const cookieOptions = getSessionCookieOptions(ctx.req);
    ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
    return { success: true } as const;
  }),
});

// ─── Portfolio Router ─────────────────────────────────────────────────────────

const portfolioRouter = router({
  list: publicProcedure
    .input(z.object({ sector: z.string().optional() }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];
      const rows = await db
        .select()
        .from(portfolioCompanies)
        .orderBy(asc(portfolioCompanies.sortOrder), asc(portfolioCompanies.id));
      if (input?.sector && input.sector !== "All") {
        return rows.filter((r) => r.sector === input.sector);
      }
      return rows;
    }),

  create: adminProcedure
    .input(
      z.object({
        name: z.string().min(1),
        sector: z.string().min(1),
        description: z.string().min(1),
        founded: z.string().optional(),
        hq: z.string().optional(),
        highlight: z.string().optional(),
        featured: z.boolean().optional(),
        logoUrl: z.string().optional(),
        websiteUrl: z.string().optional(),
        sortOrder: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      await db.insert(portfolioCompanies).values({
        ...input,
        featured: input.featured ?? false,
        sortOrder: input.sortOrder ?? 0,
      });
      return { success: true };
    }),

  update: adminProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        sector: z.string().optional(),
        description: z.string().optional(),
        founded: z.string().optional(),
        hq: z.string().optional(),
        highlight: z.string().optional(),
        featured: z.boolean().optional(),
        logoUrl: z.string().optional(),
        websiteUrl: z.string().optional(),
        sortOrder: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      const { id, ...rest } = input;
      await db.update(portfolioCompanies).set(rest).where(eq(portfolioCompanies.id, id));
      return { success: true };
    }),

  delete: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      await db.delete(portfolioCompanies).where(eq(portfolioCompanies.id, input.id));
      return { success: true };
    }),
});

// ─── Team Router ──────────────────────────────────────────────────────────────

const teamRouter = router({
  list: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    return db
      .select()
      .from(teamMembers)
      .orderBy(asc(teamMembers.sortOrder), asc(teamMembers.id));
  }),

  create: adminProcedure
    .input(
      z.object({
        name: z.string().min(1),
        title: z.string().min(1),
        bio: z.string().optional(),
        imageUrl: z.string().optional(),
        linkedinUrl: z.string().optional(),
        twitterUrl: z.string().optional(),
        sortOrder: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      await db.insert(teamMembers).values({ ...input, sortOrder: input.sortOrder ?? 0 });
      return { success: true };
    }),

  update: adminProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        title: z.string().optional(),
        bio: z.string().optional(),
        imageUrl: z.string().optional(),
        linkedinUrl: z.string().optional(),
        twitterUrl: z.string().optional(),
        sortOrder: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      const { id, ...rest } = input;
      await db.update(teamMembers).set(rest).where(eq(teamMembers.id, id));
      return { success: true };
    }),

  delete: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      await db.delete(teamMembers).where(eq(teamMembers.id, input.id));
      return { success: true };
    }),
});

// ─── News Router ──────────────────────────────────────────────────────────────

const newsRouter = router({
  list: publicProcedure
    .input(z.object({ limit: z.number().optional() }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];
      const query = db
        .select()
        .from(newsArticles)
        .orderBy(desc(newsArticles.publishedAt));
      if (input?.limit) {
        return (await query).slice(0, input.limit);
      }
      return query;
    }),

  create: adminProcedure
    .input(
      z.object({
        title: z.string().min(1),
        excerpt: z.string().optional(),
        content: z.string().optional(),
        category: z.string().optional(),
        imageUrl: z.string().optional(),
        featured: z.boolean().optional(),
        publishedAt: z.date().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      await db.insert(newsArticles).values({
        ...input,
        featured: input.featured ?? false,
        publishedAt: input.publishedAt ?? new Date(),
      });
      return { success: true };
    }),

  delete: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      await db.delete(newsArticles).where(eq(newsArticles.id, input.id));
      return { success: true };
    }),
});

// ─── Notifications Router ─────────────────────────────────────────────────────

const notificationsRouter = router({
  list: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    return db
      .select()
      .from(notifications)
      .orderBy(desc(notifications.createdAt));
  }),

  unreadCount: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) return 0;
    const rows = await db
      .select()
      .from(notifications)
      .where(eq(notifications.isRead, false));
    return rows.length;
  }),

  markRead: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      await db
        .update(notifications)
        .set({ isRead: true })
        .where(eq(notifications.id, input.id));
      return { success: true };
    }),

  markAllRead: adminProcedure.mutation(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database unavailable");
    await db.update(notifications).set({ isRead: true });
    return { success: true };
  }),

  delete: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      await db.delete(notifications).where(eq(notifications.id, input.id));
      return { success: true };
    }),
});

// ─── File Storage Router ──────────────────────────────────────────────────────

const storageRouter = router({
  list: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    return db
      .select()
      .from(mediaFiles)
      .orderBy(desc(mediaFiles.createdAt));
  }),

  getUrl: publicProcedure
    .input(z.object({ key: z.string() }))
    .query(async ({ input }) => {
      const result = await storageGet(input.key);
      return result;
    }),

  upload: protectedProcedure
    .input(
      z.object({
        filename: z.string(),
        mimeType: z.string(),
        size: z.number(),
        dataBase64: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      const ext = input.filename.split(".").pop() ?? "bin";
      const key = `uploads/${nanoid(12)}.${ext}`;
      const buffer = Buffer.from(input.dataBase64, "base64");
      const { url } = await storagePut(key, buffer, input.mimeType);

      await db.insert(mediaFiles).values({
        filename: key.split("/").pop()!,
        originalName: input.filename,
        mimeType: input.mimeType,
        size: input.size,
        storageKey: key,
        url,
        uploadedBy: ctx.user.id,
      });

      return { key, url };
    }),

  delete: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      await db.delete(mediaFiles).where(eq(mediaFiles.id, input.id));
      return { success: true };
    }),
});

// ─── Contact Router ───────────────────────────────────────────────────────────

const contactRouter = router({
  submit: publicProcedure
    .input(
      z.object({
        name: z.string().min(1, "Name is required"),
        email: z.string().email("Invalid email address"),
        company: z.string().optional(),
        subject: z.string().optional(),
        message: z.string().min(10, "Message must be at least 10 characters"),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      // Persist the contact submission
      await db.insert(contactSubmissions).values(input);

      // Create an in-app notification
      await db.insert(notifications).values({
        title: `New Contact: ${input.name}`,
        content: `From: ${input.email}${input.company ? ` (${input.company})` : ""}\n\nSubject: ${input.subject ?? "General Inquiry"}\n\n${input.message}`,
        type: "info",
        sourceEmail: input.email,
        sourceName: input.name,
        isRead: false,
      });

      // Also send an owner push notification
      await notifyOwner({
        title: `New contact from ${input.name}`,
        content: `${input.email} sent a message: "${input.message.slice(0, 200)}${input.message.length > 200 ? "…" : ""}"`,
      }).catch(() => {/* non-blocking */});

      return { success: true };
    }),

  list: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];
    return db
      .select()
      .from(contactSubmissions)
      .orderBy(desc(contactSubmissions.createdAt));
  }),
});

// ─── Seed Router (admin only) ─────────────────────────────────────────────────

const seedRouter = router({
  run: adminProcedure.mutation(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database unavailable");

    // Seed portfolio companies
    const existingPortfolio = await db.select().from(portfolioCompanies);
    if (existingPortfolio.length === 0) {
      await db.insert(portfolioCompanies).values([
        { name: "MOPED.app", sector: "Technology", description: "Moped's flagship mobility platform offering lightweight (50cc / electric) and X-Pro (125cc–150cc) motorized vehicles — a light weight off your shoulders for communities that need accessible, affordable transportation.", founded: "2022", hq: "United States", highlight: "Flagship Platform", featured: true, sortOrder: 1 },
        { name: "TCC Rental Pipeline", sector: "Sustainable Industries", description: "Transitional Community Connection (TCC) is Moped's service-line delivering Rental Pipeline Services — bridging gaps and bearing tiding shares gladding amongst those in need of resource and access.", founded: "2020", hq: "United States", highlight: "Core Service Line", featured: true, sortOrder: 2 },
        { name: "Meridian Properties", sector: "Real Estate", description: "Premium commercial and mixed-use real estate development focused on community-centered growth, spanning major metropolitan markets with a mission to create lasting value.", founded: "2015", hq: "New York, NY", highlight: "Majority Stake", featured: false, sortOrder: 3 },
        { name: "Verdant Systems", sector: "Technology", description: "Enterprise technology infrastructure powering intelligent compliance automation and knowledge-sharing platforms for organizations across North America and Europe.", founded: "2018", hq: "San Francisco, CA", highlight: "Series C Lead", featured: false, sortOrder: 4 },
        { name: "Solara Sustainable", sector: "Sustainable Industries", description: "Utility-scale solar and clean energy projects delivering sustainable power to communities — aligned with Moped's commitment to responsible, transformative industry stewardship.", founded: "2019", hq: "Austin, TX", highlight: "Founding Partner", featured: true, sortOrder: 5 },
        { name: "Clearwater Community Fund", sector: "Real Estate", description: "Affordable housing development and community investment operating across 8 US states — stewarding fair access to housing for those in greatest need.", founded: "2013", hq: "Denver, CO", highlight: "Full Acquisition", featured: false, sortOrder: 6 },
        { name: "NovaBuild Compliance Tech", sector: "Technology", description: "Construction technology platform digitizing compliance, project management, and procurement — growing knowledge of understanding of compliances since creating wisdom shared inside harmony.", founded: "2020", hq: "Toronto, CA", highlight: "Series B Lead", featured: false, sortOrder: 7 },
        { name: "Apex Community Health", sector: "Sustainable Industries", description: "Integrated community health network operating clinics and a digital health platform serving underserved communities — bearing stewardship as fair tiding shares gladding amongst those that are poor in resource.", founded: "2016", hq: "Chicago, IL", highlight: "Controlling Interest", featured: false, sortOrder: 8 },
      ]);
    }

    // Seed team members
    const existingTeam = await db.select().from(teamMembers);
    if (existingTeam.length === 0) {
      await db.insert(teamMembers).values([
        { name: "Alexander Voss", title: "Founder & Chairman", bio: "Alexander founded Moped in 2012 after two decades in global private equity. He holds an MBA from Wharton and serves on the boards of six portfolio companies.", imageUrl: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=600&q=80", sortOrder: 1 },
        { name: "Priya Mehta", title: "Chief Executive Officer", bio: "Priya leads Moped's global operations and strategic direction. Previously COO at a $2B fintech unicorn, she brings operational rigor and a passion for scaling businesses.", imageUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&q=80", sortOrder: 2 },
        { name: "James Whitfield", title: "Chief Investment Officer", bio: "James oversees Moped's investment strategy and portfolio management. With 20+ years in M&A, he has led over $6B in transactions across four continents.", imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80", sortOrder: 3 },
        { name: "Sofia Reyes", title: "Managing Director, Technology", bio: "Sofia leads Moped's technology sector investments. A former engineer and serial entrepreneur, she identifies and nurtures the next generation of enterprise software companies.", imageUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=600&q=80", sortOrder: 4 },
        { name: "Marcus Chen", title: "Managing Director, Real Estate", bio: "Marcus directs Moped's real estate portfolio, overseeing $1.8B in commercial and mixed-use assets. He holds a Masters in Urban Planning from MIT.", imageUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=600&q=80", sortOrder: 5 },
        { name: "Amara Osei", title: "Chief Financial Officer", bio: "Amara manages Moped's financial operations, treasury, and reporting. A CPA and CFA charterholder, she previously led finance at a global infrastructure fund.", imageUrl: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=600&q=80", sortOrder: 6 },
      ]);
    }

    // Seed news articles
    const existingNews = await db.select().from(newsArticles);
    if (existingNews.length === 0) {
      await db.insert(newsArticles).values([
        { title: "MOPED.app Launches X-Pro Highway Series", excerpt: "The new X-Pro series — featuring 125cc to 150cc engines capable of 55–65 mph — brings highway-ready mobility to communities seeking affordable mid-range transportation.", category: "Platform News", featured: true, publishedAt: new Date("2026-03-10") },
        { title: "TCC Rental Pipeline Expands Service Reach", excerpt: "Moped's Transitional Community Connection service line grows its Rental Pipeline footprint, delivering greater access and opportunity to underserved communities across the region.", category: "Community", featured: false, publishedAt: new Date("2026-02-28") },
        { title: "Moped Stewards Solara Sustainable's 2 GW Milestone", excerpt: "Our Sustainable Industries portfolio company has surpassed 2 gigawatts of installed clean energy capacity — a testament to responsible, transformative stewardship.", category: "Portfolio News", featured: true, publishedAt: new Date("2026-02-14") },
        { title: "Growing Wisdom: Moped's Annual Community Report", excerpt: "Moped shares knowledge of compliance, creates wisdom inside harmony, and stewards fair tiding shares — our annual report reflects a year of purposeful, community-centered growth.", category: "Reports", featured: false, publishedAt: new Date("2026-01-15") },
        { title: "Apex Community Health Opens 10 New Clinics", excerpt: "Moped's community health portfolio company continues its mission-driven expansion, bearing stewardship and bringing quality care to those in greatest need.", category: "Portfolio News", featured: false, publishedAt: new Date("2025-12-20") },
        { title: "MOPED.app Lightweight Series: A Light Weight Off Your Shoulders", excerpt: "The 50cc and electric-motor lightweight series is now available — designed for urban mobility, community access, and everyday freedom at 30–40 mph.", category: "Platform News", featured: false, publishedAt: new Date("2025-11-30") },
      ]);
    }

    return { success: true, message: "Database seeded successfully." };
  }),
});

// ─── App Router ───────────────────────────────────────────────────────────────

export const appRouter = router({
  system: systemRouter,
  auth: authRouter,
  portfolio: portfolioRouter,
  team: teamRouter,
  news: newsRouter,
  notifications: notificationsRouter,
  storage: storageRouter,
  contact: contactRouter,
  seed: seedRouter,
  payment: paymentRouter,
  tcc: tccRouter,
});

export type AppRouter = typeof appRouter;
