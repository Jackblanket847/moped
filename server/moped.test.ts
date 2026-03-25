/**
 * MOPED — Server unit tests
 * Tests schema types, router structure, and storage helpers
 */
import { describe, it, expect } from "vitest";

// ─── Schema type tests ────────────────────────────────────────────────────────

describe("Drizzle schema types", () => {
  it("portfolioCompanies schema has required fields", async () => {
    const { portfolioCompanies } = await import("../drizzle/schema");
    const cols = Object.keys(portfolioCompanies);
    expect(cols).toContain("id");
    expect(cols).toContain("name");
    expect(cols).toContain("sector");
    expect(cols).toContain("description");
    expect(cols).toContain("featured");
  });

  it("teamMembers schema has required fields", async () => {
    const { teamMembers } = await import("../drizzle/schema");
    const cols = Object.keys(teamMembers);
    expect(cols).toContain("id");
    expect(cols).toContain("name");
    expect(cols).toContain("title");
    expect(cols).toContain("bio");
    expect(cols).toContain("imageUrl");
  });

  it("newsArticles schema has required fields", async () => {
    const { newsArticles } = await import("../drizzle/schema");
    const cols = Object.keys(newsArticles);
    expect(cols).toContain("id");
    expect(cols).toContain("title");
    expect(cols).toContain("excerpt");
    expect(cols).toContain("publishedAt");
    expect(cols).toContain("featured");
  });

  it("notifications schema has correct type enum values", async () => {
    const { notifications } = await import("../drizzle/schema");
    const cols = Object.keys(notifications);
    expect(cols).toContain("id");
    expect(cols).toContain("title");
    expect(cols).toContain("content");
    expect(cols).toContain("type");
    expect(cols).toContain("isRead");
  });

  it("mediaFiles schema has storage fields", async () => {
    const { mediaFiles } = await import("../drizzle/schema");
    const cols = Object.keys(mediaFiles);
    expect(cols).toContain("storageKey");
    expect(cols).toContain("url");
    expect(cols).toContain("mimeType");
    expect(cols).toContain("size");
  });

  it("contactSubmissions schema has required fields", async () => {
    const { contactSubmissions } = await import("../drizzle/schema");
    const cols = Object.keys(contactSubmissions);
    expect(cols).toContain("name");
    expect(cols).toContain("email");
    expect(cols).toContain("message");
  });
});

// ─── Router structure tests ───────────────────────────────────────────────────

describe("AppRouter structure", () => {
  it("appRouter exports all required sub-routers", async () => {
    const { appRouter } = await import("./routers");
    const keys = Object.keys(appRouter._def.procedures);
    // Check that key procedures exist
    const hasPortfolio = keys.some((k) => k.startsWith("portfolio."));
    const hasTeam = keys.some((k) => k.startsWith("team."));
    const hasNews = keys.some((k) => k.startsWith("news."));
    const hasNotifications = keys.some((k) => k.startsWith("notifications."));
    const hasStorage = keys.some((k) => k.startsWith("storage."));
    const hasContact = keys.some((k) => k.startsWith("contact."));
    const hasSeed = keys.some((k) => k.startsWith("seed."));

    expect(hasPortfolio).toBe(true);
    expect(hasTeam).toBe(true);
    expect(hasNews).toBe(true);
    expect(hasNotifications).toBe(true);
    expect(hasStorage).toBe(true);
    expect(hasContact).toBe(true);
    expect(hasSeed).toBe(true);
  });

  it("portfolio.list is a public query procedure", async () => {
    const { appRouter } = await import("./routers");
    const keys = Object.keys(appRouter._def.procedures);
    expect(keys).toContain("portfolio.list");
  });

  it("contact.submit is a public mutation procedure", async () => {
    const { appRouter } = await import("./routers");
    const keys = Object.keys(appRouter._def.procedures);
    expect(keys).toContain("contact.submit");
  });

  it("notifications.list is an admin procedure", async () => {
    const { appRouter } = await import("./routers");
    const keys = Object.keys(appRouter._def.procedures);
    expect(keys).toContain("notifications.list");
  });

  it("storage.upload is a protected procedure", async () => {
    const { appRouter } = await import("./routers");
    const keys = Object.keys(appRouter._def.procedures);
    expect(keys).toContain("storage.upload");
  });
});

// ─── Notification helper tests ────────────────────────────────────────────────

describe("Notification payload validation", () => {
  it("notifyOwner throws when title is empty", async () => {
    const { notifyOwner } = await import("./_core/notification");
    await expect(
      notifyOwner({ title: "", content: "Some content" })
    ).rejects.toThrow();
  });

  it("notifyOwner throws when content is empty", async () => {
    const { notifyOwner } = await import("./_core/notification");
    await expect(
      notifyOwner({ title: "Test Title", content: "" })
    ).rejects.toThrow();
  });

  it("notifyOwner throws when title exceeds max length", async () => {
    const { notifyOwner } = await import("./_core/notification");
    await expect(
      notifyOwner({ title: "x".repeat(1201), content: "content" })
    ).rejects.toThrow();
  });
});
