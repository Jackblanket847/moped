import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { paymentRouter } from "./routers/payment";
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
        { name: "Verdant Systems", sector: "Technology", description: "Enterprise AI infrastructure powering intelligent automation for Fortune 500 companies across North America and Europe.", founded: "2018", hq: "San Francisco, CA", highlight: "Series C Lead", featured: true, sortOrder: 1 },
        { name: "Meridian Properties", sector: "Real Estate", description: "Premium commercial and mixed-use real estate development with a portfolio spanning 12 major metropolitan markets.", founded: "2015", hq: "New York, NY", highlight: "Majority Stake", featured: false, sortOrder: 2 },
        { name: "Solara Energy", sector: "Energy", description: "Utility-scale solar and battery storage projects delivering clean energy to over 2 million homes.", founded: "2019", hq: "Austin, TX", highlight: "Founding Partner", featured: true, sortOrder: 3 },
        { name: "Apex Health Group", sector: "Healthcare", description: "Integrated healthcare network operating 40+ clinics and a digital health platform serving underserved communities.", founded: "2016", hq: "Chicago, IL", highlight: "Controlling Interest", featured: false, sortOrder: 4 },
        { name: "Crestline Brands", sector: "Consumer", description: "A family of premium consumer goods brands with distribution across 60 countries and a loyal global customer base.", founded: "2014", hq: "London, UK", highlight: "Full Acquisition", featured: false, sortOrder: 5 },
        { name: "NovaBuild Tech", sector: "Technology", description: "Construction technology platform digitizing project management, procurement, and compliance for large-scale developers.", founded: "2020", hq: "Toronto, CA", highlight: "Series B Lead", featured: false, sortOrder: 6 },
        { name: "Harborview Logistics", sector: "Consumer", description: "Last-mile delivery and supply chain optimization serving e-commerce and retail clients across Southeast Asia.", founded: "2017", hq: "Singapore", highlight: "Majority Stake", featured: true, sortOrder: 7 },
        { name: "Clearwater Capital", sector: "Real Estate", description: "Affordable housing development and community investment fund operating across 8 US states.", founded: "2013", hq: "Denver, CO", highlight: "Full Acquisition", featured: false, sortOrder: 8 },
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
        { title: "Moped Acquires Majority Stake in Verdant Systems", excerpt: "The acquisition marks Moped's largest technology investment to date, valuing Verdant at $1.2 billion.", category: "Acquisitions", featured: true, publishedAt: new Date("2026-03-10") },
        { title: "Solara Energy Reaches 2 GW Installed Capacity Milestone", excerpt: "Our clean energy portfolio company has surpassed a landmark 2 gigawatts of installed solar capacity across the United States.", category: "Portfolio News", featured: false, publishedAt: new Date("2026-02-28") },
        { title: "Moped Expands into Southeast Asian Markets", excerpt: "With the acquisition of Harborview Logistics, Moped establishes a significant operational footprint across Singapore, Malaysia, and Vietnam.", category: "Expansion", featured: true, publishedAt: new Date("2026-02-14") },
        { title: "Annual Investor Letter: A Year of Disciplined Growth", excerpt: "Chairman Alexander Voss reflects on a year of strategic acquisitions, portfolio performance, and the long-term vision that guides Moped.", category: "Investor Relations", featured: false, publishedAt: new Date("2026-01-15") },
        { title: "Apex Health Group Opens 10 New Clinics in Underserved Communities", excerpt: "Moped's healthcare portfolio company continues its mission-driven expansion, bringing quality care to communities that need it most.", category: "Portfolio News", featured: false, publishedAt: new Date("2025-12-20") },
        { title: "Moped Named to Forbes Global 200 Holding Companies List", excerpt: "For the third consecutive year, Moped has been recognized among the world's most influential holding companies by Forbes.", category: "Awards", featured: false, publishedAt: new Date("2025-11-30") },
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
});

export type AppRouter = typeof appRouter;
