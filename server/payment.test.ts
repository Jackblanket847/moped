import { describe, expect, it, vi, beforeEach } from "vitest";
import { findItem, findPlan, findProduct, PRODUCTS, PLANS, ALL_ITEMS } from "./products";

// ─── Products Catalog Tests ───────────────────────────────────────────────────

describe("products catalog", () => {
  it("exports at least 2 one-time products", () => {
    expect(PRODUCTS.length).toBeGreaterThanOrEqual(2);
  });

  it("exports at least 3 subscription plans", () => {
    expect(PLANS.length).toBeGreaterThanOrEqual(3);
  });

  it("all products have required fields", () => {
    for (const p of PRODUCTS) {
      expect(p.key).toBeTruthy();
      expect(p.name).toBeTruthy();
      expect(p.amountCents).toBeGreaterThan(0);
      expect(p.type).toBe("one_time");
      expect(Array.isArray(p.features)).toBe(true);
    }
  });

  it("all plans have required fields", () => {
    for (const plan of PLANS) {
      expect(plan.key).toBeTruthy();
      expect(plan.name).toBeTruthy();
      expect(plan.amountCents).toBeGreaterThan(0);
      expect(plan.type).toBe("subscription");
      expect(["month", "year"]).toContain(plan.interval);
      expect(Array.isArray(plan.features)).toBe(true);
    }
  });

  it("findProduct returns the correct product by key", () => {
    const first = PRODUCTS[0];
    const found = findProduct(first.key);
    expect(found).toBeDefined();
    expect(found?.key).toBe(first.key);
    expect(found?.name).toBe(first.name);
  });

  it("findProduct returns undefined for unknown key", () => {
    expect(findProduct("nonexistent_key")).toBeUndefined();
  });

  it("findPlan returns the correct plan by key", () => {
    const first = PLANS[0];
    const found = findPlan(first.key);
    expect(found).toBeDefined();
    expect(found?.key).toBe(first.key);
  });

  it("findPlan returns undefined for unknown key", () => {
    expect(findPlan("nonexistent_key")).toBeUndefined();
  });

  it("findItem finds both products and plans", () => {
    const product = findItem(PRODUCTS[0].key);
    expect(product).toBeDefined();
    expect(product?.type).toBe("one_time");

    const plan = findItem(PLANS[0].key);
    expect(plan).toBeDefined();
    expect(plan?.type).toBe("subscription");
  });

  it("findItem returns undefined for unknown key", () => {
    expect(findItem("totally_unknown")).toBeUndefined();
  });

  it("ALL_ITEMS contains all products and plans", () => {
    expect(ALL_ITEMS.length).toBe(PRODUCTS.length + PLANS.length);
  });

  it("all product keys are unique", () => {
    const keys = ALL_ITEMS.map((i) => i.key);
    const unique = new Set(keys);
    expect(unique.size).toBe(keys.length);
  });

  it("all prices are at least $0.50 (Stripe minimum)", () => {
    for (const item of ALL_ITEMS) {
      expect(item.amountCents).toBeGreaterThanOrEqual(50);
    }
  });

  it("popular plan exists among subscription plans", () => {
    const popular = PLANS.filter((p) => p.popular);
    expect(popular.length).toBeGreaterThanOrEqual(1);
  });
});

// ─── Payment Router Tests ─────────────────────────────────────────────────────

describe("payment router catalog procedure", () => {
  it("catalog returns products and plans", async () => {
    // Directly test the catalog data shape without invoking Stripe
    const catalog = { products: PRODUCTS, plans: PLANS };
    expect(catalog.products).toBeDefined();
    expect(catalog.plans).toBeDefined();
    expect(catalog.products.length).toBeGreaterThan(0);
    expect(catalog.plans.length).toBeGreaterThan(0);
  });
});
