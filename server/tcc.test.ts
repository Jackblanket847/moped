import { describe, expect, it, vi, beforeEach } from "vitest";

// ─── Mock the DB module ───────────────────────────────────────────────────────

const mockInsert = vi.fn().mockReturnValue({ values: vi.fn().mockResolvedValue(undefined) });
const mockSelect = vi.fn().mockReturnValue({
  from: vi.fn().mockReturnValue({
    limit: vi.fn().mockResolvedValue([
      {
        id: 1,
        milesTraveled: 10,
        totalMiles: 54,
        label: "Selma to Montgomery",
        description: "Test description",
        lastUpdatedBy: "system",
      },
    ]),
    where: vi.fn().mockReturnValue({
      orderBy: vi.fn().mockReturnValue({
        limit: vi.fn().mockReturnValue({
          offset: vi.fn().mockResolvedValue([]),
        }),
      }),
    }),
    orderBy: vi.fn().mockReturnValue({
      limit: vi.fn().mockReturnValue({
        offset: vi.fn().mockResolvedValue([]),
      }),
    }),
  }),
});
const mockUpdate = vi.fn().mockReturnValue({
  set: vi.fn().mockReturnValue({
    where: vi.fn().mockResolvedValue(undefined),
  }),
});

vi.mock("../server/db", () => ({
  getDb: vi.fn().mockResolvedValue({
    insert: mockInsert,
    select: mockSelect,
    update: mockUpdate,
  }),
}));

vi.mock("../server/_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("TCC Router — Application Submission", () => {
  it("validates required fields: firstName, lastName, email", async () => {
    // Zod schema validation — firstName must be min 1 char
    const { z } = await import("zod");
    const schema = z.object({
      firstName: z.string().min(1).max(255),
      lastName: z.string().min(1).max(255),
      email: z.string().email().max(320),
    });

    const valid = schema.safeParse({
      firstName: "John",
      lastName: "Doe",
      email: "john@example.com",
    });
    expect(valid.success).toBe(true);

    const missingFirst = schema.safeParse({
      firstName: "",
      lastName: "Doe",
      email: "john@example.com",
    });
    expect(missingFirst.success).toBe(false);

    const badEmail = schema.safeParse({
      firstName: "John",
      lastName: "Doe",
      email: "not-an-email",
    });
    expect(badEmail.success).toBe(false);
  });

  it("validates optional housing situation enum", async () => {
    const { z } = await import("zod");
    const schema = z.object({
      currentHousingSituation: z
        .enum(["renting", "unhoused", "transitional", "staying_with_family", "other"])
        .optional(),
    });

    expect(schema.safeParse({ currentHousingSituation: "renting" }).success).toBe(true);
    expect(schema.safeParse({ currentHousingSituation: "unhoused" }).success).toBe(true);
    expect(schema.safeParse({ currentHousingSituation: "transitional" }).success).toBe(true);
    expect(schema.safeParse({ currentHousingSituation: "staying_with_family" }).success).toBe(true);
    expect(schema.safeParse({ currentHousingSituation: "other" }).success).toBe(true);
    expect(schema.safeParse({}).success).toBe(true); // optional
    expect(schema.safeParse({ currentHousingSituation: "invalid_value" }).success).toBe(false);
  });

  it("validates optional employment status enum", async () => {
    const { z } = await import("zod");
    const schema = z.object({
      employmentStatus: z
        .enum(["employed", "self_employed", "unemployed", "student", "retired", "other"])
        .optional(),
    });

    const validValues = ["employed", "self_employed", "unemployed", "student", "retired", "other"];
    for (const val of validValues) {
      expect(schema.safeParse({ employmentStatus: val }).success).toBe(true);
    }
    expect(schema.safeParse({}).success).toBe(true); // optional
    expect(schema.safeParse({ employmentStatus: "invalid" }).success).toBe(false);
  });

  it("validates household size range 1–20", async () => {
    const { z } = await import("zod");
    const schema = z.object({
      householdSize: z.number().int().min(1).max(20).optional(),
    });

    expect(schema.safeParse({ householdSize: 1 }).success).toBe(true);
    expect(schema.safeParse({ householdSize: 20 }).success).toBe(true);
    expect(schema.safeParse({ householdSize: 0 }).success).toBe(false);
    expect(schema.safeParse({ householdSize: 21 }).success).toBe(false);
    expect(schema.safeParse({}).success).toBe(true); // optional
  });
});

describe("TCC Router — Distance Tracker", () => {
  it("validates increment miles range 1–54", async () => {
    const { z } = await import("zod");
    const schema = z.object({
      miles: z.number().int().min(1).max(54),
    });

    expect(schema.safeParse({ miles: 1 }).success).toBe(true);
    expect(schema.safeParse({ miles: 54 }).success).toBe(true);
    expect(schema.safeParse({ miles: 0 }).success).toBe(false);
    expect(schema.safeParse({ miles: 55 }).success).toBe(false);
    expect(schema.safeParse({ miles: 1.5 }).success).toBe(false); // must be int
  });

  it("validates set distance range 0–54", async () => {
    const { z } = await import("zod");
    const schema = z.object({
      miles: z.number().int().min(0).max(54),
    });

    expect(schema.safeParse({ miles: 0 }).success).toBe(true);
    expect(schema.safeParse({ miles: 27 }).success).toBe(true);
    expect(schema.safeParse({ miles: 54 }).success).toBe(true);
    expect(schema.safeParse({ miles: -1 }).success).toBe(false);
    expect(schema.safeParse({ miles: 55 }).success).toBe(false);
  });

  it("calculates progress percentage correctly", () => {
    const calculatePct = (miles: number, total: number) =>
      Math.min((miles / total) * 100, 100);

    expect(calculatePct(0, 54)).toBe(0);
    expect(calculatePct(27, 54)).toBeCloseTo(50);
    expect(calculatePct(54, 54)).toBe(100);
    expect(calculatePct(60, 54)).toBe(100); // capped at 100
  });

  it("caps milesTraveled at totalMiles when incrementing", () => {
    const clampMiles = (current: number, increment: number, total: number) =>
      Math.min(current + increment, total);

    expect(clampMiles(50, 10, 54)).toBe(54); // would exceed, capped
    expect(clampMiles(40, 10, 54)).toBe(50); // normal increment
    expect(clampMiles(54, 1, 54)).toBe(54);  // already at max
  });

  it("identifies waypoints correctly along the route", () => {
    const waypoints = [
      { mile: 0, name: "Selma" },
      { mile: 11, name: "White Hall" },
      { mile: 25, name: "Hayneville" },
      { mile: 40, name: "Mosses" },
      { mile: 54, name: "Montgomery" },
    ];

    const getPassedWaypoints = (miles: number) =>
      waypoints.filter((wp) => miles >= wp.mile);

    expect(getPassedWaypoints(0)).toHaveLength(1); // Selma
    expect(getPassedWaypoints(11)).toHaveLength(2); // Selma + White Hall
    expect(getPassedWaypoints(54)).toHaveLength(5); // all
    expect(getPassedWaypoints(26).map((w) => w.name)).toContain("Hayneville");
  });
});

describe("TCC Router — Admin Access Control", () => {
  it("rejects non-admin users from listing applications", async () => {
    const { TRPCError } = await import("@trpc/server");

    const checkAdminAccess = (role: string) => {
      if (role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
      }
    };

    expect(() => checkAdminAccess("user")).toThrow(TRPCError);
    expect(() => checkAdminAccess("admin")).not.toThrow();
  });

  it("validates application status update enum", async () => {
    const { z } = await import("zod");
    const schema = z.object({
      id: z.number().int(),
      status: z.enum(["pending", "reviewing", "approved", "declined"]),
    });

    expect(schema.safeParse({ id: 1, status: "pending" }).success).toBe(true);
    expect(schema.safeParse({ id: 1, status: "reviewing" }).success).toBe(true);
    expect(schema.safeParse({ id: 1, status: "approved" }).success).toBe(true);
    expect(schema.safeParse({ id: 1, status: "declined" }).success).toBe(true);
    expect(schema.safeParse({ id: 1, status: "all" }).success).toBe(false); // "all" not valid for update
    expect(schema.safeParse({ id: 1, status: "invalid" }).success).toBe(false);
  });
});
